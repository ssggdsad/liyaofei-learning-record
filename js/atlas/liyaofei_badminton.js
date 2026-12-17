// 李垚飞 · 24001010723 · 2026-12-06
// The simulation and Canvas share the same 960 × 540 court. Positive Y points down.
const liyaofei_floor = 438;
const liyaofei_netX = 480;
const liyaofei_netTop = 310;
const liyaofei_leftLine = 76;
const liyaofei_rightLine = 884;
const liyaofei_corkRadius = 4;
const liyaofei_tick = 1/120;
const liyaofei_swingTime = .39;
const liyaofei_gravity = 720;
const liyaofei_airDrag = .0018;
const liyaofei_walkingSpeed = 305;
const liyaofei_jumpSpeed = 520;
const liyaofei_legGravity = 1390;
const liyaofei_tau = 2*Math.PI;
const liyaofei_clamp = (liyaofei_value,liyaofei_min,liyaofei_max) => Math.max(liyaofei_min,Math.min(liyaofei_max,liyaofei_value));
const liyaofei_smooth = liyaofei_value => liyaofei_value*liyaofei_value*(3-2*liyaofei_value);

function liyaofei_player(liyaofei_side) {
  return {
    liyaofei_x:liyaofei_side===0 ? 230 : 730, liyaofei_y:liyaofei_floor,
    liyaofei_face:liyaofei_side===0 ? 1 : -1, liyaofei_vx:0, liyaofei_vy:0,
    liyaofei_left:false, liyaofei_right:false, liyaofei_swing:-1,
    liyaofei_spent:false, liyaofei_recovery:0, liyaofei_stride:0
  };
}

// Backswing, forward stroke and recovery. The exact string-bed centre is also used for collisions.
function liyaofei_racket(liyaofei_person,liyaofei_swing=liyaofei_person.liyaofei_swing) {
  let liyaofei_angle = -1.02;
  if (liyaofei_swing >= 0) {
    if (liyaofei_swing < .07) {
      liyaofei_angle -= 1.18*liyaofei_smooth(liyaofei_swing/.07);
    } else if (liyaofei_swing < .245) {
      liyaofei_angle = -2.20 + 2.92*liyaofei_smooth((liyaofei_swing-.07)/.175);
    } else {
      liyaofei_angle = .72 - 1.74*liyaofei_smooth(liyaofei_clamp((liyaofei_swing-.245)/.145,0,1));
    }
  }
  const liyaofei_dx = Math.cos(liyaofei_angle)*liyaofei_person.liyaofei_face;
  const liyaofei_dy = Math.sin(liyaofei_angle);
  const liyaofei_sx = liyaofei_person.liyaofei_x + liyaofei_person.liyaofei_face*3;
  const liyaofei_sy = liyaofei_person.liyaofei_y - 69;
  return {liyaofei_x:liyaofei_sx+78*liyaofei_dx,liyaofei_y:liyaofei_sy+78*liyaofei_dy,
    liyaofei_sx,liyaofei_sy,liyaofei_dx,liyaofei_dy};
}

function liyaofei_flight(liyaofei_bird,liyaofei_dt) {
  const liyaofei_oldVx=liyaofei_bird.liyaofei_vx, liyaofei_oldVy=liyaofei_bird.liyaofei_vy;
  const liyaofei_resistance=1/(1+liyaofei_airDrag*Math.hypot(liyaofei_oldVx,liyaofei_oldVy)*liyaofei_dt);
  liyaofei_bird.liyaofei_vx *= liyaofei_resistance;
  liyaofei_bird.liyaofei_vy = liyaofei_oldVy*liyaofei_resistance+liyaofei_gravity*liyaofei_dt;
  liyaofei_bird.liyaofei_x += (liyaofei_oldVx+liyaofei_bird.liyaofei_vx)*.5*liyaofei_dt;
  liyaofei_bird.liyaofei_y += (liyaofei_oldVy+liyaofei_bird.liyaofei_vy)*.5*liyaofei_dt;
}

function liyaofei_stringContact(liyaofei_oldTip,liyaofei_tip,liyaofei_bx,liyaofei_by,liyaofei_bird) {
  // Sweep in the moving racket's frame, then test the oval formed by strings plus cork.
  const liyaofei_dx=liyaofei_bx-liyaofei_oldTip.liyaofei_x, liyaofei_dy=liyaofei_by-liyaofei_oldTip.liyaofei_y;
  const liyaofei_sx=liyaofei_bird.liyaofei_x-liyaofei_tip.liyaofei_x-liyaofei_dx;
  const liyaofei_sy=liyaofei_bird.liyaofei_y-liyaofei_tip.liyaofei_y-liyaofei_dy;
  const liyaofei_t=liyaofei_clamp(-(liyaofei_dx*liyaofei_sx+liyaofei_dy*liyaofei_sy)/(liyaofei_sx**2+liyaofei_sy**2||1),0,1);
  const liyaofei_x=liyaofei_dx+liyaofei_sx*liyaofei_t,liyaofei_y=liyaofei_dy+liyaofei_sy*liyaofei_t;
  const liyaofei_long=liyaofei_x*liyaofei_tip.liyaofei_dx+liyaofei_y*liyaofei_tip.liyaofei_dy;
  const liyaofei_short=liyaofei_y*liyaofei_tip.liyaofei_dx-liyaofei_x*liyaofei_tip.liyaofei_dy;
  return (liyaofei_long/22)**2+(liyaofei_short/15)**2 <= 1;
}

