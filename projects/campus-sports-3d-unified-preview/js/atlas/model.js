// 李垚飞 · 24001010723 · 2026-12-01 整理
import * as T from '../../assets/vendor/three/three.module.min.js';

const LYF_SITES = {
  track: [-3.35, -1.10], 'basketball-court': [3.72, 2.39],
  'badminton-hall': [3.32, -2.38], 'fitness-center': [-3.8, 3.15],
};
const LYF_W=15.2, LYF_D=11.2;

export function lyf_buildSite(world,renderer){
  let rseed=11648;
  function rnd(){rseed=(Math.imul(1664525,rseed)+1013904223)>>>0;return rseed/4294967296;}
  const grit=document.createElement("canvas");
  grit.width=128; grit.height=128;
  const g2=grit.getContext("2d"), pix=g2.createImageData(128,128);
  for(let i=0;i<pix.data.length;i+=4){
    const v=233+Math.floor(rnd()*23);pix.data.set([v,v,v,255],i);
  }
  g2.putImageData(pix,0,0);
  const noise=new T.CanvasTexture(grit);noise.colorSpace=T.SRGBColorSpace;
  noise.wrapS=noise.wrapT=T.RepeatWrapping;noise.repeat.set(3,3);noise.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
  const mat=(color, map=null, props={})=>new T.MeshStandardMaterial({color,map,roughness:.88,...props});
  const lineMat=(color)=>new T.MeshBasicMaterial({color,side:T.DoubleSide,toneMapped:false});
  const stone=mat(0x343c46,noise), edge=mat(0x1f272e), land=mat(0x415d4f,noise);
  const pavement=mat(0x777e80,noise), dark=mat(0x202b34), sand=mat(0x916745);
  const concrete=mat(0x8f989b,noise), chalk=lineMat(0xe6e2cd), white=lineMat(0xd7e7dd);
  const court=mat(0x397463,noise), key=mat(0x7d9b7e,noise), roof=mat(0x6b8595,noise,{roughness:.56,metalness:.15});
  const teal=mat(0x2c4951), glass=mat(0x253f4d,null,{roughness:.38,metalness:.12,emissive:0x536c7a,emissiveIntensity:.23});
  const track=mat(0xad5243,noise), turf=mat(0x426b4b,noise), curb=mat(0x969b91);
  const deck=mat(0x222a33,noise), frameMetal=mat(0x818f99), solar=mat(0x2d485d,null,{roughness:.5,metalness:.16});
  const trunk=mat(0x614b36), leaves=[0x385447,0x536446,0x2d463f].map(c=>mat(c));
  const markerMat=lineMat(0xaecede), hoopMat=lineMat(0xb96948), jointMat=lineMat(0x596469);
  const lamp=new T.MeshBasicMaterial({color:0xf0e0b9,toneMapped:false});
  const hallGlass=mat(0x486271,null,{roughness:.54,emissive:0x8da39b,emissiveIntensity:.20});
  const soffit=mat(0x344550,noise,{roughness:.68,metalness:.22});
  const charcoal=mat(0x2d3742,noise), steel=mat(0x7a878d,null,{roughness:.52,metalness:.36});
  const weathered=mat(0x747b80,noise,{roughness:.72});
  const turfAlt=mat(0x547454,noise);
  const tinted=mat(0x627b8a,null,{roughness:.36,metalness:.26,emissive:0x607e85,emissiveIntensity:.20});
  const net=lineMat(0xb1b5b0), amber=lineMat(0xb08b63);
  const hitMat=new T.MeshBasicMaterial({visible:false});
  const soft=new T.ShadowMaterial({opacity:.26});
  const shadow=new T.Mesh(new T.PlaneGeometry(72,72),soft);
  shadow.rotation.x=-Math.PI/2;shadow.position.y=-.65;shadow.receiveShadow=true;world.add(shadow);
  const boxGeo=new T.BoxGeometry(1,1,1), slabGeo=new T.PlaneGeometry(1,1);
  const stemGeo=new T.CylinderGeometry(.036,.055,.48,5), crownGeo=new T.IcosahedronGeometry(1,1);

  function mesh(geo,m,x,y,z,cast=false,parent=world){
    const ob=new T.Mesh(geo,m);ob.position.set(x,y,z);ob.castShadow=cast;ob.receiveShadow=!(m.isMeshBasicMaterial);parent.add(ob);return ob;
  }
  function box(x,y,z,w,h,d,m,cast=false,p=world){
    const ob=mesh(boxGeo,m,x,y,z,cast,p); ob.scale.set(w,h,d); return ob;
  }
  function slab(x,y,z,w,d,m,p=world){
    const ob=mesh(slabGeo,m,x,y,z,false,p);ob.rotation.x=-Math.PI/2;ob.scale.set(w,d,1);return ob;
  }
  function beam(a,b,width,m,p=world){
    const A=new T.Vector3(...a),B=new T.Vector3(...b),D=B.clone().sub(A),M=A.clone().add(B).multiplyScalar(.5);
    const ob=box(...M.toArray(),width,D.length(),width,m,true,p);
    ob.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),D.normalize());return ob;
  }
  function strip(pts,width,m,y,p=world,closed=false){
    const verts=[],uvs=[],idx=[];
    for(let i=0;i<pts.length;i++){
      const prev=pts[(i+pts.length-1)%pts.length],next=pts[(i+1)%pts.length];
      const lo=(i===0&&!closed)?pts[0]:prev,hi=(i===pts.length-1&&!closed)?pts[i]:next;
      const dx=hi[0]-lo[0],dz=hi[1]-lo[1],len=Math.hypot(dx,dz)||1;
      for(const side of [-1,1]){verts.push(pts[i][0]-dz/len*width/2*side,y,pts[i][1]+dx/len*width/2*side);uvs.push(i/(pts.length-1||1),(side+1)/2);}
      if(i>0){const j=i*2;idx.push(j-2,j,j-1,j-1,j,j+1);}
    }
    if(closed){const j=(pts.length-1)*2;idx.push(j,0,j+1,j+1,0,1);}
    const geo=new T.BufferGeometry();
    geo.setAttribute("position",new T.Float32BufferAttribute(verts,3));geo.setAttribute("uv",new T.Float32BufferAttribute(uvs,2));geo.setIndex(idx);
    geo.computeVertexNormals();
    return mesh(geo,m,0,0,0,false,p);
  }
  const path=(a,b,w,m,y,p)=>strip([a,b],w,m,y,p);
  function outline(x,z,w,d,m,y,p,width=.024){return strip([[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]],width,m,y,p,true);}
  function arc(x,z,r,a,b,n=33){return Array.from({length:n},(_,i)=>{const f=a+(b-a)*i/(n-1);return [x+Math.cos(f)*r,z+Math.sin(f)*r]});}
  function stadium(len,r){
    return [...arc(len*.5,0,r,-Math.PI/2,Math.PI/2,29), ...arc(-len*.5,0,r,Math.PI/2,Math.PI*1.5,29)];
  }
  function trackFill(points,y,p){
    const shape=new T.Shape(points.map(([x,z])=>new T.Vector2(x,-z)));
    const ob=mesh(new T.ShapeGeometry(shape),track,0,y,0,false,p);ob.rotation.x=-Math.PI/2;return ob;
  }
  function tree(x,z,s=1){
    mesh(stemGeo,trunk,x,.23*s,z,true).scale.setScalar(s);
    const pos=[[0,.64,0, .31],[-.13,.48,.06,.24],[.14,.52,-.08,.21]];
    for(let i=0;i<pos.length;i++){
      const [dx,y,dz,r]=pos[i];const crown=mesh(crownGeo,leaves[(i+Math.floor(rnd()*3))%3],x+dx*s,y*s,z+dz*s,true);
      crown.scale.set(r*s,r*s*(.86+i*.13),r*s);
    }
  }
  function bench(x,z,rot=0){
    const obj=new T.Group();obj.position.set(x,0,z);obj.rotation.y=rot;world.add(obj);
    box(0,.12,0,.70,.07,.24,sand,true,obj);
    for(const i of [-1,1]) box(i*.25,.060,.01,.047,.12,.18,dark,true,obj);
  }

  // Recessed charcoal foundation, inset terrace and a thin exposed curb.
  box(0,-.519,0,LYF_W-.41,.24,LYF_D-.41,edge,true);
  box(0,-.374,0,LYF_W-.24,.077,LYF_D-.24,charcoal,true);
  // End-cut fascia, with a real side face that overlaps the backdrop and casts a contact shadow.
  for(const side of [-1,1]) {
    box(0,-.451,side*(LYF_D*.5-.193),LYF_W-.57,.043,.022,soffit);
    box(side*(LYF_W*.5-.193),-.451,0,.022,.043,LYF_D-.57,soffit);
  }
  for(const x of [-5.7,-3.8,-1.9,0,1.9,3.8,5.7]){
    box(x,-.538,LYF_D*.5-.193,.024,.134,.024,charcoal);
    box(x,-.538,-LYF_D*.5+.193,.024,.134,.024,charcoal);
  }
  box(0,-.285,0,LYF_W+.28,.20,LYF_D+.28,deck,true);
  box(0,-.158,0,LYF_W+.13,.056,LYF_D+.13,frameMetal,true);
  box(0,-.069,0,LYF_W,.124,LYF_D,stone,true);
  box(0,.014,0,LYF_W-.24,.042,LYF_D-.24,land);
  box(0,.084,LYF_D*.5-.104,LYF_W-.12,.095,.084,curb);
  box(0,.084,-LYF_D*.5+.104,LYF_W-.12,.095,.084,curb);
  for(const sign of [-1,1])box(sign*(LYF_W*.5-.103),.084,0,.083,.095,LYF_D-.28,curb);
  box(.42,-.017,5.55,1.30,.13,.28,pavement,true);
  box(.42,-.125,5.70,1.42,.09,.30,pavement,true);
  // Paths tie the facilities into a single physical site with distinct entrances.
  box(.42,.039,0,1.05,.032,LYF_D-.18,pavement);
  box(0,.039,.16,LYF_W-.19,.032,.87,pavement);
  box(-3.44,.041,2.30,6.80,.034,.60,pavement);
  box(2.73,.041,4.65,8.10,.034,.46,pavement);
  box(5.99,.043,-3.34,1.22,.036,3.78,pavement);
  for(let z=-5.13;z<=5.35;z+=.52) path([-.10,z],[.94,z],.012,jointMat,.058);
  for(let x=-6.88;x<7.11;x+=.51) path([x,-.24],[x,.59],.011,jointMat,.058);
  for(const [x,z] of [[-6.95,-4.38],[-5.97,-4.57],[-4.93,-4.52],[-3.95,-4.68],[-2.90,-4.60],[-1.8,-4.58],[-.66,-4.51],[.95,-4.90],[2.18,-4.86],[3.24,-4.96],[4.51,-4.84],[5.67,-4.91],[6.71,-4.76],[7.08,-3.22],[7.07,-1.9],[7.08,-.58],[6.93,3.98],[6.68,4.89],[5.68,4.95],[1.66,4.96],[.92,4.96],[-1.2,4.95],[-2.28,4.94],[-5.39,4.97],[-6.45,4.52],[-6.85,3.5],[-6.9,1.80],[-6.97,-2.79]])tree(x,z,.70+rnd()*.32);
  for(const z of [.70, .92, 1.14, 1.36, 1.58])path([-.02,z],[.86,z],.031,chalk,.060);
  for(const x of [-5.6,-2.7,2.9,4.55])bench(x,x<0?1.89:4.69);

  const groups={}, hits=[], badges={};
  function zone(id,w,d,ty){
    const [x,z]=LYF_SITES[id];
    const g=new T.Group();g.position.set(x,.058,z);world.add(g);groups[id]=g;
    const height = ty > .5 ? ty : .12;
    const hit=box(0,height/2-.017,0,w,height,d,hitMat,false,g);
    hit.userData.site=id;hit.visible=false;hits.push(hit);
    const corners=[[w*.5,d*.5],[-w*.5,d*.5],[w*.5,-d*.5],[-w*.5,-d*.5]];
    const frame=new T.Group();g.add(frame);
    for(const [x,z] of corners){
      const sx=Math.sign(x),sz=Math.sign(z);
      path([x-sx*.52,z],[x,z],.065,markerMat,.053,frame);
      path([x,z-sz*.47],[x,z],.065,markerMat,.053,frame);
    }
    frame.visible=false;badges[id]={frame,anchor:new T.Vector3(x,ty,z)};
    return g;
  }

  const ground=zone("track",6.82,4.55,.087);
  box(0,-.013,0,6.75,.065,4.48,concrete,true,ground);
  trackFill(stadium(2.44,2.01),.028,ground);
  const infield=new T.Shape(stadium(2.44,1.02).map(([x,z])=>new T.Vector2(x,-z)));
  const lawn=mesh(new T.ShapeGeometry(infield),turf,0,.031,0,false,ground);lawn.rotation.x=-Math.PI/2;
  for(let lane=0;lane<=5;lane++)strip(stadium(2.44,1.036+lane*.184),.017,chalk,.034,ground,true);
  for(let lane=0;lane<5;lane++)path([-.54+lane*.035,.98+lane*.18],[-.54+lane*.035,1.25+lane*.18],.016,chalk,.036,ground);
  for(let i=0;i<7;i++)if(i%2===0)slab(-1.65+i*.55,.033,0,.55,1.52,turfAlt,ground);
  outline(0,0,3.6,1.57,chalk,.037,ground,.018);
  path([0,-.78],[0,.78],.018,chalk,.036,ground);
  strip(arc(0,0,.33,0,Math.PI*2),.018,chalk,.036,ground,true);
  for(const s of [-1,1])outline(s*1.56,0,.48,.73,chalk,.036,ground,.018);
  for(let k=0;k<4;k++){
    box(-.58,.067+k*.054,-2.20-k*.151,3.12,.11+k*.108,.15,concrete,true,ground);
    for(const x of [-1.62,-.59,.46])box(x,.126+k*.108,-2.20-k*.151,.83,.035,.101,k%2?teal:dark,false,ground);
  }
  for(let j=0;j<6;j++){
    const x=.76+j*.105;
    path([x,-1.76],[x,-1.49],.013,chalk,.036,ground);
  }
  // Bleacher aisle, aluminium handrails and the standing rail behind the last tier.
  for(const x of [-2.03,.99]){
    for(let k=0;k<4;k++)box(x,.052+k*.055,-2.18-k*.15,.23,.09+k*.108,.16,weathered,false,ground);
    beam([x,.183,-2.18],[x,.53,-2.68],.022,steel,ground);
  }
  box(-.57,.515,-2.695,3.20,.025,.026,steel,true,ground);
  for(const x of [-2.11,-1.12,-.07,.95])box(x,.38,-2.695,.024,.27,.028,steel,true,ground);
  // Running track entrance, handrails and lanes remain visible from the open angle.
  for(const x of [-2.21,1.02]){
    box(x,.121,-2.43,.032,.28,.031,frameMetal,true,ground);
    box(x,.247,-2.46,.033,.033,.52,frameMetal,true,ground);
  }

  const basket=zone("basketball-court",5.25,3.41,.086);
  box(0,-.012,0,5.2,.066,3.36,pavement,true,basket);
  slab(0,.024,0,4.84,3.02,court,basket);
  outline(0,0,4.48,2.7,white,.030,basket);path([0,-1.35],[0,1.35],.022,white,.031,basket);
  strip(arc(0,0,.42,0,2*Math.PI),.022,white,.031,basket,true);
  for(const s of [-1,1]){
    slab(s*1.79,.029,0,.90,.77,key,basket);outline(s*1.79,0,.91,.76,white,.033,basket);
    strip(arc(s*2.17,0,1.10,s>0?Math.PI/2:-Math.PI/2,s>0?1.5*Math.PI:Math.PI/2),.024,white,.033,basket);
    box(s*2.33,.32,0,.065,.63,.065,dark,true,basket);
    beam([s*2.33,.60,0],[s*2.04,.60,0],.041,dark,basket);
    box(s*2.035,.60,0,.026,.275,.54,tinted,true,basket);
    for(const z of [-.276,.276])box(s*2.034,.60,z,.033,.287,.016,concrete,false,basket);
    for(const y of [.463,.737])box(s*2.033,y,0,.034,.013,.55,concrete,false,basket);
    for(const z of [-.116,.116])box(s*2.017,.579,z,.008,.123,.011,white,false,basket);
    box(s*2.017,.637,0,.008,.011,.23,white,false,basket);
    const hoop=mesh(new T.TorusGeometry(.104,.011,6,18),hoopMat,s*1.916,.54,0,false,basket);hoop.rotation.x=-Math.PI/2;
    const netRings=[.099,.064];
    for(let i=0;i<6;i++){
      const angle=i*Math.PI/3, next=angle+Math.PI/6;
      const a=[s*1.916+Math.cos(angle)*netRings[0],.538,Math.sin(angle)*netRings[0]],b=[s*1.916+Math.cos(next)*netRings[1],.425,Math.sin(next)*netRings[1]];
      beam(a,b,.006,net,basket).castShadow=false;
    }
  }

  // Court fence and light masts sit outside the playing lines.
  for(let x=-2.45;x<=2.46;x+=.49)box(x,.225,-1.62,.035,.39,.035,teal,true,basket);
  box(0,.370,-1.62,4.93,.035,.028,teal,true,basket);
  box(0,.214,-1.62,4.93,.020,.023,teal,true,basket);
  for(let x=-2.36;x<2.43;x+=.118)box(x,.208,-1.621,.008,.302,.010,steel,false,basket);
  for(let j=0;j<6;j++)box(0,.076+j*.048,-1.619,4.9,.008,.009,steel,false,basket);
  for(const [x,z] of [[-2.49,-1.46],[2.49,-1.46],[-2.49,1.46],[2.49,1.46]]){
    box(x,.500,z,.050,.95,.050,dark,true,basket);
    box(x+(x<0?.11:-.11),.960,z,.25,.081,.106,teal,true,basket);
    box(x+(x<0?.12:-.12),.917,z,.208,.013,.083,lamp,false,basket);
  }

  const hall=zone("badminton-hall",4.85,3.18,1.52);
  box(0,.041,0,4.76,.12,3.08,concrete,true,hall);
  box(0,.52,0,4.36,.94,2.71,concrete,true,hall);
  box(0,.60,1.361,4.06,.64,.029,hallGlass,true,hall);
  box(.05,.48,1.404,1.08,.60,.032,glass,true,hall);
  box(.05,.091,1.60,1.43,.10,.37,curb,true,hall);
  box(.05,.041,1.77,1.57,.055,.24,curb,true,hall);
  for(let i=-7;i<=7;i++)box(i*.30,.56,1.384,.038,.72,.058,teal,true,hall);
  box(0,.22,1.41,4.31,.115,.092,dark,true,hall);
  for(const side of [-1,1]){
    for(let k=0;k<7;k++)box(side*2.187,.52,-1.02+k*.327,.027,.56,.24,k%3===0?tinted:soffit,true,hall);
    for(let k=0;k<11;k++)box(-1.99+k*.40,.65,side*-1.367,.287,.37,.021,k%3===0?tinted:hallGlass,true,hall);
  }
  box(.05,.46,1.428,.027,.54,.028,steel,true,hall);
  for(const x of [-.16,.26])box(x,.46,1.438,.016,.096,.023,frameMetal,false,hall);
  box(.05,.806,1.605,1.54,.045,.42,soffit,true,hall);
  for(const x of [-.58,.68])box(x,.421,1.74,.037,.72,.037,steel,true,hall);
  box(0,.925,1.43,4.60,.075,.19,roof,true,hall);
  box(0,.882,1.48,4.50,.025,.02,lamp,false,hall);
  const barrel=new T.Shape();
  barrel.moveTo(-1.47,.94);barrel.quadraticCurveTo(0,1.97,1.47,.94);barrel.lineTo(1.47,.88);barrel.quadraticCurveTo(0,1.84,-1.47,.88);barrel.closePath();
  const shell=new T.ExtrudeGeometry(barrel,{depth:4.62,bevelEnabled:false,curveSegments:18});
  shell.rotateY(Math.PI/2);shell.translate(-2.31,0,0);
  mesh(shell,roof,0,0,0,true,hall);
  for(let x=-2.19;x<2.25;x+=.34){
    const p=Array.from({length:20},(_,i)=>{const t=i/19;return new T.Vector3(x,.948+2*t*(1-t)*1.03,(t-.5)*2.94);});
    const rib=new T.Line(new T.BufferGeometry().setFromPoints(p),new T.LineBasicMaterial({color:0x3f525b}));
    hall.add(rib);
  }

  // Ridge glazing, seam ribs and a lower service annex.
  for(let x=-1.90;x<2.06;x+=.38)box(x,1.467,0,.322,.034,.18,tinted,false,hall);
  for(const x of [-2.22,2.22]){
    box(x,.707,-1.48,.055,.45,.035,steel,true,hall);
    box(x,.103,-1.48,.12,.10,.10,charcoal,true,hall);
  }
  box(1.85,.259,-1.52,.67,.43,.28,soffit,true,hall);
  for(let i=0;i<5;i++)box(1.85,.153+i*.053,-1.67,.54,.022,.022,steel,false,hall);

  const gym=zone("fitness-center",4.23,2.83,1.19);
  box(0,.043,0,4.15,.14,2.75,concrete,true,gym);
  box(0,.52,0,3.81,.86,2.30,teal,true,gym);
  box(0,.52,1.16,3.66,.66,.055,glass,true,gym);
  for(let i=-5;i<=5;i++)box(i*.316,.53,1.20,.048,.73,.045,concrete,true,gym);
  for(const side of [-1,1])for(let k=0;k<6;k++)box(side*1.915,.57,-.96+k*.37,.026,.54,.27,k%2?tinted:glass,true,gym);
  for(let x=-1.54;x<1.66;x+=.31)box(x,.58,-1.17,.25,.54,.043,glass,true,gym);
  box(.90,.519,1.207,.68,.55,.062,tinted,true,gym);
  box(.90,.518,1.244,.029,.55,.039,steel,true,gym);
  for(const x of [.82,.98])box(x,.507,1.269,.023,.094,.026,frameMetal,false,gym);
  box(0,.99,0,4.12,.17,2.64,roof,true,gym);
  for(const side of [-1,1]){
    box(0,1.103,side*1.279,4.08,.044,.06,steel,true,gym);
    box(side*2.012,1.103,0,.06,.044,2.60,steel,true,gym);
  }
  box(1.10,1.135,-.55,.69,.105,.47,weathered,true,gym);
  for(let i=0;i<6;i++)box(.86+i*.093,1.192,-.55,.025,.024,.34,soffit,false,gym);
  for(const x of [.60,1.22])box(x,.774,1.355,.043,.05,.317,soffit,true,gym);
  box(-.48,1.09,-.20,2.14,.056,.86,dark,true,gym);
  for(let j=0;j<5;j++)box(-1.33+j*.416,1.129,-.20,.34,.026,.71,solar,true,gym);
  box(.90,.056,1.36,1.08,.067,.26,pavement,true,gym);
  for(const x of [-1.44,-1.01,-.60,-.18,.24]){
    path([x-.14,-.17],[x+.14,-.17],.018,jointMat,1.143,gym);
  }
  for (const x of [-1.88,1.88])box(x,.948,1.16,.043,.041,.14,lamp,false,gym);
  box(.90,.108,1.45,.97,.03,.18,curb,false,gym);
  box(.58,.091,5.19,.024,.027,.55,chalk,false);
  box(.26,.091,5.19,.024,.027,.55,chalk,false);

  // Shared quads, cubes and trees are instanced by material and shadow flags.
  world.updateMatrixWorld(true);
  const instanceGeometry=new Set([boxGeo,slabGeo,stemGeo,crownGeo]);
  const buckets=new Map();
  world.traverse(obj=>{
    if(!obj.isMesh||!obj.visible||!instanceGeometry.has(obj.geometry))return;
    const k=[obj.geometry.id,obj.material.id,obj.castShadow,obj.receiveShadow].join('/');
    if(!buckets.has(k))buckets.set(k,[]);
    buckets.get(k).push(obj);
  });
  for(const list of buckets.values()){
    if(list.length<3)continue;
    const [ref]=list, set=new T.InstancedMesh(ref.geometry,ref.material,list.length);
    set.castShadow=ref.castShadow; set.receiveShadow=ref.receiveShadow;
    list.forEach((obj,i)=>{set.setMatrixAt(i,obj.matrixWorld);obj.removeFromParent();});
    set.instanceMatrix.needsUpdate=true; set.computeBoundingSphere(); world.add(set);
  }
  world.updateMatrixWorld(true);

  function dispose(){
    const meshes=new Set(), materials=new Set();
    world.traverse(obj=>{
      if(obj.geometry)meshes.add(obj.geometry);
      if(obj.material)materials.add(obj.material);
      if(obj.isInstancedMesh)obj.dispose();
    });
    for(const geo of meshes)geo.dispose();
    for(const mat of materials)mat.dispose();
    noise.dispose();
  }
  return {hits,badges,dispose};
}
