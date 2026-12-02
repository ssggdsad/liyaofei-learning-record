// 李垚飞 · 24001010723 · 2026-12-01 整理
import { createHash } from 'node:crypto';
export const MODELS = Object.freeze(['gpt-6-luna','gpt-6.1-terra']);
export class AppError extends Error {
  constructor(status, code, message) { super(message); this.status=status; this.code=code; }
}
export const bad = (message) => new AppError(400, 4001, message);
export function guardedText(t) {
  return /(?:\b(?:sk|ak|ghp|github_pat|gitee)[-_][\w-]{18,}|\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}|-----BEGIN [A-Z ]*PRIVATE KEY-----|(?:password|api[_ -]?key|token|密码|密钥|令牌)\s*[:=：]\s*[A-Za-z0-9._/+=-]{12,})/iu.test(t);
}
export function classify(q, mode) {
  const booking = /预约|预定|预订|订场|订了|约了|订单|\bbookings?\b/i.test(q);
  const other = /user\s*id|他人|别人|其他.{0,3}(账号|用户)|全(部|校).{0,8}(预约|订单)|查.{0,8}(同学|朋友|室友).{0,8}(预约|订单)/i.test(q);
  const instructions = /怎么|如何|在哪|哪里|步骤|流程|教程|how\s+(?:to|do)/i.test(q);
  if(booking&&!instructions&&/(?:帮我|请|直接|给我|替我).{0,8}(取消|修改|更改|改期|新建|创建|下单)|(?:取消|修改|改期)(?:掉)?(?:我|这)/.test(q))return 'writes';
  if(mode==='bookings'||(booking&&other&&!instructions))return 'bookings';
  if(!booking)return 'project';
  const personalQuery = /(?:我(的|自己)?|本人).{0,18}(?:(?:已|已经|有没有|有).{0,5}(?:预约|取消|订)|(?:预约|预订|订|约)(?:了|到|在).{0,6}(?:什么|哪些|哪(个|天)|多久|几点|时间|吗|没有))|(?:我的|自己的|本人).{0,14}(?:预约|订单).{0,9}(?:几点|什么时间|有哪些|在哪|什么时候|是什么|查)|\b(?:my|mine)\b.{0,12}\bbookings?\b/i;
  const directLookup = /^(?:请|帮我|麻烦你|我想|能不能|可以|一下|快速|现在|看看|帮忙)*\s*(?:查询|查看|查一下|查查|查|看一下|看看)\s*(?:我|本人|自己|今天|明天|后天|昨[天日]|已取消|预约|订单|\d{4}-)/i;
  if(personalQuery.test(q)||(!instructions&&directLookup.test(q))||/^\s*(?:我|自己|本人)的?(?:预约|订单|订场)(?:记录|列表)?[？?。！!\s]*$/.test(q))return 'bookings';
  return 'project';
}
// Retrieval helps project questions. It is intentionally not a prerequisite for completion.
export function projectCue(q){
  return /跃动校园|(?:本|这个|该|当前|咱们的|我们(?:的|这个)?|你们的|这套)\s*(?:项目|网站|站点|系统|页面|平台|知识库)|项目(?:用|采用|支持|怎么|如何|的)|(?:项目|课程|上传)(?:过)?(?:的)?(?:资料|文档)|知识库(?:里|中|资料)|(?:根据|参考|按照).{0,8}(?:资料|说明书|文档)|(?:3D|三维).{0,10}(?:场馆|校园|地图)|(?:场馆|校园).{0,10}(?:3D|三维)|西区篮球场|田径运动场|一号羽毛球馆|管理员.{0,8}(?:场馆|资料|活动|预约)|(?:怎么|如何|步骤|流程).{0,10}(?:预约.{0,6}(?:场馆|球场|篮球|羽毛球|这里)|场馆.{0,5}预约)|(?:场馆预约|预约)(?:怎么|如何|步骤|流程)/iu.test(q);
}
export const projectFollowUp = q=>Array.from(q).length<=65&&/^(?:\s)*(?:它|这个|那个|那|上面|刚才|其中|继续|再|然后|具体|能否|可以|还有|为什么|接下来)/u.test(q);
const ymd = new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Shanghai',year:'numeric',month:'2-digit',day:'2-digit'});
function shanghaiDay(now){const p=Object.fromEntries(ymd.formatToParts(now).map(i=>[i.type,i.value]));return `${p.year}-${p.month}-${p.day}`;}
export function bookingCriteria(q, now=new Date()) {
  const d=q.match(/\b\d{4}-\d{2}-\d{2}\b/)?.[0];
  let date=d??null;
  const rel = Object.entries({'大后天':3,'后天':2,'明天':1,'今天':0,'昨天':-1,'前天':-2}).find(([k])=>q.includes(k));
  if(!date&&rel) date=new Date(Date.parse(shanghaiDay(now)+'T00:00:00Z')+rel[1]*86400000).toISOString().slice(0,10);
  const status = /已取消|已经取消|取消的|cancelled|canceled/i.test(q)?'CANCELLED':/已完成|已结束|completed/i.test(q)?'COMPLETED':/待使用|未开始|有效的预约|upcoming/i.test(q)?'ACTIVE':null;
  return {date,status};
}
export function formatBookings(records, criteria, now=new Date()) {
  const statusNames={ACTIVE:'待使用', CONFIRMED:'待使用', BOOKED:'待使用', COMPLETED:'已结束', CANCELLED:'已取消'};
  const currentStatus=r=>String(r.status).toUpperCase()==='CANCELLED'?'CANCELLED':(String(r.status).toUpperCase()==='COMPLETED'||new Date(`${r.date}T${r.end.length===5?r.end+':00':r.end}+08:00`)<=now)?'COMPLETED':'ACTIVE';
  const matching=records.filter(r=>typeof r.date==='string'&&typeof r.start==='string'&&typeof r.end==='string'&&typeof r.venueName==='string'&&(!criteria.date||r.date===criteria.date)&&(!criteria.status||currentStatus(r)===criteria.status));
  const rows=matching.slice(0,25).map(r=>({venue:r.venueName,date:r.date,start:r.start.slice(0,5),end:r.end.slice(0,5),status:statusNames[currentStatus(r)]??r.status}));
  const subject=[criteria.date,criteria.status&&statusNames[criteria.status]].filter(Boolean).join(' · ');
  const pre=subject?`筛选：${subject}。`:'全部预约状态。';
  return {mode:'bookings', rows, count:matching.length, calendar:'Asia/Shanghai', answer:rows.length?`已查询当前登录账号的预约（课程数据库，北京时间）。${pre}共 ${matching.length} 条${matching.length>rows.length?`，显示前 ${rows.length} 条`:''}：\n`+rows.map(r=>`- ${r.date} · ${r.start}–${r.end} · ${r.venue} · ${r.status}`).join('\n'):`课程数据库中没有符合条件的本人预约。${pre}`};
}
export const VECTOR_DIM=1024;
const fnv=s=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return h>>>0;};
const stop = new Set(['怎么','如何','什么','哪个','哪些','可以','一下','一个','这个','哪里','是否','项目','the','what','how','my','is','are','to','in','that']);
export function embedding(text) {
  const t=String(text).normalize('NFKC').toLowerCase(), counts=new Map();
  const add=(s,w)=>{if(!stop.has(s)){const a=counts.get(s);counts.set(s,a?[a[0]+1,w]:[1,w]);}};
  for(const word of t.match(/[a-z0-9][a-z0-9.+_-]*/g)??[]) if(word.length>1)add(word,1.8);
  for(const run of t.match(/[\p{Script=Han}]+/gu)??[]){const arr=Array.from(run);for(let i=0;i<arr.length;i++){if(i+1<arr.length)add(arr.slice(i,i+2).join(''),1);if(i+2<arr.length)add(arr.slice(i,i+3).join(''),1.25);}}
  const v=new Float64Array(VECTOR_DIM);
  for(const [s,[n,w]] of counts){const h=fnv(s);v[h%VECTOR_DIM]+=(h&0x10000000?1:-1)*(1+Math.log(n))*w;}
  const norm=Math.hypot(...v)||1, out=Buffer.alloc(VECTOR_DIM*4);
  for(let i=0;i<VECTOR_DIM;i++)out.writeFloatLE(v[i]/norm,i*4);
  return out;
}
export function rank(question,rows,limit=4){
  const q=embedding(question);const coords=[];for(let i=0;i<q.length;i+=4){const x=q.readFloatLE(i);if(x!==0)coords.push([i,x]);}
  return rows.flatMap(row=>{
    if(!Buffer.isBuffer(row.vector)||row.vector.length!==q.length)return [];
    let score=0;for(const [i,x] of coords)score+=x*row.vector.readFloatLE(i);
    return score>=0.125?[{...row,score}]:[];
  }).sort((a,b)=>b.score-a.score).slice(0,limit);
}
export function splitText(value,page=null){
  const s=value.replace(/\r\n?/g,'\n').replace(/[^\S\n]+/g,' ').replace(/\n{3,}/g,'\n\n').trim();
  if(!s)return [];
  const units=Array.from(s), out=[];let i=0;
  while(i<units.length){let end=Math.min(i+580,units.length);
    if(end<units.length){for(let j=end-1;j>=i+330;j--){if(/[。！？.!?\n]/.test(units[j])){end=j+1;break;}}}
    const text=units.slice(i,end).join('').trim();if(text)out.push({page,text});
    if(end===units.length)break;i=end-70;
  }
  return out;
}
const clip=(s,max)=>Array.from(s??'').slice(0,max).join('');
export function packHistory(history, base='', last=0){
  const msgs=[],seqs=[];let length=0,i=history.length-1;
  for(;i>=0&&msgs.length<8;i--){
    const msg=history[i];if(Number(msg.seq)<=last)break;
    const content=clip(msg.body,680);
    if(length+content.length>2400&&msgs.length>=2)break;
    length+=content.length;msgs.unshift({role:msg.role,content});seqs.unshift(Number(msg.seq));
  }
  const earlier=history.slice(Math.max(0,history.findIndex(m=>Number(m.seq)>last)),i+1).filter(m=>Number(m.seq)>last);
  const compressed=[base,...earlier.map(m=>`${m.role==='user'?'问':'答'}：${clip(m.body.replace(/\s+/g,' ').split(/[。！？\n]/,1)[0],82)}`)].filter(Boolean).join('\n');
  return {summary:compressed.length<=600?compressed:compressed.slice(0,180)+'\n…\n'+compressed.slice(-400),through:earlier.length?Number(earlier.at(-1).seq):last,messages:msgs,seqs};
}
export function docFingerprint(pages){return createHash('sha256').update(pages.map(x=>x.text).join('\n\f\n')).digest('hex');}