export function liyaofei_badminton(liyaofei_random=Math.random,liyaofei_options={}) {
  const liyaofei_twoPlayer=Boolean(liyaofei_options.twoPlayer);
  const liyaofei_players=[liyaofei_player(0),liyaofei_player(1)];
  const liyaofei_shuttle={liyaofei_x:0,liyaofei_y:0,liyaofei_vx:0,liyaofei_vy:0,liyaofei_netHit:false,liyaofei_smash:false};
  const liyaofei_points=[0,0], liyaofei_arcadeScores=[0,0];
  const liyaofei_chains=[0,0], liyaofei_peaks=[0,0], liyaofei_trail=[];
  let liyaofei_phase='serve',liyaofei_server=0,liyaofei_lastTouch=-1,liyaofei_rally=0;
  let liyaofei_hits=0,liyaofei_elapsed=0,liyaofei_phaseTime=0,liyaofei_remainder=0;
  let liyaofei_lastPoint=null,liyaofei_effect=null,liyaofei_trailTick=0;
  let liyaofei_aiTimer=0,liyaofei_aiGoal=730,liyaofei_aiBar=0;

  function liyaofei_holdShuttle() {
    const liyaofei_host=liyaofei_players[liyaofei_server];
    liyaofei_shuttle.liyaofei_x=liyaofei_host.liyaofei_x+65*liyaofei_host.liyaofei_face;
    liyaofei_shuttle.liyaofei_y=liyaofei_host.liyaofei_y-108;
    liyaofei_shuttle.liyaofei_vx=0;
    liyaofei_shuttle.liyaofei_vy=0;
  }
  function liyaofei_serve() {
    liyaofei_phase='serve';
    liyaofei_phaseTime=0;
    liyaofei_lastTouch=-1;
    liyaofei_rally=0;
    liyaofei_chains.fill(0);
    liyaofei_peaks.fill(0);
    liyaofei_trail.length=0;
    liyaofei_shuttle.liyaofei_netHit=false;
    liyaofei_shuttle.liyaofei_smash=false;
    for (const [liyaofei_index,liyaofei_person] of liyaofei_players.entries()) {
      // Keep held controls through the change of service.
      const {liyaofei_left,liyaofei_right}=liyaofei_person;
      Object.assign(liyaofei_person,liyaofei_player(liyaofei_index),{liyaofei_left,liyaofei_right});
    }
    liyaofei_aiTimer=0;
    liyaofei_aiBar=0;
    liyaofei_aiGoal=730;
    liyaofei_holdShuttle();
  }
  function liyaofei_strike(liyaofei_person) {
    if (liyaofei_person.liyaofei_recovery>0) return;
    liyaofei_person.liyaofei_swing=0;
    liyaofei_person.liyaofei_spent=false;
    liyaofei_person.liyaofei_recovery=.40;
  }
  function liyaofei_jump(liyaofei_person) {
    if (liyaofei_person.liyaofei_y>=liyaofei_floor-.01 && liyaofei_person.liyaofei_vy===0)
      liyaofei_person.liyaofei_vy=-liyaofei_jumpSpeed;
  }
  function liyaofei_act(liyaofei_action) {
    if (typeof liyaofei_action!=='string' || liyaofei_phase==='done') return;
    const liyaofei_second=liyaofei_action.startsWith('p2-');
    if (liyaofei_second && !liyaofei_twoPlayer) return;
    const liyaofei_index=Number(liyaofei_second),liyaofei_person=liyaofei_players[liyaofei_index];
    const liyaofei_key=liyaofei_second ? liyaofei_action.slice(3) : liyaofei_action;
    switch (liyaofei_key) {
      case 'left': liyaofei_person.liyaofei_left=true; break;
      case 'right': liyaofei_person.liyaofei_right=true; break;
      case 'left-up': liyaofei_person.liyaofei_left=false; break;
      case 'right-up': liyaofei_person.liyaofei_right=false; break;
      case 'jump': if (liyaofei_phase!=='point') liyaofei_jump(liyaofei_person); break;
      case 'hit': if (liyaofei_phase!=='point') liyaofei_strike(liyaofei_person); break;
    }
  }
  function liyaofei_stepPlayer(liyaofei_person,liyaofei_index) {
    const liyaofei_sign=Number(liyaofei_person.liyaofei_right)-Number(liyaofei_person.liyaofei_left);
    const liyaofei_speed=(liyaofei_index===1 && !liyaofei_twoPlayer) ? 264 : liyaofei_walkingSpeed;
    const liyaofei_target=liyaofei_sign*liyaofei_speed;
    liyaofei_person.liyaofei_vx+=(liyaofei_target-liyaofei_person.liyaofei_vx)*(-Math.expm1(-19*liyaofei_tick));
    const liyaofei_before=liyaofei_person.liyaofei_x;
    const liyaofei_limit=liyaofei_phase==='serve' && liyaofei_index===liyaofei_server ? 73 : 27;
    const liyaofei_min=liyaofei_index===0 ? 38 : liyaofei_netX+liyaofei_limit;
    const liyaofei_max=liyaofei_index===0 ? liyaofei_netX-liyaofei_limit : 922;
    liyaofei_person.liyaofei_x=liyaofei_clamp(liyaofei_before+liyaofei_person.liyaofei_vx*liyaofei_tick,liyaofei_min,liyaofei_max);
    liyaofei_person.liyaofei_stride+=Math.abs(liyaofei_person.liyaofei_x-liyaofei_before)*.038;
    liyaofei_person.liyaofei_y+=liyaofei_person.liyaofei_vy*liyaofei_tick+.5*liyaofei_legGravity*liyaofei_tick**2;
    liyaofei_person.liyaofei_vy+=liyaofei_legGravity*liyaofei_tick;
    if (liyaofei_person.liyaofei_y>=liyaofei_floor) {
      liyaofei_person.liyaofei_y=liyaofei_floor;
      liyaofei_person.liyaofei_vy=0;
    }
    liyaofei_person.liyaofei_recovery=Math.max(0,liyaofei_person.liyaofei_recovery-liyaofei_tick);
    if (liyaofei_person.liyaofei_swing>=0) {
      liyaofei_person.liyaofei_swing+=liyaofei_tick;
      if (liyaofei_person.liyaofei_swing>=liyaofei_swingTime) liyaofei_person.liyaofei_swing=-1;
    }
  }
  function liyaofei_aimAI() {
    const liyaofei_playerTwo=liyaofei_players[1];
    const liyaofei_receiving=liyaofei_phase==='rally' && liyaofei_lastTouch===0 && !liyaofei_shuttle.liyaofei_netHit;
    if (liyaofei_phase==='serve' && liyaofei_server===1 && liyaofei_phaseTime>.56) liyaofei_strike(liyaofei_playerTwo);
    liyaofei_aiTimer-=liyaofei_tick;
    liyaofei_aiBar-=liyaofei_tick;
    if (liyaofei_aiTimer<=0) {
      liyaofei_aiTimer=.12+.085*liyaofei_random();
      liyaofei_aiGoal=730;
      if (liyaofei_receiving) {
        const liyaofei_guess={...liyaofei_shuttle};
        for (let liyaofei_i=0;liyaofei_i<60;liyaofei_i++) {
          liyaofei_flight(liyaofei_guess,1/50);
          if (liyaofei_guess.liyaofei_vy>0 && liyaofei_guess.liyaofei_y>=319) break;
        }
        liyaofei_aiGoal=liyaofei_clamp(liyaofei_guess.liyaofei_x+63+(liyaofei_random()-.5)*35,520,906);
      }
    }
    const liyaofei_distance=liyaofei_aiGoal-liyaofei_playerTwo.liyaofei_x;
    liyaofei_playerTwo.liyaofei_left=liyaofei_distance < -8;
    liyaofei_playerTwo.liyaofei_right=liyaofei_distance > 8;
    if (!liyaofei_receiving || liyaofei_aiBar>0 || liyaofei_playerTwo.liyaofei_recovery>0) return;
    liyaofei_aiBar=.035;
    const liyaofei_forecast={...liyaofei_shuttle}, liyaofei_actor={...liyaofei_playerTwo};
    // Try an actual forward swing against a short forecast, using the same joint arc as the human player.
    for (let liyaofei_i=1;liyaofei_i<=27;liyaofei_i++) {
      liyaofei_flight(liyaofei_forecast,liyaofei_tick);
      liyaofei_actor.liyaofei_x+=liyaofei_actor.liyaofei_vx*liyaofei_tick;
      if (liyaofei_i<9 || liyaofei_forecast.liyaofei_x<=liyaofei_netX) continue;
      const liyaofei_tip=liyaofei_racket(liyaofei_actor,liyaofei_i*liyaofei_tick);
      if (Math.hypot(liyaofei_tip.liyaofei_x-liyaofei_forecast.liyaofei_x,
                     liyaofei_tip.liyaofei_y-liyaofei_forecast.liyaofei_y)<18) {
        liyaofei_strike(liyaofei_playerTwo);
        break;
      }
    }
  }

  function liyaofei_impact(liyaofei_type,liyaofei_side) {
    liyaofei_effect={liyaofei_type,liyaofei_side,liyaofei_x:liyaofei_shuttle.liyaofei_x,
      liyaofei_y:liyaofei_shuttle.liyaofei_y,liyaofei_at:liyaofei_elapsed};
  }
  function liyaofei_returnShot(liyaofei_index) {
    const liyaofei_person=liyaofei_players[liyaofei_index],liyaofei_face=liyaofei_person.liyaofei_face;
    const liyaofei_service=liyaofei_phase==='serve';
    const liyaofei_smash=!liyaofei_service && liyaofei_person.liyaofei_y<liyaofei_floor-16;
    const liyaofei_drive=liyaofei_clamp(liyaofei_face*liyaofei_person.liyaofei_vx/liyaofei_walkingSpeed,-1,1);
    const liyaofei_low=liyaofei_clamp((liyaofei_shuttle.liyaofei_y-326)/68,0,1);
    const liyaofei_jitter=(liyaofei_random()-.5)*32;
    if (liyaofei_service) {
      liyaofei_shuttle.liyaofei_vx=liyaofei_face*(660+90*liyaofei_drive+liyaofei_jitter);
      liyaofei_shuttle.liyaofei_vy=-460+42*liyaofei_drive;
    } else if (liyaofei_smash) {
      liyaofei_shuttle.liyaofei_vx=liyaofei_face*(1050+90*liyaofei_drive+liyaofei_jitter);
      liyaofei_shuttle.liyaofei_vy=28+liyaofei_drive*98+(298-liyaofei_shuttle.liyaofei_y)*.60;
    } else {
      liyaofei_shuttle.liyaofei_vx=liyaofei_face*(666+126*liyaofei_drive+liyaofei_jitter);
      liyaofei_shuttle.liyaofei_vy=-480+215*liyaofei_low+148*liyaofei_drive;
    }
    liyaofei_phase='rally';
    liyaofei_shuttle.liyaofei_smash=liyaofei_smash;
    liyaofei_shuttle.liyaofei_netHit=false;
    liyaofei_person.liyaofei_spent=true;
    liyaofei_lastTouch=liyaofei_index;
    liyaofei_rally++;
    if (liyaofei_index===0) liyaofei_hits++;
    liyaofei_chains[liyaofei_index]=liyaofei_smash ? liyaofei_chains[liyaofei_index]+1 : 0;
    liyaofei_peaks[liyaofei_index]=Math.max(liyaofei_peaks[liyaofei_index],liyaofei_chains[liyaofei_index]);
    liyaofei_trail.length=0;
    liyaofei_impact(liyaofei_smash ? 'smash' : 'hit',liyaofei_index);
  }
  function liyaofei_award(liyaofei_winner,liyaofei_reason) {
    const liyaofei_bonus=Math.min(15,5*Math.floor(liyaofei_rally/4))+
      Math.min(15,5*Math.max(0,liyaofei_peaks[liyaofei_winner]-1));
    const liyaofei_reward=20+liyaofei_bonus;
    liyaofei_points[liyaofei_winner]++;
    liyaofei_arcadeScores[liyaofei_winner]+=liyaofei_reward;
    liyaofei_lastPoint={liyaofei_winner,liyaofei_reason,liyaofei_reward,liyaofei_bonus};
    liyaofei_server=liyaofei_winner;
    liyaofei_phase=liyaofei_points[liyaofei_winner]>=7 ? 'done' : 'point';
    liyaofei_phaseTime=0;
    liyaofei_shuttle.liyaofei_vx=0;
    liyaofei_shuttle.liyaofei_vy=0;
    liyaofei_impact('landing',liyaofei_winner);
  }
  function liyaofei_resolveFlight(liyaofei_oldX,liyaofei_oldY) {
    const liyaofei_direction=Math.sign(liyaofei_shuttle.liyaofei_x-liyaofei_oldX);
    const liyaofei_plane=liyaofei_netX-liyaofei_direction*(liyaofei_corkRadius+1);
    if (!liyaofei_shuttle.liyaofei_netHit && liyaofei_direction &&
        liyaofei_direction*(liyaofei_oldX-liyaofei_plane)<0 && liyaofei_direction*(liyaofei_shuttle.liyaofei_x-liyaofei_plane)>=0) {
      const liyaofei_cross=(liyaofei_plane-liyaofei_oldX)/(liyaofei_shuttle.liyaofei_x-liyaofei_oldX);
      const liyaofei_y=liyaofei_oldY+(liyaofei_shuttle.liyaofei_y-liyaofei_oldY)*liyaofei_cross;
      if (liyaofei_y+liyaofei_corkRadius>=liyaofei_netTop) {
        liyaofei_shuttle.liyaofei_x=liyaofei_plane;
        liyaofei_shuttle.liyaofei_y=liyaofei_y;
        liyaofei_shuttle.liyaofei_vx*=-.24;
        liyaofei_shuttle.liyaofei_vy=Math.max(62,liyaofei_shuttle.liyaofei_vy*.40);
        liyaofei_shuttle.liyaofei_netHit=true;
        liyaofei_shuttle.liyaofei_smash=false;
        liyaofei_impact('net',liyaofei_lastTouch);
      }
    }
    if (liyaofei_shuttle.liyaofei_y+liyaofei_corkRadius<liyaofei_floor) return;
    const liyaofei_cross=liyaofei_clamp((liyaofei_floor-liyaofei_corkRadius-liyaofei_oldY)/(liyaofei_shuttle.liyaofei_y-liyaofei_oldY||1),0,1);
    liyaofei_shuttle.liyaofei_x=liyaofei_oldX+(liyaofei_shuttle.liyaofei_x-liyaofei_oldX)*liyaofei_cross;
    liyaofei_shuttle.liyaofei_y=liyaofei_floor-liyaofei_corkRadius;
    const liyaofei_out=liyaofei_shuttle.liyaofei_x+liyaofei_corkRadius<liyaofei_leftLine ||
      liyaofei_shuttle.liyaofei_x-liyaofei_corkRadius>liyaofei_rightLine;
    const liyaofei_landingSide=Number(liyaofei_shuttle.liyaofei_x>=liyaofei_netX);
    const liyaofei_fault=liyaofei_shuttle.liyaofei_netHit || liyaofei_out || liyaofei_landingSide===liyaofei_lastTouch;
    const liyaofei_reason=liyaofei_shuttle.liyaofei_netHit ? 'net' : liyaofei_out ? 'out' : liyaofei_fault ? 'short' : 'in';
    liyaofei_award(liyaofei_fault ? 1-liyaofei_lastTouch : liyaofei_lastTouch,liyaofei_reason);
  }
  function liyaofei_simulate() {
    liyaofei_elapsed+=liyaofei_tick;
    liyaofei_phaseTime+=liyaofei_tick;
    if (liyaofei_phase==='point') {
      if (liyaofei_phaseTime>=.86) liyaofei_serve();
      return;
    }
    if (!liyaofei_twoPlayer) liyaofei_aimAI();
    const liyaofei_oldTips=liyaofei_players.map(liyaofei_person=>liyaofei_racket(liyaofei_person));
    const liyaofei_oldX=liyaofei_shuttle.liyaofei_x, liyaofei_oldY=liyaofei_shuttle.liyaofei_y;
    liyaofei_players.forEach(liyaofei_stepPlayer);
    if (liyaofei_phase==='serve') liyaofei_holdShuttle();
    else {
      liyaofei_flight(liyaofei_shuttle,liyaofei_tick);
      liyaofei_resolveFlight(liyaofei_oldX,liyaofei_oldY);
      if (liyaofei_phase!=='rally') return;
    }
    // A side can return only a live incoming shuttle on its own half.
    const liyaofei_index=liyaofei_phase==='serve' ? liyaofei_server : 1-liyaofei_lastTouch;
    const liyaofei_person=liyaofei_players[liyaofei_index];
    if (!liyaofei_shuttle.liyaofei_netHit && !liyaofei_person.liyaofei_spent &&
        liyaofei_person.liyaofei_swing>=.070 && liyaofei_person.liyaofei_swing<=.245 &&
        (liyaofei_shuttle.liyaofei_x-liyaofei_netX)*liyaofei_person.liyaofei_face<=0 &&
        liyaofei_stringContact(liyaofei_oldTips[liyaofei_index],liyaofei_racket(liyaofei_person),liyaofei_oldX,liyaofei_oldY,liyaofei_shuttle)) {
      liyaofei_returnShot(liyaofei_index);
    }
    if (liyaofei_phase==='rally' && ++liyaofei_trailTick%3===0) {
      liyaofei_trail.push([liyaofei_shuttle.liyaofei_x,liyaofei_shuttle.liyaofei_y]);
      if (liyaofei_trail.length>13) liyaofei_trail.shift();
    }
  }
  function liyaofei_cue() {
    if (liyaofei_phase==='point' || liyaofei_phase==='done') {
      const liyaofei_name=liyaofei_lastPoint.liyaofei_winner===0 ? '一号' : liyaofei_twoPlayer ? '二号' : '电脑';
      const liyaofei_call={net:'触网',out:'界外',short:'未过网',in:'界内落地'}[liyaofei_lastPoint.liyaofei_reason];
      return liyaofei_name+(liyaofei_phase==='done'?'抢七获胜':'得分')+' · '+liyaofei_call+
        (liyaofei_lastPoint.liyaofei_winner===0?' +'+liyaofei_lastPoint.liyaofei_reward:'');
    }
    if (liyaofei_phase==='serve') return liyaofei_server===0 ? '一号发球 · 点挥拍' : liyaofei_twoPlayer?'二号发球 · 点挥拍':'电脑准备发球';
    if (liyaofei_shuttle.liyaofei_netHit) return '触网回弹';
    if (liyaofei_shuttle.liyaofei_smash) return '跳杀！';
    return liyaofei_lastTouch===0 ? (liyaofei_twoPlayer?'二号接球':'对手接球') : '一号接球 · 移动或起跳挥拍';
  }
  liyaofei_serve();
  return {
    act:liyaofei_act,
    step(liyaofei_dt) {
      if (!Number.isFinite(liyaofei_dt) || liyaofei_dt<=0 || liyaofei_phase==='done') return;
      liyaofei_remainder+=liyaofei_dt;
      const liyaofei_steps=Math.floor((liyaofei_remainder+1e-10)/liyaofei_tick);
      liyaofei_remainder=Math.max(0,liyaofei_remainder-liyaofei_steps*liyaofei_tick);
      for (let liyaofei_i=0;liyaofei_i<liyaofei_steps && liyaofei_phase!=='done';liyaofei_i++) liyaofei_simulate();
    },
    get state() {
      const liyaofei_person=liyaofei_players[0],liyaofei_tip=liyaofei_racket(liyaofei_person);
      const liyaofei_reach=Math.hypot(liyaofei_tip.liyaofei_x-liyaofei_shuttle.liyaofei_x,liyaofei_tip.liyaofei_y-liyaofei_shuttle.liyaofei_y);
      return {
        score:liyaofei_arcadeScores[0],hits:liyaofei_hits,cue:liyaofei_cue(),done:liyaofei_phase==='done',
        charge:liyaofei_phase==='rally'&&liyaofei_lastTouch===1 ? liyaofei_clamp(1-liyaofei_reach/160,0,1) : 0,
        liyaofei_twoPlayer,liyaofei_phase,liyaofei_server,liyaofei_lastTouch,liyaofei_rally,liyaofei_elapsed,
        liyaofei_points:[...liyaofei_points],liyaofei_arcadeScores:[...liyaofei_arcadeScores],
        liyaofei_players:liyaofei_players.map(liyaofei_entry=>({...liyaofei_entry})),
        liyaofei_shuttle:{...liyaofei_shuttle},liyaofei_trail:liyaofei_trail.map(liyaofei_point=>[...liyaofei_point]),
        liyaofei_effect:liyaofei_effect && {...liyaofei_effect},liyaofei_lastPoint:liyaofei_lastPoint && {...liyaofei_lastPoint}
      };
    }
  };
}


