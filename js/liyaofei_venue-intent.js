// 李垚飞 | 24001010723 | 2026-12-15 | Codex
// 李垚飞 · 24001010723 · 2026-12-06
// 李垚飞 · 24001010723 · 2026-12-05
// Shared by the browser composer and the server. Private account questions retain their own route.
export const liyaofei_sports = Object.freeze([
  ['篮球', /篮球|投篮|basketball/i], ['羽毛球', /羽毛球|羽球|badminton/i],
  ['跑步', /跑步|慢跑|晨跑|夜跑|田径|跑道|跑圈|jogging|running/i], ['健身', /健身|力量训练|器械训练|撸铁|gym|fitness/i],
]);
export function liyaofei_venueIntent(liyaofei_question) {
  if (typeof liyaofei_question !== 'string' || /我的预约|本人.{0,4}预约|约了|预约了|订了|订单|取消|改期|帮.{0,2}订|代.{0,2}订|如何预约|怎么预约|预约流程|怎么用|写.{0,8}(文案|故事|计划)|实现|介绍|规则/.test(liyaofei_question)) return false;
  if(liyaofei_classify(liyaofei_question)!=='project')return false;
  if(/^(?:请|想|我想)?(?:推荐)?(?:人少|室内|随便看看|推荐场馆)/.test(liyaofei_question)||/人少.{0,6}(场|运动)|室内.{0,6}(运动|场)/.test(liyaofei_question))return true;
  const liyaofei_place = /场地|场馆|球场|球馆|跑道|场子|空位|空场|名额/.test(liyaofei_question);
  const liyaofei_sport = liyaofei_sports.some(([, liyaofei_re]) => liyaofei_re.test(liyaofei_question));
  const liyaofei_query = /找|搜|查|哪里|哪儿|哪[个里些块片]|能[打练跑去]|可[以约用]|[能可]预?约|有[没有哪些空]|空[位闲余场]|还有|剩余|时段/.test(liyaofei_question);
  const liyaofei_when = /今[天早晨晚]|明[天早晚]|后天|周[一二三四五六日天末]|下午|上午|晚上|\d{1,2}[:：点]|\d{4}-\d/.test(liyaofei_question);
  return (liyaofei_place || liyaofei_sport) && (liyaofei_query || liyaofei_when);
}

