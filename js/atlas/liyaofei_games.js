// 姓名：李垚飞 | 学号：24001010723 | 时间：2026-12-15 | 大模型：Codex
// 李垚飞 · 24001010723 · 2026-12-06
import {liyaofei_sports} from './liyaofei_arcade.js';

// randomUUID needs a secure origin. A local Wi-Fi preview can still generate a v4 UUID.
export function liyaofei_roundId(liyaofei_crypto=globalThis.crypto) {
  if (liyaofei_crypto.randomUUID) return liyaofei_crypto.randomUUID();
  const liyaofei_bytes=liyaofei_crypto.getRandomValues(new Uint8Array(16));
  liyaofei_bytes[6]=(liyaofei_bytes[6]&15)|64;
  liyaofei_bytes[8]=(liyaofei_bytes[8]&63)|128;
  const liyaofei_hex=Array.from(liyaofei_bytes,liyaofei_n=>liyaofei_n.toString(16).padStart(2,'0')).join('');
  return [liyaofei_hex.slice(0,8),liyaofei_hex.slice(8,12),liyaofei_hex.slice(12,16),
    liyaofei_hex.slice(16,20),liyaofei_hex.slice(20)].join('-');
}

export function liyaofei_saveable(liyaofei_result,liyaofei_dual) {
  return !liyaofei_dual && Number.isInteger(liyaofei_result?.score) && liyaofei_result.score>0;
}

export const liyaofei_games = Object.freeze({
  badminton:{title:'火柴人羽毛球',duration:45000,instructions:'A / D 移动，W 起跳，空格或 J 挥拍。跳起迎球可扣杀，先到 7 分获胜。双人模式下，搭档用方向键移动、↑ 起跳、Enter 挥拍。',
    actions:[['left','向左'],['right','向右'],['jump','起跳'],['hit','挥拍']]},
  basket:{title:'第一人称弧线投篮',duration:45000,instructions:'A / D 或移动鼠标微调方向。按住空格或投篮键蓄力，观察虚线弧线，松开出手。连续命中三球可得双倍分。',
    actions:[['left','向左瞄准'],['right','向右瞄准'],['hold','按住投篮']]},
  run:{title:'火柴人 110 米跨栏',duration:45000,instructions:'交替按 A / D 加速，靠近栏架时按 W 或空格起跳。贴栏越过有速度加成，碰栏会减速。',
    actions:[['left','左脚'],['right','右脚'],['jump','跨栏']]},
  gym:{title:'火柴人杠铃深蹲',duration:45000,instructions:'按 ↓ 下蹲，用 A / D 调整重心。到达底部爆发区时按空格或 ↑ 顶起。每完成一组，杠铃会自动加片。',
    actions:[['down','下蹲'],['left','重心左移'],['right','重心右移'],['up','顶起']]}
});

// Apply input at its simulation time. Fixed steps make landing and rim crossings independent of screen refresh.
export function liyaofei_round(liyaofei_code,liyaofei_start,liyaofei_random=Math.random,liyaofei_options={}) {
  const liyaofei_spec=liyaofei_games[liyaofei_code];
  if(!liyaofei_spec)throw new RangeError('不支持的运动挑战。');
  const liyaofei_engine=liyaofei_sports[liyaofei_code](liyaofei_random,liyaofei_options);
  const liyaofei_hz=120;
  let liyaofei_ticks=0, liyaofei_elapsed=0, liyaofei_stopped=false,liyaofei_pausedAt=null;
  function liyaofei_advance(liyaofei_now){
    if(liyaofei_stopped || liyaofei_pausedAt!==null || liyaofei_engine.state.done)return;
    liyaofei_elapsed=Math.max(liyaofei_elapsed,Math.min(liyaofei_spec.duration,liyaofei_now-liyaofei_start));
    const liyaofei_target=Math.floor(liyaofei_elapsed*liyaofei_hz/1000);
    while(liyaofei_ticks<liyaofei_target && !liyaofei_engine.state.done){
      liyaofei_engine.step(1/liyaofei_hz);
      liyaofei_ticks++;
    }
  }
  return {
    get paused(){return liyaofei_pausedAt!==null;},
    pause(liyaofei_now){
      if(liyaofei_stopped || liyaofei_pausedAt!==null)return;
      liyaofei_advance(liyaofei_now);
      liyaofei_pausedAt=liyaofei_now;
    },
    resume(liyaofei_now){
      if(liyaofei_stopped || liyaofei_pausedAt===null)return;
      liyaofei_start+=Math.max(0,liyaofei_now-liyaofei_pausedAt);
      liyaofei_pausedAt=null;
    },
    frame(liyaofei_now) {
      liyaofei_advance(liyaofei_now);
      return {...liyaofei_engine.state,elapsed:liyaofei_elapsed,
        remaining:Math.max(0,liyaofei_spec.duration-liyaofei_elapsed),
        over:liyaofei_stopped||Boolean(liyaofei_engine.state.done)||liyaofei_elapsed>=liyaofei_spec.duration};
    },
    act(liyaofei_action,liyaofei_now) {
      liyaofei_advance(liyaofei_now);
      if(!liyaofei_stopped && liyaofei_pausedAt===null && !liyaofei_engine.state.done && liyaofei_elapsed<liyaofei_spec.duration)
        liyaofei_engine.act(liyaofei_action);
    },
    stop(){liyaofei_stopped=true;}
  };
}