const liyaofei_stadiumCache = new WeakMap();
const liyaofei_gold = '#ffcf79';
const liyaofei_mint = '#82e7d1';
const liyaofei_uiFont = '"Barlow Condensed","Arial Narrow","Microsoft YaHei",sans-serif';

function liyaofei_line(liyaofei_ctx,liyaofei_points,liyaofei_stroke,liyaofei_width) {
  liyaofei_ctx.strokeStyle=liyaofei_stroke;
  liyaofei_ctx.lineWidth=liyaofei_width;
  liyaofei_ctx.beginPath();
  liyaofei_ctx.moveTo(...liyaofei_points[0]);
  for (let liyaofei_i=1;liyaofei_i<liyaofei_points.length;liyaofei_i++) liyaofei_ctx.lineTo(...liyaofei_points[liyaofei_i]);
  liyaofei_ctx.stroke();
}
function liyaofei_shape(liyaofei_ctx,liyaofei_points,liyaofei_fill) {
  liyaofei_ctx.fillStyle=liyaofei_fill;
  liyaofei_ctx.beginPath();
  liyaofei_ctx.moveTo(...liyaofei_points[0]);
  for (let liyaofei_i=1;liyaofei_i<liyaofei_points.length;liyaofei_i++) liyaofei_ctx.lineTo(...liyaofei_points[liyaofei_i]);
  liyaofei_ctx.closePath();
  liyaofei_ctx.fill();
}
function liyaofei_oval(liyaofei_ctx,liyaofei_x,liyaofei_y,liyaofei_rx,liyaofei_ry,liyaofei_fill) {
  liyaofei_ctx.fillStyle=liyaofei_fill;
  liyaofei_ctx.beginPath();
  liyaofei_ctx.ellipse(liyaofei_x,liyaofei_y,liyaofei_rx,liyaofei_ry,0,0,liyaofei_tau);
  liyaofei_ctx.fill();
}
function liyaofei_label(liyaofei_ctx,liyaofei_text,liyaofei_x,liyaofei_y,liyaofei_size,liyaofei_color,liyaofei_align='center') {
  liyaofei_ctx.font='700 '+liyaofei_size+'px '+liyaofei_uiFont;
  liyaofei_ctx.textAlign=liyaofei_align;
  liyaofei_ctx.textBaseline='middle';
  liyaofei_ctx.fillStyle=liyaofei_color;
  liyaofei_ctx.fillText(liyaofei_text,liyaofei_x,liyaofei_y);
}
function liyaofei_wash(liyaofei_ctx,liyaofei_x,liyaofei_y,liyaofei_radius,liyaofei_color) {
  const liyaofei_glow=liyaofei_ctx.createRadialGradient(liyaofei_x,liyaofei_y,0,liyaofei_x,liyaofei_y,liyaofei_radius);
  liyaofei_glow.addColorStop(0,liyaofei_color);
  liyaofei_glow.addColorStop(1,'rgba(0,0,0,0)');
  liyaofei_ctx.fillStyle=liyaofei_glow;
  liyaofei_ctx.fillRect(liyaofei_x-liyaofei_radius,liyaofei_y-liyaofei_radius,2*liyaofei_radius,2*liyaofei_radius);
}