export function liyaofei_classify(liyaofei_q,liyaofei_mode){
  if(typeof liyaofei_q!=='string')return 'project';
  liyaofei_q=liyaofei_q.normalize('NFKC').replace(/[\u200b-\u200d\ufeff]/g,'').trim();
  const liyaofei_text=liyaofei_q.replace(/\s+/g,'');
  // These routes only return local guidance or the signed-in user's own records.
  if (/(?:我|本人|自己|当前登录).{0,9}(?:学号|手机号|电话号码|邮箱|个人信息|账号资料|账户资料|真实姓名|昵称|联系方式|个人资料|信用分)|(?:我的|本人|当前)(?:账号|账户|姓名|个人信息)|^我是谁[?。!]*$/.test(liyaofei_text)
      || /\bmy\s+(?:student\s*id|account|profile|phone|e-?mail)\b/i.test(liyaofei_q)) return 'profile';
  if (/^(?:请问)?(?:怎么|如何)(?:取消|修改|更改|新建)(?:我的)?预约[?。!]*$/.test(liyaofei_text)) return liyaofei_mode==='bookings'?'bookings':'project';
  if (/(?:帮我|替我|为我|给我|直接|请)(?:马上|立即|直接|现在)?(?:签到|退订|退报|取消报名|改签|退掉|(?:预约|预订|预定|订场)(?![了过到的在])|取消.{0,6}(?:预约|订单))|^(?:签到|取消订单|退订|退报)[!。]*$/.test(liyaofei_text)) return 'writes';
  if (/(?:我|本人|自己).{0,10}(?:已报名|报名[过的了]|参加[过的了]|有比赛|报了什么)|我的(?:活动|比赛|报名)/.test(liyaofei_text)) return 'profile';
  const liyaofei_personal=/(?:我|本人|自己|当前用户|当前账号).{0,12}(?:行程|日程|签到记录|出勤|违约|爽约|待签到|待使用|下一场|下次预约|有.{0,5}安排|有几单|有约吗)|(?:我的|本人|自己的).{0,32}(?:订场|预约|订单|预订|签到)|(?:我|本人|自己).{0,20}的(?:预约|订单|订场|预订)|(?:我|本人|自己).{0,12}取消[了过].{0,12}(?:预约|订单)/;
  const liyaofei_existing=/(?:有没有|是否|已经|有无|有没有帮我)(?:预?[订约]|签过到|打过卡)|(?:我|本人|自己).{0,9}(?:(?:[约订]|预定)[了过到的在]|约哪|订哪)|(?:下一场|下次)(?:预约|订场)/;
  const liyaofei_checkin=/(?:签到|打卡)(?:了没|了吗|没|了嘛|成功|情况|记录|了么)|(?:有没有|是否|已经|我|本人).{0,9}签到/;
  if (liyaofei_personal.test(liyaofei_text)||liyaofei_existing.test(liyaofei_text)||liyaofei_checkin.test(liyaofei_text)
      || /\b(?:my\s+(?:schedule|itinerary|reservations?|check[- ]?ins?)|did\s+i\s+(?:book|check\s*in))\b/i.test(liyaofei_q)) return 'bookings';
  if (/^(?:今天|明天|后天|周[一二三四五六日天])?(?:有[什么哪些啥]*|的)?(?:行程|日程|安排|(?:预约|订单|签到).{0,4}(?:情况|状态)|预约|订单)[?。!]*$|^(?:预订|预约|订)的(?:场馆|场地|球场)(?:在哪|在哪里|是哪个)/.test(liyaofei_text)) return 'clarify';
  if (liyaofei_mode!=='bookings' && /(?:可(?:以)?|能|还能)(?:预约|预订|订场|订|约)|有没有(?:空位|名额|可约)|还有(?:场地|空位|名额)/.test(liyaofei_text)) return 'project';
  const liyaofei_booking=/预约|预定|预订|订场|订了|约了|订单|\bbookings?\b/i.test(liyaofei_q);
  const liyaofei_other=/user\s*id|他人|别人|其他.{0,3}(账号|用户)|全(部|校).{0,8}(预约|订单)|查.{0,8}(同学|朋友|室友).{0,8}(预约|订单)/i.test(liyaofei_q);
  const liyaofei_instructions=/怎么|如何|在哪|哪里|步骤|流程|教程|how\s+(?:to|do)/i.test(liyaofei_q);
  if(liyaofei_booking&&!liyaofei_instructions&&/(?:帮我|请|直接|给我|替我).{0,8}(取消|修改|更改|改期|新建|创建|下单)|(?:取消|修改|改期)(?:掉)?(?:我|这)/.test(liyaofei_q))return'writes';
  if(liyaofei_mode==='bookings'||(liyaofei_booking&&liyaofei_other&&!liyaofei_instructions))return'bookings';
  if(!/^(?:请问)?(?:怎么|如何)(?:取消|修改|更改|新建)/.test(liyaofei_q)&&/(?:我|本人|自己).{0,15}(?:预约|预订|订|约)(?:过|的|到了|了)|我的.{0,6}(?:预约|订单)/.test(liyaofei_q))return'bookings';
  if(!liyaofei_booking)return'project';
  const liyaofei_personalQuery=/(?:我(的|自己)?|本人).{0,18}(?:(?:已|已经|有没有|有).{0,5}(?:预约|取消|订)|(?:预约|预订|订|约)(?:了|到|在).{0,6}(?:什么|哪些|哪(个|天)|多久|几点|时间|吗|没有))|(?:我的|自己的|本人).{0,14}(?:预约|订单).{0,9}(?:几点|什么时间|有哪些|在哪|什么时候|是什么|查)|\b(?:my|mine)\b.{0,12}\bbookings?\b/i;
  const liyaofei_directLookup=/^(?:请|帮我|麻烦你|我想|能不能|可以|一下|快速|现在|看看|帮忙)*\s*(?:查询|查看|查一下|查查|查|看一下|看看)\s*(?:我|本人|自己|今天|明天|后天|昨[天日]|已取消|预约|订单|\d{4}-)/i;
  if(liyaofei_personalQuery.test(liyaofei_q)||(!liyaofei_instructions&&liyaofei_directLookup.test(liyaofei_q))||/^\s*(?:我|自己|本人)的?(?:预约|订单|订场)(?:记录|列表)?[？?。！!\s]*$/.test(liyaofei_q))return'bookings';
  return 'project';
}
