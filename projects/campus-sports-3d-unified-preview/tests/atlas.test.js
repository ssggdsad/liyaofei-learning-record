// 李垚飞 · 24001010723 · 2026-12-01 整理
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {lyf_days, lyf_slotRows, lyf_createSelection, lyf_bookingHref} from '../js/atlas/availability.js';
const read=(name)=>JSON.parse(readFileSync(new URL('../mock/'+name+'.json',import.meta.url),'utf8'));
const venues=read('venues').items;
const v=venues.find(v=>v.id==='basketball-court');
const now=new Date('2026-11-25T17:00:00+08:00');
const dates=lyf_days(now);
const state={demoBaseDate:dates[0],bookings:[]};
test('按中国时间给出今天和其后六天，正确跨年和跨时区',()=>{
 assert.deepEqual(lyf_days(new Date('2026-12-31T17:00:00Z')), ['2027-01-01','2027-01-02','2027-01-03','2027-01-04','2027-01-05','2027-01-06','2027-01-07']);
});
test('使用原校验：过期、满额、可约各有真实状态',()=>{
 const slotRows=lyf_slotRows(v,dates[0],state,[{venueId:v.id,slotId:v.slots[1].id,dayOffset:0,reserved:v.slots[1].capacity}],now);
 assert.deepEqual(slotRows.map(x=>x.status), ['过期','已满','可预约']);
 assert.equal(slotRows.at(-1).ok,true);
});
test('关闭场馆及本地时段冲突不能提交',()=>{
 assert.ok(lyf_slotRows({...v,open:false},dates[1],state,[],now).every(x=>!x.ok&&x.status==='关闭'));
 const bookings=[{venueId:'track',date:dates[1],start:'08:00',end:'09:00',status:'upcoming'}];
 assert.equal(lyf_slotRows(v,dates[1],{...state,bookings},[],now)[0].status,'时间冲突');
});
test('场馆切换保留日期但重置时段；日期变更也重置',()=>{
 const s=lyf_createSelection(venues,dates[0]);
 assert.equal(s.venueId,'track');
 s.setDate(dates[1]); s.setSlot('morning'); s.setVenue(v.id);
 assert.equal(s.date,dates[1]); assert.equal(s.slotId,'');
 s.setSlot('morning'); s.setDate(dates[2]); assert.equal(s.slotId,'');
 assert.equal(s.setVenue('unknown'),false);
 assert.equal(s.venueId,v.id);
});
test('预约交接保留旧流程三个参数；未选、不可用时无链接',()=>{
 const url=new URL(lyf_bookingHref(v,dates[1],lyf_slotRows(v,dates[1],state,[],now)[0]),'http://localhost/');
 assert.equal(url.pathname,'/booking.html');
 assert.deepEqual(Object.fromEntries(url.searchParams),{venueId:'basketball-court',date:dates[1],slotId:'morning'});
 assert.equal(lyf_bookingHref(v,dates[1],null),null);
 assert.equal(lyf_bookingHref(v,dates[1],{ok:false,id:'morning'}),null);
});