function liyaofei_stadium(liyaofei_ctx) {
  const liyaofei_wall=liyaofei_ctx.createLinearGradient(0,0,0,540);
  for (const [liyaofei_y,liyaofei_col] of [[0,'#080c13'],[.39,'#16282b'],[.68,'#283b36'],[1,'#101916']])
    liyaofei_wall.addColorStop(liyaofei_y,liyaofei_col);
  liyaofei_ctx.fillStyle=liyaofei_wall;
  liyaofei_ctx.fillRect(0,0,960,540);
  for (const liyaofei_x of [172,788]) {
    liyaofei_wash(liyaofei_ctx,liyaofei_x,90,230,'rgba(245,201,118,.21)');
    liyaofei_shape(liyaofei_ctx,[[liyaofei_x-27,76],[liyaofei_x+27,76],[liyaofei_x+181,337],[liyaofei_x-102,337]],'rgba(255,231,160,.035)');
  }
  // Blackened steel ribs, clerestory glazing and individually lit acoustic fins.
  for (let liyaofei_i=0;liyaofei_i<15;liyaofei_i++) {
    const liyaofei_x=liyaofei_i*70-10;
    liyaofei_shape(liyaofei_ctx,[[liyaofei_x,105],[liyaofei_x+49,110],[liyaofei_x+40,212],[liyaofei_x-6,212]],'#203331');
    liyaofei_line(liyaofei_ctx,[[liyaofei_x+2,109],[liyaofei_x-4,213]],'rgba(217,185,123,.38)',2);
    liyaofei_line(liyaofei_ctx,[[liyaofei_x+10,121],[liyaofei_x+40,125]],'rgba(149,190,170,.18)',1);
  }
  for (const liyaofei_shift of [0,23]) {
    liyaofei_ctx.beginPath(); liyaofei_ctx.moveTo(-12,68+liyaofei_shift);
    liyaofei_ctx.quadraticCurveTo(480,149+liyaofei_shift,972,68+liyaofei_shift);
    liyaofei_ctx.strokeStyle=liyaofei_shift?'#907b55':'#3b3934';
    liyaofei_ctx.lineWidth=liyaofei_shift?2:7; liyaofei_ctx.stroke();
  }
  for (const liyaofei_x of [123,222,330,630,738,837]) {
    liyaofei_ctx.fillStyle='#292a27'; liyaofei_ctx.fillRect(liyaofei_x-20,81,40,7);
    for (let liyaofei_i=0;liyaofei_i<4;liyaofei_i++) liyaofei_oval(liyaofei_ctx,liyaofei_x-13+liyaofei_i*9,87,2.7,1.7,'#ffe4ab');
  }
  // Three rows of seats form the grandstand's perspective, with aisles kept open.
  for (let liyaofei_row=0;liyaofei_row<3;liyaofei_row++) {
    const liyaofei_y=226+liyaofei_row*22;
    liyaofei_ctx.fillStyle='#111e22'; liyaofei_ctx.fillRect(0,liyaofei_y-2,960,20);
    for (let liyaofei_i=0;liyaofei_i<52;liyaofei_i++) {
      if (liyaofei_i%13===0 || liyaofei_i%13===12) continue;
      const liyaofei_x=liyaofei_i*19-8+(liyaofei_row%2)*4;
      liyaofei_shape(liyaofei_ctx,[[liyaofei_x,liyaofei_y],[liyaofei_x+13,liyaofei_y],
        [liyaofei_x+12,liyaofei_y+7],[liyaofei_x+2,liyaofei_y+7]],(liyaofei_row+liyaofei_i)%4===0?'#625144':'#374847');
      liyaofei_ctx.fillStyle='#263536'; liyaofei_ctx.fillRect(liyaofei_x+1,liyaofei_y+8,13,2);
    }
    liyaofei_line(liyaofei_ctx,[[0,liyaofei_y+16],[960,liyaofei_y+16]],'#705e49',1);
  }
  liyaofei_ctx.fillStyle='#24312f'; liyaofei_ctx.fillRect(0,291,960,30);
  liyaofei_line(liyaofei_ctx,[[0,295],[960,295]],'#ac9163',2);
  liyaofei_line(liyaofei_ctx,[[0,318],[960,318]],'#ede0ac',2);
  const liyaofei_wood=liyaofei_ctx.createLinearGradient(0,319,0,540);
  liyaofei_wood.addColorStop(0,'#8d795a'); liyaofei_wood.addColorStop(.55,'#514c3a'); liyaofei_wood.addColorStop(1,'#272e29');
  liyaofei_ctx.fillStyle=liyaofei_wood; liyaofei_ctx.fillRect(0,320,960,220);
  for (let liyaofei_i=-8;liyaofei_i<20;liyaofei_i++)
    liyaofei_line(liyaofei_ctx,[[480+(liyaofei_i-6)*54,319],[480+(liyaofei_i-6)*143,540]],'rgba(226,205,155,.19)',1);
  const liyaofei_court=liyaofei_ctx.createLinearGradient(0,323,0,504);
  liyaofei_court.addColorStop(0,'#356b56'); liyaofei_court.addColorStop(.56,'#195543'); liyaofei_court.addColorStop(1,'#0c3931');
  liyaofei_shape(liyaofei_ctx,[[126,326],[834,326],[936,502],[24,502]],liyaofei_court);
  liyaofei_line(liyaofei_ctx,[[135,332],[825,332],[907,485],[53,485],[135,332]],'#e1debd',2);
  liyaofei_line(liyaofei_ctx,[[141,344],[819,344]],'rgba(239,234,202,.68)',1.5);
  liyaofei_line(liyaofei_ctx,[[63,468],[897,468]],'rgba(239,234,202,.68)',1.5);
  for (const liyaofei_x of [171,377,583,789])
    liyaofei_line(liyaofei_ctx,[[liyaofei_x,332],[480+(liyaofei_x-480)*1.237,485]],'rgba(239,234,202,.72)',1.6);
  liyaofei_line(liyaofei_ctx,[[99,399],[355,399]],'rgba(239,234,202,.59)',1.5);
  liyaofei_line(liyaofei_ctx,[[605,399],[861,399]],'rgba(239,234,202,.59)',1.5);
  liyaofei_line(liyaofei_ctx,[[480,332],[480,485]],'rgba(243,231,188,.35)',1.3);
  for (const liyaofei_x of [liyaofei_leftLine,liyaofei_rightLine]) liyaofei_line(liyaofei_ctx,[[liyaofei_x,442],[liyaofei_x,434]],'#fff0bf',2.2);
  liyaofei_wash(liyaofei_ctx,480,432,253,'rgba(162,220,151,.07)');
}

