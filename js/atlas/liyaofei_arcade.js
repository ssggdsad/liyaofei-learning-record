// 姓名：李垚飞 | 学号：24001010723 | 时间：2026-12-15 | 大模型：Codex
// 李垚飞 · 24001010723 · 2026-12-06
import {liyaofei_badminton,liyaofei_paintBadminton} from './liyaofei_badminton.js';
import {liyaofei_run,liyaofei_gym,liyaofei_paintRun,liyaofei_paintGym} from './liyaofei_athletics.js';
import {liyaofei_basket} from './liyaofei_basket.js';

export const liyaofei_sports = Object.freeze({run:liyaofei_run, gym:liyaofei_gym,
  badminton:liyaofei_badminton, basket:liyaofei_basket});
const liyaofei_painters = {run:liyaofei_paintRun, gym:liyaofei_paintGym, badminton:liyaofei_paintBadminton};

export function liyaofei_createArcadeSurface(liyaofei_template) {
  const liyaofei_canvas=liyaofei_template.content.firstElementChild.cloneNode(true);
  const liyaofei_context = liyaofei_canvas.getContext('2d',{alpha:false});
  const liyaofei_width=960, liyaofei_height=540;
  let liyaofei_code='', liyaofei_w=0,liyaofei_h=0;
  const liyaofei_resize=()=>{
    if(!liyaofei_code)return;
    const liyaofei_ratio=Math.min(2,window.devicePixelRatio||1);
    liyaofei_w=Math.max(1,Math.round(liyaofei_canvas.clientWidth*liyaofei_ratio));
    liyaofei_h=Math.max(1,Math.round(liyaofei_canvas.clientHeight*liyaofei_ratio));
    if(liyaofei_canvas.width!==liyaofei_w)liyaofei_canvas.width=liyaofei_w;
    if(liyaofei_canvas.height!==liyaofei_h)liyaofei_canvas.height=liyaofei_h;
  };
  const liyaofei_observer=new ResizeObserver(liyaofei_resize);
  liyaofei_observer.observe(liyaofei_canvas);
  return {
    supports(liyaofei_next) {
      return Boolean(liyaofei_context && Object.prototype.hasOwnProperty.call(liyaofei_painters,liyaofei_next));
    },
    show(liyaofei_next) {
      liyaofei_code=this.supports(liyaofei_next)?liyaofei_next:'';
      if(liyaofei_code && !liyaofei_canvas.isConnected)liyaofei_template.after(liyaofei_canvas);
      if(!liyaofei_code)liyaofei_canvas.remove();
      liyaofei_resize();
    },
    draw(liyaofei_frame) {
      if(!liyaofei_code || !liyaofei_context)return;
      const liyaofei_scale=Math.min(liyaofei_w/liyaofei_width,liyaofei_h/liyaofei_height);
      liyaofei_context.setTransform(1,0,0,1,0,0);
      liyaofei_context.fillStyle='#0e1315';liyaofei_context.fillRect(0,0,liyaofei_w,liyaofei_h);
      liyaofei_context.save();
      liyaofei_context.setTransform(liyaofei_scale,0,0,liyaofei_scale,(liyaofei_w-liyaofei_width*liyaofei_scale)/2,(liyaofei_h-liyaofei_height*liyaofei_scale)/2);
      liyaofei_context.beginPath();liyaofei_context.rect(0,0,liyaofei_width,liyaofei_height);liyaofei_context.clip();
      liyaofei_painters[liyaofei_code](liyaofei_context,liyaofei_frame,liyaofei_frame.elapsed/1000);
      liyaofei_context.restore();
    },
    dispose(){liyaofei_observer.disconnect();liyaofei_canvas.remove();}
  };
}
