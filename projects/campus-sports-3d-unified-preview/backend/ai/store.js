// 李垚飞 · 24001010723 · 2026-12-01 整理
import mysql from 'mysql2/promise';
import {readFile} from 'node:fs/promises';
import {randomUUID} from 'node:crypto';
import {AppError, bad, embedding, splitText, docFingerprint} from './core.js';
const missing=()=>new AppError(404,4041,'这个会话不存在或不属于当前账号。');
const docMissing=()=>new AppError(404,4042,'没有找到这份可删除的上传资料。');
export const openDatabase=cfg=>mysql.createPool({...cfg,connectionLimit:5,queueLimit:20,connectTimeout:5000,charset:'utf8mb4',timezone:'+08:00'});
export function createStore(pool){
  async function transaction(fn){const c=await pool.getConnection();try{await c.beginTransaction();const x=await fn(c);await c.commit();return x;}catch(e){await c.rollback();throw e;}finally{c.release();}}
  const one=async(db,q,args)=> (await db.execute(q,args))[0][0];
  async function own(db,id,uid,lock=false){const v=await one(db,`SELECT id,title,summary,summarized_through AS summarizedThrough FROM ai_session WHERE id=? AND owner_id=?${lock?' FOR UPDATE':''}`,[id,uid]);if(!v)throw missing();return v;}
  return {
    async migrate(){for(const file of ['001-ai.sql','002-chat-image.sql']){const sql=await readFile(new URL('./sql/'+file,import.meta.url),'utf8');for(const statement of sql.trim().split(/;\s*(?:\r?\n|$)/).filter(s=>s.trim()))await pool.query(statement);}},
    async list(uid){return (await pool.execute('SELECT id,title,updated_at AS updatedAt FROM ai_session WHERE owner_id=? ORDER BY updated_at DESC LIMIT 60',[uid]))[0];},
    async create(uid){const n=await one(pool,'SELECT COUNT(*) AS n FROM ai_session WHERE owner_id=?',[uid]);if(n.n>=60)throw new AppError(409,4091,'已到 60 个会话，请先删除不需要的会话。');const id=randomUUID(),title='新对话';await pool.execute('INSERT INTO ai_session(id,owner_id,title,summary) VALUES(?,?,?,?)',[id,uid,title,'']);return {id,title};},
    async read(id,uid){const session=await own(pool,id,uid);const [messages]=await pool.execute('SELECT m.seq,m.role,m.body,m.model,m.refs,m.created_at AS createdAt,(f.message_seq IS NOT NULL) AS hasImage FROM ai_message m LEFT JOIN ai_message_image f ON f.message_seq=m.seq WHERE m.session_id=? ORDER BY m.seq',[id]);return {id,title:session.title,messages};},
    async getContext(id,uid){const session=await own(pool,id,uid);const [messages]=await pool.execute('SELECT m.seq,m.role,m.body,(f.message_seq IS NOT NULL) AS hasImage FROM ai_message m LEFT JOIN ai_message_image f ON f.message_seq=m.seq WHERE m.session_id=? ORDER BY m.seq LIMIT 120',[id]);if(messages.length>=120)throw new AppError(409,4092,'这个会话已到 60 轮，请新建会话继续。');return {session,messages};},
    async readImage(id,uid,seq){return one(pool,'SELECT f.mime,f.content FROM ai_message_image f JOIN ai_message m ON m.seq=f.message_seq JOIN ai_session s ON s.id=m.session_id WHERE s.id=? AND s.owner_id=? AND m.seq=? AND m.role=\'user\'',[id,uid,seq]);},
    async rename(id,uid,title){await own(pool,id,uid);await pool.execute('UPDATE ai_session SET title=?,updated_at=CURRENT_TIMESTAMP(3) WHERE id=? AND owner_id=?',[title,id,uid]);return {id,title};},
    async drop(id,uid){const [x]=await pool.execute('DELETE FROM ai_session WHERE id=? AND owner_id=?',[id,uid]);if(!x.affectedRows)throw missing();},
    async saveTurn({id,uid,question,answer,model,refs,summary,through,image}){await transaction(async c=>{
      const s=await own(c,id,uid,true);
      const [userTurn]=await c.execute("INSERT INTO ai_message(session_id,role,body) VALUES(?,'user',?)",[id,question]);
      if(image)await c.execute('INSERT INTO ai_message_image(message_seq,mime,content) VALUES(?,?,?)',[userTurn.insertId,image.mime,image.content]);
      await c.execute("INSERT INTO ai_message(session_id,role,body,model,refs) VALUES(?,'assistant',?,?,?)",[id,answer,model,JSON.stringify(refs)]);
      const title=s.title==='新对话'?Array.from(question).slice(0,26).join(''):s.title;
      await c.execute('UPDATE ai_session SET summary=?,summarized_through=?,title=?,updated_at=CURRENT_TIMESTAMP(3) WHERE id=? AND owner_id=?',[summary,through,title,id,uid]);
    });},
    async docs(){return (await pool.execute("SELECT d.id,d.name,d.kind,d.bytes,d.created_at AS createdAt,(SELECT COUNT(*) FROM ai_chunk c WHERE c.doc_id=d.id) AS chunks FROM ai_document d ORDER BY (d.kind='builtin') ASC,d.created_at DESC LIMIT 50"))[0];},
    async findChunks(builtinOnly){return (await pool.execute(`SELECT d.id AS docId,d.name,c.ordinal,c.page,c.body,c.embedding AS vector FROM ai_chunk c JOIN ai_document d ON c.doc_id=d.id ${builtinOnly?"WHERE d.kind='builtin' ":''}ORDER BY d.id,c.ordinal LIMIT 1100`))[0];},
    async addDocument({name,kind,pages,bytes}){const digest=docFingerprint(pages), chunks=pages.flatMap(x=>splitText(x.text,x.page));
      if(!chunks.length)throw bad('没有提取到可检索文字。请用文本型 PDF 或 UTF-8 TXT。');
      if(chunks.length>40)throw bad('资料切片超过 40 段，请拆成更小的文件。');
      const id=randomUUID();try{await transaction(async c=>{
        const old=await one(c,'SELECT id FROM ai_document WHERE digest=?',[digest]);if(old)throw new AppError(409,4093,'相同正文已经在知识库中。');
        const n=await one(c,"SELECT COUNT(*) AS n FROM ai_document WHERE kind<>'builtin'",[]);if(kind!=='builtin'&&n.n>=25)throw new AppError(409,4094,'上传资料已到 25 份上限。');
        await c.execute('INSERT INTO ai_document(id,name,kind,digest,bytes) VALUES(?,?,?,?,?)',[id,name,kind,digest,bytes]);
        const values=chunks.map((ch,i)=>[id,i+1,ch.page,ch.text,embedding(ch.text)]);
        await c.query('INSERT INTO ai_chunk(doc_id,ordinal,page,body,embedding) VALUES ?', [values]);
      });}catch(e){if(e.code==='ER_DUP_ENTRY')throw new AppError(409,4093,'相同正文已经在知识库中。');throw e;}
      return {id,name,kind,bytes,chunks:chunks.length};
    },
    async removeDoc(id){const [x]=await pool.execute("DELETE FROM ai_document WHERE id=? AND kind<>'builtin'",[id]);if(!x.affectedRows)throw docMissing();},
  };
}