function liyaofei_backdrop(liyaofei_ctx) {
  const liyaofei_canvas=liyaofei_ctx.canvas;
  const liyaofei_scale=liyaofei_clamp(Math.ceil(liyaofei_canvas.width/960),1,2);
  let liyaofei_cached=liyaofei_stadiumCache.get(liyaofei_canvas);
  if (!liyaofei_cached || liyaofei_cached.liyaofei_scale!==liyaofei_scale) {
    const liyaofei_surface=typeof OffscreenCanvas==='function' ? new OffscreenCanvas(960*liyaofei_scale,540*liyaofei_scale)
      : liyaofei_canvas.ownerDocument?.createElement('canvas');
    if (!liyaofei_surface) { liyaofei_stadium(liyaofei_ctx); return; }
    liyaofei_surface.width=960*liyaofei_scale;
    liyaofei_surface.height=540*liyaofei_scale;
    const liyaofei_background=liyaofei_surface.getContext('2d');
    if (!liyaofei_background) { liyaofei_stadium(liyaofei_ctx); return; }
    liyaofei_background.scale(liyaofei_scale,liyaofei_scale);
    liyaofei_stadium(liyaofei_background);
    liyaofei_cached={liyaofei_scale,liyaofei_surface};
    liyaofei_stadiumCache.set(liyaofei_canvas,liyaofei_cached);
  }
  liyaofei_ctx.drawImage(liyaofei_cached.liyaofei_surface,0,0,960,540);
}

