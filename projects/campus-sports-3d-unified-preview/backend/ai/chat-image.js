// 李垚飞 · 24001010723 · 2026-12-01 整理
import {AppError,bad} from './core.js';

export const IMAGE_LIMIT = 4 * 1024 * 1024;
export const SESSION_IMAGE_LIMIT = 12;
export const VISION_MODELS = Object.freeze(['gpt-6-luna','gpt-6.1-terra']);
export const supportsImage = model=>VISION_MODELS.includes(model);
const PNG = Buffer.from([137,80,78,71,13,10,26,10]);

function pngSize(b){
  if(b.length<45||!b.subarray(0,8).equals(PNG)||b.readUInt32BE(8)!==13||b.toString('ascii',12,16)!=='IHDR')return null;
  let hasPixels=false;
  for(let at=8;at+12<=b.length;){
    const len=b.readUInt32BE(at), end=at+12+len;
    if(end>b.length)return null;
    const kind=b.toString('latin1',at+4,at+8);
    if(kind==='acTL')return null; // Only static images are accepted.
    if(kind==='IDAT'&&len)hasPixels=true;
    if(kind==='IEND')return len===0&&end===b.length&&hasPixels?[b.readUInt32BE(16),b.readUInt32BE(20)]:null;
    at=end;
  }
  return null;
}
function jpegSize(b){
  if(b.length<16||b.readUInt16BE(0)!==0xffd8||b.readUInt16BE(b.length-2)!==0xffd9)return null;
  let size=null;
  for(let at=2;at<b.length-4;){
    if(b[at++]!==0xff)return null;
    while(at<b.length-4&&b[at]===0xff)at++;
    const tag=b[at++], len=b.readUInt16BE(at);
    if(len<2||at+len>=b.length-2)return null;
    if([0xc0,0xc1,0xc2].includes(tag)&&len>=8)size=[b.readUInt16BE(at+5),b.readUInt16BE(at+3)];
    if(tag===0xda)return len>=6?size:null;
    at+=len;
  }
  return null;
}
// Never use the filename or declared multipart MIME type to decide what will be served.
export function inspectChatImage(file){
  const content=file?.buffer;
  if(!Buffer.isBuffer(content)||content.length===0)throw bad('没有收到图片，请重新选择。');
  if(content.length>IMAGE_LIMIT)throw new AppError(413,4131,'图片不能超过 4 MB。');
  const png=pngSize(content), size=png??jpegSize(content);
  if(!size)throw bad('只支持有效的静态 PNG 或 JPEG 图片，请用截图或导出后重试。');
  const [width,height]=size;
  if(!width||!height||width>7000||height>7000||width*height>20000000)throw bad('图片尺寸过大，请缩小至单边不超过 7000 像素、总计不超过 2000 万像素。');
  return {mime:png?'image/png':'image/jpeg',content};
}
export function withImage(text,image){
  return [{type:'text',text},{type:'image_url',image_url:{url:'data:'+image.mime+';base64,'+image.content.toString('base64')}}];
}
