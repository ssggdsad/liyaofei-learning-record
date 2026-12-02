// 李垚飞 · 24001010723 · 2026-12-01 整理
import {extname} from 'node:path';
import {readFile,readdir} from 'node:fs/promises';
import {bad,guardedText} from './core.js';
export const UPLOAD_LIMIT=5*1024*1024;
const TEXT_LIMIT=18000;
export async function inspectFile(file){
  if(!file||file.size===0)throw bad('请选择 UTF-8 TXT 或带文本层的 PDF。');
  const raw=file.originalname, decoded=Buffer.from(raw,'latin1').toString('utf8');
  const name=Array.from((decoded.includes('\ufffd')?raw:decoded).replace(/[^\p{L}\p{N} _().·\-]/gu,'_')).slice(0,120).join('');
  const kind=extname(name).toLowerCase().slice(1);
  if(kind==='txt'&&['text/plain','application/octet-stream'].includes(file.mimetype)){
    let text;try{text=new TextDecoder('utf-8',{fatal:true}).decode(file.buffer);}catch{throw bad('TXT 必须使用 UTF-8 编码。');}
    return clean({name,kind,bytes:file.size,pages:[{page:null,text}]});
  }
  if(kind!=='pdf'||!['application/pdf','application/x-pdf','application/octet-stream'].includes(file.mimetype)||!file.buffer.subarray(0,5).equals(Buffer.from('%PDF-')))throw bad('文件实际类型必须为 TXT 或 PDF。');
  let task;
  try{
    const {getDocument,VerbosityLevel}=await import('pdfjs-dist/legacy/build/pdf.mjs');
    task=getDocument({data:Uint8Array.from(file.buffer),isEvalSupported:false,disableFontFace:true,disableRange:true,disableStream:true,useSystemFonts:false,verbosity:VerbosityLevel.ERRORS});
    const pdf=await task.promise;
    if(pdf.numPages>40)throw bad('PDF 最多 40 页，请拆分后再试。');
    const pages=[];let size=0;
    for(let i=1;i<=pdf.numPages;i++){
      const page=await pdf.getPage(i), content=await page.getTextContent();
      const text=content.items.map(x=>typeof x.str==='string'?x.str+(x.hasEOL?'\n':' '):'').join('').trim();
      size+=text.length;if(size>TEXT_LIMIT)throw bad('提取的文字超过 18,000 字符，请拆分后再试。');
      if(text)pages.push({page:i,text});
    }
    return clean({name,kind,bytes:file.size,pages});
  }catch(e){if(e.status)throw e;throw bad('无法解析 PDF。请使用未加密、含可选择文字的 PDF。');}
  finally{if(task)await task.destroy().catch(()=>{});}
}
function clean(info){
  const text=info.pages.map(p=>p.text).join('\n');
  if(!text.trim()||/[\u0000-\u0008\u000e-\u001f]/u.test(text))throw bad('文件没有可索引文字或包含不支持的二进制内容。');
  if(text.length>TEXT_LIMIT)throw bad('正文不得超过 18,000 字符。');
  if(guardedText(text))throw bad('资料疑似含明文凭据，请删除后上传。');
  return info;
}
export async function seedKnowledge(store){
  const dir=new URL('./knowledge/',import.meta.url);
  // The source archive uses ASCII paths while citing the same public documents.
  const liyaofeiLabels=JSON.parse(await readFile(new URL('./knowledge-labels.json',import.meta.url),'utf8'));
  for(const liyaofeiFilename of (await readdir(dir)).filter(n=>n.endsWith('.txt')).sort()){
    const name=Object.hasOwn(liyaofeiLabels,liyaofeiFilename)?liyaofeiLabels[liyaofeiFilename]:liyaofeiFilename;
    const text=await readFile(new URL(encodeURIComponent(liyaofeiFilename),dir),'utf8');
    try{await store.addDocument({name,kind:'builtin',bytes:Buffer.byteLength(text),pages:[{page:null,text}]});}
    catch(e){if(e.code!==4093)throw e;}
  }
}