function liyaofei_elbow(liyaofei_a,liyaofei_b,liyaofei_l1,liyaofei_l2,liyaofei_bend) {
  const liyaofei_dx=liyaofei_b[0]-liyaofei_a[0],liyaofei_dy=liyaofei_b[1]-liyaofei_a[1];
  const liyaofei_span=Math.hypot(liyaofei_dx,liyaofei_dy)||1;
  const liyaofei_reach=liyaofei_clamp(liyaofei_span,Math.abs(liyaofei_l1-liyaofei_l2)+.01,liyaofei_l1+liyaofei_l2);
  const liyaofei_along=(liyaofei_l1**2-liyaofei_l2**2+liyaofei_reach**2)/(2*liyaofei_reach);
  const liyaofei_side=liyaofei_bend*Math.sqrt(Math.max(0,liyaofei_l1**2-liyaofei_along**2));
  return [liyaofei_a[0]+(liyaofei_along*liyaofei_dx-liyaofei_side*liyaofei_dy)/liyaofei_span,
    liyaofei_a[1]+(liyaofei_along*liyaofei_dy+liyaofei_side*liyaofei_dx)/liyaofei_span];
}

function liyaofei_drawRacket(liyaofei_ctx,liyaofei_tip,liyaofei_color) {
  liyaofei_ctx.save();
  liyaofei_ctx.translate(liyaofei_tip.liyaofei_x,liyaofei_tip.liyaofei_y);
  liyaofei_ctx.rotate(Math.atan2(liyaofei_tip.liyaofei_dy,liyaofei_tip.liyaofei_dx));
  liyaofei_line(liyaofei_ctx,[[-44,0],[-15,0]],'#d4e0d8',2.1);
  liyaofei_line(liyaofei_ctx,[[-48,0],[-39,0]],liyaofei_color,4);
  liyaofei_ctx.beginPath(); liyaofei_ctx.ellipse(0,0,18,11,0,0,liyaofei_tau);
  liyaofei_ctx.fillStyle='rgba(15,32,34,.58)';liyaofei_ctx.fill();
  liyaofei_ctx.strokeStyle=liyaofei_color;liyaofei_ctx.lineWidth=2.8;liyaofei_ctx.stroke();
  liyaofei_ctx.clip();
  for (let liyaofei_i=-4;liyaofei_i<=4;liyaofei_i++)
    liyaofei_line(liyaofei_ctx,[[liyaofei_i*3.8,-11],[liyaofei_i*3.8,11]],'#d7e4d1',.65);
  for (let liyaofei_i=-2;liyaofei_i<=2;liyaofei_i++)
    liyaofei_line(liyaofei_ctx,[[-18,liyaofei_i*3.9],[18,liyaofei_i*3.9]],'#d7e4d1',.65);
  liyaofei_ctx.restore();
}

function liyaofei_athlete(liyaofei_ctx,liyaofei_person,liyaofei_side) {
  const {liyaofei_x,liyaofei_y,liyaofei_face}=liyaofei_person;
  const liyaofei_color=liyaofei_side===0 ? liyaofei_gold : liyaofei_mint;
  const liyaofei_height=liyaofei_floor-liyaofei_y;
  const liyaofei_running=Math.min(1,Math.abs(liyaofei_person.liyaofei_vx)/230);
  liyaofei_oval(liyaofei_ctx,liyaofei_x+3,liyaofei_floor+2,Math.max(10,27-liyaofei_height*.11),4.2,'rgba(2,13,15,.37)');
  const liyaofei_hips=[liyaofei_x,liyaofei_y-39];
  const liyaofei_tip=liyaofei_racket(liyaofei_person);
  const liyaofei_shoulders=[liyaofei_tip.liyaofei_sx,liyaofei_tip.liyaofei_sy];
  const liyaofei_grip=[liyaofei_shoulders[0]+liyaofei_tip.liyaofei_dx*34,liyaofei_shoulders[1]+liyaofei_tip.liyaofei_dy*34];
  const liyaofei_arm=liyaofei_elbow(liyaofei_shoulders,liyaofei_grip,21,18,-liyaofei_face);
  for (const liyaofei_sign of [-1,1]) {
    const liyaofei_gait=Math.sin(liyaofei_person.liyaofei_stride)*liyaofei_running*liyaofei_sign;
    const liyaofei_ankle=[liyaofei_x+liyaofei_sign*8*liyaofei_face+liyaofei_gait*18,
      liyaofei_y-3-Math.max(0,liyaofei_gait)*10-Math.min(1,liyaofei_height/65)*(liyaofei_sign>0?13:4)];
    const liyaofei_knee=liyaofei_elbow(liyaofei_hips,liyaofei_ankle,23,22,-liyaofei_face);
    liyaofei_line(liyaofei_ctx,[liyaofei_hips,liyaofei_knee,liyaofei_ankle],'#0a151d',liyaofei_sign<0?7:8);
    liyaofei_line(liyaofei_ctx,[liyaofei_knee,liyaofei_ankle],liyaofei_sign<0?'#566766':'#d8d9b9',2.6);
    liyaofei_line(liyaofei_ctx,[[liyaofei_ankle[0]-liyaofei_face*2,liyaofei_ankle[1]],
      [liyaofei_ankle[0]+liyaofei_face*7,liyaofei_ankle[1]]],liyaofei_color,4.5);
  }
  const liyaofei_rearHand=[liyaofei_x-17*liyaofei_face,liyaofei_y-53+6*liyaofei_running*Math.cos(liyaofei_person.liyaofei_stride)];
  const liyaofei_rearElbow=liyaofei_elbow(liyaofei_shoulders,liyaofei_rearHand,20,17,liyaofei_face);
  liyaofei_line(liyaofei_ctx,[liyaofei_shoulders,liyaofei_rearElbow,liyaofei_rearHand],'#7b9189',5.5);
  liyaofei_line(liyaofei_ctx,[liyaofei_hips,liyaofei_shoulders],'#0b141b',13);
  liyaofei_line(liyaofei_ctx,[[liyaofei_hips[0]+liyaofei_face*3,liyaofei_hips[1]-4],
    [liyaofei_shoulders[0]+liyaofei_face*4,liyaofei_shoulders[1]+2]],liyaofei_color,3.2);
  liyaofei_line(liyaofei_ctx,[liyaofei_shoulders,liyaofei_arm,liyaofei_grip],'#101a20',8);
  liyaofei_line(liyaofei_ctx,[liyaofei_arm,liyaofei_grip],'#f0dfba',3.2);
  liyaofei_oval(liyaofei_ctx,...liyaofei_arm,2.7,2.7,liyaofei_color);
  const liyaofei_hx=liyaofei_shoulders[0]+liyaofei_face,liyaofei_hy=liyaofei_y-83;
  liyaofei_shape(liyaofei_ctx,[[liyaofei_hx-7*liyaofei_face,liyaofei_hy-2],[liyaofei_hx-22*liyaofei_face,liyaofei_hy-8],
    [liyaofei_hx-16*liyaofei_face,liyaofei_hy+1]],liyaofei_color);
  liyaofei_oval(liyaofei_ctx,liyaofei_hx,liyaofei_hy,10.6,11.4,'#0b151b');
  liyaofei_line(liyaofei_ctx,[[liyaofei_hx-liyaofei_face*9,liyaofei_hy-3],[liyaofei_hx+liyaofei_face*8,liyaofei_hy-4]],liyaofei_color,3.4);
  liyaofei_oval(liyaofei_ctx,liyaofei_hx+liyaofei_face*6,liyaofei_hy-.6,1.9,1.2,'#fff6cf');
  if (liyaofei_person.liyaofei_swing>.085 && liyaofei_person.liyaofei_swing<.28) {
    const liyaofei_path=[];
    for (let liyaofei_i=5;liyaofei_i>=0;liyaofei_i--) {
      const liyaofei_echo=liyaofei_racket(liyaofei_person,Math.max(0,liyaofei_person.liyaofei_swing-.009*liyaofei_i));
      liyaofei_path.push([liyaofei_echo.liyaofei_x,liyaofei_echo.liyaofei_y]);
    }
    liyaofei_ctx.save();liyaofei_ctx.globalAlpha=.32;
    liyaofei_line(liyaofei_ctx,liyaofei_path,liyaofei_color,5.5);liyaofei_ctx.restore();
  }
  liyaofei_drawRacket(liyaofei_ctx,liyaofei_tip,liyaofei_color);
}

function liyaofei_drawNet(liyaofei_ctx,liyaofei_wiggle) {
  // A foreshortened net seen from slightly above the centre line.
  const liyaofei_backX=493,liyaofei_frontX=465;
  const liyaofei_backY=294,liyaofei_frontY=329;
  const liyaofei_end=(liyaofei_fraction,liyaofei_drop)=>[
    liyaofei_backX+(liyaofei_frontX-liyaofei_backX)*liyaofei_fraction+liyaofei_wiggle*Math.sin(Math.PI*liyaofei_fraction)*(1-liyaofei_drop/90),
    liyaofei_backY+(liyaofei_frontY-liyaofei_backY)*liyaofei_fraction+liyaofei_drop];
  for (let liyaofei_i=0;liyaofei_i<=12;liyaofei_i++) {
    liyaofei_line(liyaofei_ctx,[liyaofei_end(liyaofei_i/12,0),liyaofei_end(liyaofei_i/12,80)],'rgba(226,237,222,.70)',.8);
  }
  for (let liyaofei_i=0;liyaofei_i<=13;liyaofei_i++)
    liyaofei_line(liyaofei_ctx,[liyaofei_end(0,liyaofei_i*6),liyaofei_end(.5,liyaofei_i*6),liyaofei_end(1,liyaofei_i*6)],'rgba(232,244,231,.86)',.85);
  liyaofei_line(liyaofei_ctx,[liyaofei_end(0,0),liyaofei_end(.5,0),liyaofei_end(1,0)],'#fff4ce',3.1);
  for (const [liyaofei_x,liyaofei_topY,liyaofei_base] of [[liyaofei_backX,liyaofei_backY-3,406],[liyaofei_frontX,liyaofei_frontY-3,461]]) {
    liyaofei_line(liyaofei_ctx,[[liyaofei_x,liyaofei_base],[liyaofei_x,liyaofei_topY]],'#a68b60',3);
    liyaofei_line(liyaofei_ctx,[[liyaofei_x-5,liyaofei_base],[liyaofei_x+5,liyaofei_base]],'#d3b883',4);
  }
}

function liyaofei_drawBird(liyaofei_ctx,liyaofei_frame) {
  const liyaofei_bird=liyaofei_frame.liyaofei_shuttle,liyaofei_trail=liyaofei_frame.liyaofei_trail;
  const liyaofei_fire=liyaofei_bird.liyaofei_smash;
  liyaofei_ctx.save();
  for (let liyaofei_i=1;liyaofei_i<liyaofei_trail.length;liyaofei_i++) {
    const liyaofei_fraction=liyaofei_i/liyaofei_trail.length;
    liyaofei_ctx.globalAlpha=liyaofei_fraction**1.5*.73;
    liyaofei_line(liyaofei_ctx,[liyaofei_trail[liyaofei_i-1],liyaofei_trail[liyaofei_i]],liyaofei_fire?'#ffb43c':'#bdeae2',1+4*liyaofei_fraction);
  }
  liyaofei_ctx.globalAlpha=1;
  liyaofei_ctx.translate(liyaofei_bird.liyaofei_x,liyaofei_bird.liyaofei_y);
  const liyaofei_angle=liyaofei_frame.liyaofei_phase==='serve' ? -.72 : Math.atan2(liyaofei_bird.liyaofei_vy,liyaofei_bird.liyaofei_vx);
  liyaofei_ctx.rotate(liyaofei_angle);
  liyaofei_shape(liyaofei_ctx,[[-1,-2.3],[-11.5,-7],[-14.7,-4.2],[-14,0],[-15,4],[-12,6.5],[-1,2.3]],'#f0efd0');
  for (const liyaofei_end of [-5,0,5]) liyaofei_line(liyaofei_ctx,[[-12,liyaofei_end],[-2,0]],'#859b8c',.85);
  liyaofei_line(liyaofei_ctx,[[-4,-3],[-4,3]],'#766341',1.6);
  liyaofei_oval(liyaofei_ctx,0,0,4,3.6,liyaofei_fire?'#ffbc4c':'#fff5cd');
  liyaofei_ctx.restore();
}

function liyaofei_drawEffect(liyaofei_ctx,liyaofei_effect,liyaofei_age) {
  if (!liyaofei_effect || liyaofei_age<0 || liyaofei_age>.34) return;
  const {liyaofei_x,liyaofei_y,liyaofei_type}=liyaofei_effect;
  const liyaofei_strength=1-liyaofei_age/.34;
  liyaofei_ctx.save();
  liyaofei_ctx.globalAlpha=liyaofei_strength;
  if (liyaofei_type==='smash') {
    const liyaofei_face=liyaofei_effect.liyaofei_side===0?1:-1;
    for (let liyaofei_i=0;liyaofei_i<7;liyaofei_i++) {
      const liyaofei_a=liyaofei_i*.90+.2;
      const liyaofei_dx=Math.cos(liyaofei_a),liyaofei_dy=Math.sin(liyaofei_a);
      const liyaofei_span=13+liyaofei_age*110+(liyaofei_i%3)*7;
      liyaofei_line(liyaofei_ctx,[[liyaofei_x+3*liyaofei_dx,liyaofei_y+3*liyaofei_dy],
        [liyaofei_x+liyaofei_span*.55*liyaofei_dx+4,liyaofei_y+liyaofei_span*.55*liyaofei_dy],
        [liyaofei_x+liyaofei_span*liyaofei_dx,liyaofei_y+liyaofei_span*liyaofei_dy]],liyaofei_gold,2);
    }
    liyaofei_shape(liyaofei_ctx,[[liyaofei_x,liyaofei_y],[liyaofei_x-26*liyaofei_face,liyaofei_y-12],
      [liyaofei_x-17*liyaofei_face,liyaofei_y-13],[liyaofei_x-42*liyaofei_face,liyaofei_y-33],
      [liyaofei_x-9*liyaofei_face,liyaofei_y-15],[liyaofei_x-16*liyaofei_face,liyaofei_y-14]],'#fff1ae');
  } else {
    liyaofei_ctx.strokeStyle=liyaofei_type==='net'?'#f99a70':'#fff2c3';liyaofei_ctx.lineWidth=1.6;
    liyaofei_ctx.beginPath();
    liyaofei_ctx.ellipse(liyaofei_x,liyaofei_y,5+liyaofei_age*55,(5+liyaofei_age*55)*(liyaofei_type==='landing'?.28:1),0,0,liyaofei_tau);
    liyaofei_ctx.stroke();
  }
  liyaofei_ctx.restore();
}

function liyaofei_board(liyaofei_ctx,liyaofei_frame) {
  liyaofei_shape(liyaofei_ctx,[[333,19],[627,19],[638,29],[628,93],[332,93],[322,29]],'#101b21');
  liyaofei_line(liyaofei_ctx,[[331,24],[480,24]],'#cfa762',2);
  liyaofei_line(liyaofei_ctx,[[480,24],[628,24]],'#679f91',2);
  liyaofei_label(liyaofei_ctx,'P1',371,51,16,liyaofei_gold);
  liyaofei_label(liyaofei_ctx,liyaofei_frame.liyaofei_twoPlayer?'P2':'CPU',589,51,16,liyaofei_mint);
  liyaofei_label(liyaofei_ctx,String(liyaofei_frame.liyaofei_points[0]),435,51,34,'#ffdf9d');
  liyaofei_label(liyaofei_ctx,String(liyaofei_frame.liyaofei_points[1]),525,51,34,'#b7ebd9');
  liyaofei_oval(liyaofei_ctx,480,49,2,2,'#9a9b85');liyaofei_oval(liyaofei_ctx,480,56,2,2,'#9a9b85');
  const liyaofei_caption=liyaofei_frame.liyaofei_rally>1 ? liyaofei_frame.liyaofei_rally+' 拍回合' : '抢 7 分';
  liyaofei_label(liyaofei_ctx,liyaofei_caption,480,78,13,'#c6cbb5');
  if (liyaofei_frame.liyaofei_phase==='point' || liyaofei_frame.done)
    liyaofei_label(liyaofei_ctx,liyaofei_frame.cue,480,132,22,'#fff1c2');
  if (liyaofei_frame.liyaofei_phase==='serve')
    liyaofei_label(liyaofei_ctx,liyaofei_frame.cue,480,513,15,'#ffe5aa');
}

export function liyaofei_paintBadminton(liyaofei_ctx,liyaofei_frame,liyaofei_elapsedSeconds) {
  if (!liyaofei_ctx || !liyaofei_frame?.liyaofei_players || !liyaofei_frame.liyaofei_shuttle) return;
  const liyaofei_effect=liyaofei_frame.liyaofei_effect;
  const liyaofei_time=Number.isFinite(liyaofei_elapsedSeconds) ? liyaofei_elapsedSeconds : liyaofei_frame.liyaofei_elapsed;
  const liyaofei_age=liyaofei_effect ? liyaofei_frame.liyaofei_elapsed-liyaofei_effect.liyaofei_at : Infinity;
  liyaofei_ctx.save();
  try {
    liyaofei_ctx.lineCap='round'; liyaofei_ctx.lineJoin='round';
    if (liyaofei_effect?.liyaofei_type==='smash' && liyaofei_age<.20) {
      const liyaofei_shake=2.4*(1-liyaofei_age/.20);
      liyaofei_ctx.translate(Math.sin(liyaofei_time*121)*liyaofei_shake,Math.cos(liyaofei_time*97)*liyaofei_shake*.55);
    }
    liyaofei_backdrop(liyaofei_ctx);
    liyaofei_drawNet(liyaofei_ctx,liyaofei_effect?.liyaofei_type==='net' && liyaofei_age<.38 ?
      4*Math.sin(liyaofei_age*60)*(1-liyaofei_age/.38) : 0);
    for (const [liyaofei_side,liyaofei_person] of liyaofei_frame.liyaofei_players.entries())
      liyaofei_athlete(liyaofei_ctx,liyaofei_person,liyaofei_side);
    liyaofei_drawBird(liyaofei_ctx,liyaofei_frame);
    liyaofei_drawEffect(liyaofei_ctx,liyaofei_effect,liyaofei_age);
    liyaofei_board(liyaofei_ctx,liyaofei_frame);
  } finally {
    liyaofei_ctx.restore();
  }
}
