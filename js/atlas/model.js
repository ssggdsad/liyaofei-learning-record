// 李垚飞 · 24001010723 · 2026-12-05 修改
import * as liyaofei_T from'../../assets/vendor/three/three.module.min.js';

const liyaofei_SITES = {
  track: [-3.35, -1.10], 'basketball-court': [3.72, 2.39],
  'badminton-hall': [3.32, -2.38], 'fitness-center': [-3.8, 3.15],
};
const liyaofei_W=15.2, liyaofei_D=11.2;

// Chamfered unit cube used for the large architectural masses of the offline fallback.
function liyaofei_chamferGeometry(liyaofei_amount){
  const liyaofei_shape=new liyaofei_T.Shape();
  const liyaofei_h=.5,liyaofei_c=liyaofei_amount;
  liyaofei_shape.moveTo(-liyaofei_h+liyaofei_c,-liyaofei_h);
  liyaofei_shape.lineTo(liyaofei_h-liyaofei_c,-liyaofei_h);liyaofei_shape.lineTo(liyaofei_h,-liyaofei_h+liyaofei_c);
  liyaofei_shape.lineTo(liyaofei_h,liyaofei_h-liyaofei_c);liyaofei_shape.lineTo(liyaofei_h-liyaofei_c,liyaofei_h);
  liyaofei_shape.lineTo(-liyaofei_h+liyaofei_c,liyaofei_h);liyaofei_shape.lineTo(-liyaofei_h,liyaofei_h-liyaofei_c);
  liyaofei_shape.lineTo(-liyaofei_h,-liyaofei_h+liyaofei_c);liyaofei_shape.closePath();
  const liyaofei_geo=new liyaofei_T.ExtrudeGeometry(liyaofei_shape,{depth:1-2*liyaofei_c,bevelEnabled:true,bevelThickness:liyaofei_c,bevelSize:liyaofei_c,bevelSegments:1,curveSegments:1});
  liyaofei_geo.translate(0,0,-.5+liyaofei_c);
  liyaofei_geo.computeVertexNormals();
  return liyaofei_geo;
}

// Ground-hugging breathing ring that replaces the old right-angle wireframe marker.
export function liyaofei_glowRing(liyaofei_bounds){
  const liyaofei_size=liyaofei_bounds.getSize(new liyaofei_T.Vector3());
  const liyaofei_mid=liyaofei_bounds.getCenter(new liyaofei_T.Vector3());
  const liyaofei_w=liyaofei_size.x/2+.16,liyaofei_d=liyaofei_size.z/2+.16,liyaofei_r=Math.min(.42,liyaofei_w,liyaofei_d);
  const liyaofei_path=(liyaofei_w2,liyaofei_d2,liyaofei_r2)=>{
    const liyaofei_p=new liyaofei_T.Path();
    liyaofei_p.moveTo(-liyaofei_w2+liyaofei_r2,-liyaofei_d2);
    liyaofei_p.lineTo(liyaofei_w2-liyaofei_r2,-liyaofei_d2);liyaofei_p.quadraticCurveTo(liyaofei_w2,-liyaofei_d2,liyaofei_w2,-liyaofei_d2+liyaofei_r2);
    liyaofei_p.lineTo(liyaofei_w2,liyaofei_d2-liyaofei_r2);liyaofei_p.quadraticCurveTo(liyaofei_w2,liyaofei_d2,liyaofei_w2-liyaofei_r2,liyaofei_d2);
    liyaofei_p.lineTo(-liyaofei_w2+liyaofei_r2,liyaofei_d2);liyaofei_p.quadraticCurveTo(-liyaofei_w2,liyaofei_d2,-liyaofei_w2,liyaofei_d2-liyaofei_r2);
    liyaofei_p.lineTo(-liyaofei_w2,-liyaofei_d2+liyaofei_r2);liyaofei_p.quadraticCurveTo(-liyaofei_w2,-liyaofei_d2,-liyaofei_w2+liyaofei_r2,-liyaofei_d2);
    return liyaofei_p;
  };
  const liyaofei_shape=new liyaofei_T.Shape(liyaofei_path(liyaofei_w,liyaofei_d,liyaofei_r).getPoints(8));
  liyaofei_shape.holes.push(liyaofei_path(liyaofei_w-.09,liyaofei_d-.09,Math.max(.05,liyaofei_r-.09)));
  const liyaofei_ring=new liyaofei_T.Mesh(new liyaofei_T.ShapeGeometry(liyaofei_shape,8),
    new liyaofei_T.MeshBasicMaterial({color:0xe4c485,transparent:true,opacity:.82,blending:liyaofei_T.AdditiveBlending,depthWrite:false,toneMapped:false,side:liyaofei_T.DoubleSide}));
  liyaofei_ring.rotation.x=-Math.PI/2;liyaofei_ring.position.set(liyaofei_mid.x,liyaofei_bounds.min.y+.09,liyaofei_mid.z);
  const liyaofei_aura=new liyaofei_T.Mesh(new liyaofei_T.BoxGeometry(liyaofei_size.x+.10,liyaofei_size.y+.05,liyaofei_size.z+.10),
    new liyaofei_T.MeshBasicMaterial({color:0xf0d29c,transparent:true,opacity:.045,blending:liyaofei_T.AdditiveBlending,depthWrite:false,toneMapped:false}));
  liyaofei_aura.position.set(liyaofei_mid.x,liyaofei_bounds.min.y+liyaofei_size.y/2+.03,liyaofei_mid.z);
  const liyaofei_group=new liyaofei_T.Group();liyaofei_group.add(liyaofei_ring,liyaofei_aura);
  liyaofei_group.userData.liyaofei_ring=liyaofei_ring;
  return liyaofei_group;
}

export function liyaofei_buildSite(liyaofei_world,liyaofei_renderer){
  let liyaofei_rseed=11648;
  function liyaofei_rnd(){liyaofei_rseed=(Math.imul(1664525,liyaofei_rseed)+1013904223)>>>0;return liyaofei_rseed/4294967296;}
  const liyaofei_grit=document.createElement("canvas");
  liyaofei_grit.width=128;liyaofei_grit.height=128;
  const liyaofei_g2=liyaofei_grit.getContext("2d"),liyaofei_pix=liyaofei_g2.createImageData(128,128);
  for(let liyaofei_i=0;liyaofei_i<liyaofei_pix.data.length;liyaofei_i+=4){
    const liyaofei_v=233+Math.floor(liyaofei_rnd()*23);liyaofei_pix.data.set([liyaofei_v,liyaofei_v,liyaofei_v,255],liyaofei_i);
  }
  liyaofei_g2.putImageData(liyaofei_pix,0,0);
  const liyaofei_noise=new liyaofei_T.CanvasTexture(liyaofei_grit);liyaofei_noise.colorSpace=liyaofei_T.SRGBColorSpace;
  liyaofei_noise.wrapS=liyaofei_noise.wrapT=liyaofei_T.RepeatWrapping;liyaofei_noise.repeat.set(3,3);liyaofei_noise.anisotropy=Math.min(4,liyaofei_renderer.capabilities.getMaxAnisotropy());
  const liyaofei_mat=(liyaofei_color,liyaofei_map=null,liyaofei_props={})=>new liyaofei_T.MeshStandardMaterial({color:liyaofei_color,map:liyaofei_map,roughness:.88,...liyaofei_props});
  const liyaofei_lineMat=(liyaofei_color)=>new liyaofei_T.MeshBasicMaterial({color:liyaofei_color,side:liyaofei_T.DoubleSide,toneMapped:false});
  const liyaofei_stone=liyaofei_mat(0x343c46,liyaofei_noise),liyaofei_edge=liyaofei_mat(0x1f272e),liyaofei_land=liyaofei_mat(0x415d4f,liyaofei_noise);
  const liyaofei_pavement=liyaofei_mat(0x777e80,liyaofei_noise),liyaofei_dark=liyaofei_mat(0x202b34),liyaofei_sand=liyaofei_mat(0x916745);
  const liyaofei_concrete=liyaofei_mat(0x8f989b,liyaofei_noise),liyaofei_chalk=liyaofei_lineMat(0xe6e2cd),liyaofei_white=liyaofei_lineMat(0xd7e7dd);
  const liyaofei_court=liyaofei_mat(0x397463,liyaofei_noise),liyaofei_key=liyaofei_mat(0x7d9b7e,liyaofei_noise),liyaofei_roof=liyaofei_mat(0x6b8595,liyaofei_noise,{roughness:.56,metalness:.15});
  const liyaofei_teal=liyaofei_mat(0x2c4951),liyaofei_glass=liyaofei_mat(0x253f4d,null,{roughness:.38,metalness:.12,emissive:0x536c7a,emissiveIntensity:.23});
  const liyaofei_track=liyaofei_mat(0xad5243,liyaofei_noise),liyaofei_turf=liyaofei_mat(0x426b4b,liyaofei_noise),liyaofei_curb=liyaofei_mat(0x969b91);
  const liyaofei_deck=liyaofei_mat(0x222a33,liyaofei_noise),liyaofei_frameMetal=liyaofei_mat(0x818f99),liyaofei_solar=liyaofei_mat(0x2d485d,null,{roughness:.5,metalness:.16});
  const liyaofei_trunk=liyaofei_mat(0x614b36),liyaofei_leaves=[0x385447,0x536446,0x2d463f].map(liyaofei_c=>liyaofei_mat(liyaofei_c));
  const liyaofei_markerMat=liyaofei_lineMat(0xaecede),liyaofei_hoopMat=liyaofei_lineMat(0xb96948),liyaofei_jointMat=liyaofei_lineMat(0x596469);
  const liyaofei_lamp=new liyaofei_T.MeshBasicMaterial({color:0xf0e0b9,toneMapped:false});
  const liyaofei_hallGlass=liyaofei_mat(0x486271,null,{roughness:.54,emissive:0x8da39b,emissiveIntensity:.20});
  const liyaofei_soffit=liyaofei_mat(0x344550,liyaofei_noise,{roughness:.68,metalness:.22});
  const liyaofei_charcoal=liyaofei_mat(0x2d3742,liyaofei_noise),liyaofei_steel=liyaofei_mat(0x7a878d,null,{roughness:.52,metalness:.36});
  const liyaofei_weathered=liyaofei_mat(0x747b80,liyaofei_noise,{roughness:.72});
  const liyaofei_turfAlt=liyaofei_mat(0x547454,liyaofei_noise);
  const liyaofei_tinted=liyaofei_mat(0x627b8a,null,{roughness:.36,metalness:.26,emissive:0x607e85,emissiveIntensity:.20});
  const liyaofei_net=liyaofei_lineMat(0xb1b5b0),liyaofei_amber=liyaofei_lineMat(0xb08b63);
  const liyaofei_hitMat=new liyaofei_T.MeshBasicMaterial({visible:false});
  const liyaofei_soft=new liyaofei_T.ShadowMaterial({opacity:.26});
  const liyaofei_shadow=new liyaofei_T.Mesh(new liyaofei_T.PlaneGeometry(72,72),liyaofei_soft);
  liyaofei_shadow.rotation.x=-Math.PI/2;liyaofei_shadow.position.y=-.65;liyaofei_shadow.receiveShadow=true;liyaofei_world.add(liyaofei_shadow);
  const liyaofei_boxGeo=new liyaofei_T.BoxGeometry(1,1,1),liyaofei_slabGeo=new liyaofei_T.PlaneGeometry(1,1);
  const liyaofei_roundGeo=liyaofei_chamferGeometry(.06);
  const liyaofei_stemGeo=new liyaofei_T.CylinderGeometry(.036,.055,.48,5),liyaofei_crownGeo=new liyaofei_T.IcosahedronGeometry(1,1);

  const liyaofei_fallbackRoot=new liyaofei_T.Group();
  liyaofei_fallbackRoot.name='Fallback_Site_Base';
  liyaofei_world.add(liyaofei_fallbackRoot);
  function liyaofei_mesh(liyaofei_geo,liyaofei_m,liyaofei_x,liyaofei_y,liyaofei_z,liyaofei_cast=false,liyaofei_parent=liyaofei_fallbackRoot){
    const liyaofei_ob=new liyaofei_T.Mesh(liyaofei_geo,liyaofei_m);liyaofei_ob.position.set(liyaofei_x,liyaofei_y,liyaofei_z);liyaofei_ob.castShadow=liyaofei_cast;liyaofei_ob.receiveShadow=!(liyaofei_m.isMeshBasicMaterial);liyaofei_parent.add(liyaofei_ob);return liyaofei_ob;
  }
  function liyaofei_box(liyaofei_x,liyaofei_y,liyaofei_z,liyaofei_w,liyaofei_h,liyaofei_d,liyaofei_m,liyaofei_cast=false,liyaofei_p=liyaofei_fallbackRoot,liyaofei_round=false){
    const liyaofei_ob=liyaofei_mesh(liyaofei_round?liyaofei_roundGeo:liyaofei_boxGeo,liyaofei_m,liyaofei_x,liyaofei_y,liyaofei_z,liyaofei_cast,liyaofei_p);liyaofei_ob.scale.set(liyaofei_w,liyaofei_h,liyaofei_d);return liyaofei_ob;
  }
  function liyaofei_slab(liyaofei_x,liyaofei_y,liyaofei_z,liyaofei_w,liyaofei_d,liyaofei_m,liyaofei_p=liyaofei_fallbackRoot){
    const liyaofei_ob=liyaofei_mesh(liyaofei_slabGeo,liyaofei_m,liyaofei_x,liyaofei_y,liyaofei_z,false,liyaofei_p);liyaofei_ob.rotation.x=-Math.PI/2;liyaofei_ob.scale.set(liyaofei_w,liyaofei_d,1);return liyaofei_ob;
  }
  function liyaofei_beam(liyaofei_a,liyaofei_b,liyaofei_width,liyaofei_m,liyaofei_p=liyaofei_fallbackRoot){
    const liyaofei_A=new liyaofei_T.Vector3(...liyaofei_a),liyaofei_B=new liyaofei_T.Vector3(...liyaofei_b),liyaofei_D=liyaofei_B.clone().sub(liyaofei_A),liyaofei_M=liyaofei_A.clone().add(liyaofei_B).multiplyScalar(.5);
    const liyaofei_ob=liyaofei_box(...liyaofei_M.toArray(),liyaofei_width,liyaofei_D.length(),liyaofei_width,liyaofei_m,true,liyaofei_p);
    liyaofei_ob.quaternion.setFromUnitVectors(new liyaofei_T.Vector3(0,1,0),liyaofei_D.normalize());return liyaofei_ob;
  }
  function liyaofei_strip(liyaofei_pts,liyaofei_width,liyaofei_m,liyaofei_y,liyaofei_p=liyaofei_fallbackRoot,liyaofei_closed=false){
    const liyaofei_verts=[],liyaofei_uvs=[],liyaofei_idx=[];
    for(let liyaofei_i=0;liyaofei_i<liyaofei_pts.length;liyaofei_i++){
      const liyaofei_prev=liyaofei_pts[(liyaofei_i+liyaofei_pts.length-1)%liyaofei_pts.length],liyaofei_next=liyaofei_pts[(liyaofei_i+1)%liyaofei_pts.length];
      const liyaofei_lo=(liyaofei_i===0&&!liyaofei_closed)?liyaofei_pts[0]:liyaofei_prev,liyaofei_hi=(liyaofei_i===liyaofei_pts.length-1&&!liyaofei_closed)?liyaofei_pts[liyaofei_i]:liyaofei_next;
      const liyaofei_dx=liyaofei_hi[0]-liyaofei_lo[0],liyaofei_dz=liyaofei_hi[1]-liyaofei_lo[1],liyaofei_len=Math.hypot(liyaofei_dx,liyaofei_dz)||1;
      for(const liyaofei_side of[-1,1]){liyaofei_verts.push(liyaofei_pts[liyaofei_i][0]-liyaofei_dz/liyaofei_len*liyaofei_width/2*liyaofei_side,liyaofei_y,liyaofei_pts[liyaofei_i][1]+liyaofei_dx/liyaofei_len*liyaofei_width/2*liyaofei_side);liyaofei_uvs.push(liyaofei_i/(liyaofei_pts.length-1||1),(liyaofei_side+1)/2);}
      if(liyaofei_i>0){const liyaofei_j=liyaofei_i*2;liyaofei_idx.push(liyaofei_j-2,liyaofei_j,liyaofei_j-1,liyaofei_j-1,liyaofei_j,liyaofei_j+1);}
    }
    if(liyaofei_closed){const liyaofei_j=(liyaofei_pts.length-1)*2;liyaofei_idx.push(liyaofei_j,0,liyaofei_j+1,liyaofei_j+1,0,1);}
    const liyaofei_geo=new liyaofei_T.BufferGeometry();
    liyaofei_geo.setAttribute("position",new liyaofei_T.Float32BufferAttribute(liyaofei_verts,3));liyaofei_geo.setAttribute("uv",new liyaofei_T.Float32BufferAttribute(liyaofei_uvs,2));liyaofei_geo.setIndex(liyaofei_idx);
    liyaofei_geo.computeVertexNormals();
    return liyaofei_mesh(liyaofei_geo,liyaofei_m,0,0,0,false,liyaofei_p);
  }
  const liyaofei_path=(liyaofei_a,liyaofei_b,liyaofei_w,liyaofei_m,liyaofei_y,liyaofei_p)=>liyaofei_strip([liyaofei_a,liyaofei_b],liyaofei_w,liyaofei_m,liyaofei_y,liyaofei_p);
  function liyaofei_outline(liyaofei_x,liyaofei_z,liyaofei_w,liyaofei_d,liyaofei_m,liyaofei_y,liyaofei_p,liyaofei_width=.024){return liyaofei_strip([[liyaofei_x-liyaofei_w/2,liyaofei_z-liyaofei_d/2],[liyaofei_x+liyaofei_w/2,liyaofei_z-liyaofei_d/2],[liyaofei_x+liyaofei_w/2,liyaofei_z+liyaofei_d/2],[liyaofei_x-liyaofei_w/2,liyaofei_z+liyaofei_d/2]],liyaofei_width,liyaofei_m,liyaofei_y,liyaofei_p,true);}
  function liyaofei_arc(liyaofei_x,liyaofei_z,liyaofei_r,liyaofei_a,liyaofei_b,liyaofei_n=33){return Array.from({length:liyaofei_n},(liyaofei__,liyaofei_i)=>{const liyaofei_f=liyaofei_a+(liyaofei_b-liyaofei_a)*liyaofei_i/(liyaofei_n-1);return[liyaofei_x+Math.cos(liyaofei_f)*liyaofei_r,liyaofei_z+Math.sin(liyaofei_f)*liyaofei_r]});}
  function liyaofei_stadium(liyaofei_len,liyaofei_r){
    return [...liyaofei_arc(liyaofei_len*.5,0,liyaofei_r,-Math.PI/2,Math.PI/2,29),...liyaofei_arc(-liyaofei_len*.5,0,liyaofei_r,Math.PI/2,Math.PI*1.5,29)];
  }
  function liyaofei_trackFill(liyaofei_points,liyaofei_y,liyaofei_p){
    const liyaofei_shape=new liyaofei_T.Shape(liyaofei_points.map(([liyaofei_x,liyaofei_z])=>new liyaofei_T.Vector2(liyaofei_x,-liyaofei_z)));
    const liyaofei_ob=liyaofei_mesh(new liyaofei_T.ShapeGeometry(liyaofei_shape),liyaofei_track,0,liyaofei_y,0,false,liyaofei_p);liyaofei_ob.rotation.x=-Math.PI/2;return liyaofei_ob;
  }
  function liyaofei_tree(liyaofei_x,liyaofei_z,liyaofei_s=1){
    liyaofei_mesh(liyaofei_stemGeo,liyaofei_trunk,liyaofei_x,.23*liyaofei_s,liyaofei_z,true).scale.setScalar(liyaofei_s);
    const liyaofei_pos=[[0,.64,0,.31],[-.13,.48,.06,.24],[.14,.52,-.08,.21]];
    for(let liyaofei_i=0;liyaofei_i<liyaofei_pos.length;liyaofei_i++){
      const [liyaofei_dx,liyaofei_y,liyaofei_dz,liyaofei_r]=liyaofei_pos[liyaofei_i];const liyaofei_crown=liyaofei_mesh(liyaofei_crownGeo,liyaofei_leaves[(liyaofei_i+Math.floor(liyaofei_rnd()*3))%3],liyaofei_x+liyaofei_dx*liyaofei_s,liyaofei_y*liyaofei_s,liyaofei_z+liyaofei_dz*liyaofei_s,true);
      liyaofei_crown.scale.set(liyaofei_r*liyaofei_s,liyaofei_r*liyaofei_s*(.86+liyaofei_i*.13),liyaofei_r*liyaofei_s);
    }
  }
  function liyaofei_bench(liyaofei_x,liyaofei_z,liyaofei_rot=0){
    const liyaofei_obj=new liyaofei_T.Group();liyaofei_obj.position.set(liyaofei_x,0,liyaofei_z);liyaofei_obj.rotation.y=liyaofei_rot;liyaofei_fallbackRoot.add(liyaofei_obj);
    liyaofei_box(0,.12,0,.70,.07,.24,liyaofei_sand,true,liyaofei_obj);
    for(const liyaofei_i of[-1,1])liyaofei_box(liyaofei_i*.25,.060,.01,.047,.12,.18,liyaofei_dark,true,liyaofei_obj);
  }

  // Recessed charcoal foundation, inset terrace and a thin exposed curb.
  liyaofei_box(0,-.519,0,liyaofei_W-.41,.24,liyaofei_D-.41,liyaofei_edge,true);
  liyaofei_box(0,-.374,0,liyaofei_W-.24,.077,liyaofei_D-.24,liyaofei_charcoal,true);
  // End-cut fascia, with a real side face that overlaps the backdrop and casts a contact shadow.
  for(const liyaofei_side of[-1,1]){
    liyaofei_box(0,-.451,liyaofei_side*(liyaofei_D*.5-.193),liyaofei_W-.57,.043,.022,liyaofei_soffit);
    liyaofei_box(liyaofei_side*(liyaofei_W*.5-.193),-.451,0,.022,.043,liyaofei_D-.57,liyaofei_soffit);
  }
  for(const liyaofei_x of[-5.7,-3.8,-1.9,0,1.9,3.8,5.7]){
    liyaofei_box(liyaofei_x,-.538,liyaofei_D*.5-.193,.024,.134,.024,liyaofei_charcoal);
    liyaofei_box(liyaofei_x,-.538,-liyaofei_D*.5+.193,.024,.134,.024,liyaofei_charcoal);
  }
  liyaofei_box(0,-.285,0,liyaofei_W+.28,.20,liyaofei_D+.28,liyaofei_deck,true);
  liyaofei_box(0,-.158,0,liyaofei_W+.13,.056,liyaofei_D+.13,liyaofei_frameMetal,true);
  liyaofei_box(0,-.069,0,liyaofei_W,.124,liyaofei_D,liyaofei_stone,true);
  liyaofei_box(0,.014,0,liyaofei_W-.24,.042,liyaofei_D-.24,liyaofei_land);
  liyaofei_box(0,.084,liyaofei_D*.5-.104,liyaofei_W-.12,.095,.084,liyaofei_curb);
  liyaofei_box(0,.084,-liyaofei_D*.5+.104,liyaofei_W-.12,.095,.084,liyaofei_curb);
  for(const liyaofei_sign of[-1,1])liyaofei_box(liyaofei_sign*(liyaofei_W*.5-.103),.084,0,.083,.095,liyaofei_D-.28,liyaofei_curb);
  liyaofei_box(.42,-.017,5.55,1.30,.13,.28,liyaofei_pavement,true);
  liyaofei_box(.42,-.125,5.70,1.42,.09,.30,liyaofei_pavement,true);
  // Paths tie the facilities into a single physical site with distinct entrances.
  liyaofei_box(.42,.039,0,1.05,.032,liyaofei_D-.18,liyaofei_pavement);
  liyaofei_box(0,.039,.16,liyaofei_W-.19,.032,.87,liyaofei_pavement);
  liyaofei_box(-3.44,.041,2.30,6.80,.034,.60,liyaofei_pavement);
  liyaofei_box(2.73,.041,4.65,8.10,.034,.46,liyaofei_pavement);
  liyaofei_box(5.99,.043,-3.34,1.22,.036,3.78,liyaofei_pavement);
  for(let liyaofei_z=-5.13;liyaofei_z<=5.35;liyaofei_z+=.52)liyaofei_path([-.10,liyaofei_z],[.94,liyaofei_z],.012,liyaofei_jointMat,.058);
  for(let liyaofei_x=-6.88;liyaofei_x<7.11;liyaofei_x+=.51)liyaofei_path([liyaofei_x,-.24],[liyaofei_x,.59],.011,liyaofei_jointMat,.058);
  for(const [liyaofei_x,liyaofei_z]of[[-6.95,-4.38],[-5.97,-4.57],[-4.93,-4.52],[-3.95,-4.68],[-2.90,-4.60],[-1.8,-4.58],[-.66,-4.51],[.95,-4.90],[2.18,-4.86],[3.24,-4.96],[4.51,-4.84],[5.67,-4.91],[6.71,-4.76],[7.08,-3.22],[7.07,-1.9],[7.08,-.58],[6.93,3.98],[6.68,4.89],[5.68,4.95],[1.66,4.96],[.92,4.96],[-1.2,4.95],[-2.28,4.94],[-5.39,4.97],[-6.45,4.52],[-6.85,3.5],[-6.9,1.80],[-6.97,-2.79]])liyaofei_tree(liyaofei_x,liyaofei_z,.70+liyaofei_rnd()*.32);
  for(const liyaofei_z of[.70,.92,1.14,1.36,1.58])liyaofei_path([-.02,liyaofei_z],[.86,liyaofei_z],.031,liyaofei_chalk,.060);
  for(const liyaofei_x of[-5.6,-2.7,2.9,4.55])liyaofei_bench(liyaofei_x,liyaofei_x<0?1.89:4.69);

  const liyaofei_groups=Object.create(null),liyaofei_hits=[],liyaofei_badges=Object.create(null);
  function liyaofei_zone(liyaofei_id,liyaofei_w,liyaofei_d,liyaofei_ty){
    const [liyaofei_x,liyaofei_z]=liyaofei_SITES[liyaofei_id];
    const liyaofei_g=new liyaofei_T.Group();liyaofei_g.position.set(liyaofei_x,.058,liyaofei_z);liyaofei_world.add(liyaofei_g);liyaofei_groups[liyaofei_id]=liyaofei_g;liyaofei_g.userData.liyaofei_zone=liyaofei_id;
    const liyaofei_height=liyaofei_ty>.5?liyaofei_ty:.12;
    const liyaofei_hit=liyaofei_box(0,liyaofei_height/2-.017,0,liyaofei_w,liyaofei_height,liyaofei_d,liyaofei_hitMat,false,liyaofei_g);
    liyaofei_hit.userData.site=liyaofei_id;liyaofei_hit.visible=false;liyaofei_hits.push(liyaofei_hit);
    const liyaofei_bounds=new liyaofei_T.Box3(new liyaofei_T.Vector3(liyaofei_x-liyaofei_w/2,0,liyaofei_z-liyaofei_d/2),new liyaofei_T.Vector3(liyaofei_x+liyaofei_w/2,liyaofei_ty,liyaofei_z+liyaofei_d/2));
    const liyaofei_frame=liyaofei_glowRing(liyaofei_bounds);liyaofei_world.add(liyaofei_frame);
    liyaofei_frame.visible=false;liyaofei_badges[liyaofei_id]={frame:liyaofei_frame,anchor:new liyaofei_T.Vector3(liyaofei_x,liyaofei_ty,liyaofei_z)};
    return liyaofei_g;
  }

  const liyaofei_ground=liyaofei_zone("track",6.82,4.55,.087);
  liyaofei_box(0,-.013,0,6.75,.065,4.48,liyaofei_concrete,true,liyaofei_ground);
  liyaofei_trackFill(liyaofei_stadium(2.44,2.01),.028,liyaofei_ground);
  const liyaofei_infield=new liyaofei_T.Shape(liyaofei_stadium(2.44,1.02).map(([liyaofei_x,liyaofei_z])=>new liyaofei_T.Vector2(liyaofei_x,-liyaofei_z)));
  const liyaofei_lawn=liyaofei_mesh(new liyaofei_T.ShapeGeometry(liyaofei_infield),liyaofei_turf,0,.031,0,false,liyaofei_ground);liyaofei_lawn.rotation.x=-Math.PI/2;
  for(let liyaofei_lane=0;liyaofei_lane<=5;liyaofei_lane++)liyaofei_strip(liyaofei_stadium(2.44,1.036+liyaofei_lane*.184),.017,liyaofei_chalk,.034,liyaofei_ground,true);
  for(let liyaofei_lane=0;liyaofei_lane<5;liyaofei_lane++)liyaofei_path([-.54+liyaofei_lane*.035,.98+liyaofei_lane*.18],[-.54+liyaofei_lane*.035,1.25+liyaofei_lane*.18],.016,liyaofei_chalk,.036,liyaofei_ground);
  for(let liyaofei_i=0;liyaofei_i<7;liyaofei_i++)if(liyaofei_i%2===0)liyaofei_slab(-1.65+liyaofei_i*.55,.033,0,.55,1.52,liyaofei_turfAlt,liyaofei_ground);
  liyaofei_outline(0,0,3.6,1.57,liyaofei_chalk,.037,liyaofei_ground,.018);
  liyaofei_path([0,-.78],[0,.78],.018,liyaofei_chalk,.036,liyaofei_ground);
  liyaofei_strip(liyaofei_arc(0,0,.33,0,Math.PI*2),.018,liyaofei_chalk,.036,liyaofei_ground,true);
  for(const liyaofei_s of[-1,1])liyaofei_outline(liyaofei_s*1.56,0,.48,.73,liyaofei_chalk,.036,liyaofei_ground,.018);
  for(let liyaofei_k=0;liyaofei_k<4;liyaofei_k++){
    liyaofei_box(-.58,.067+liyaofei_k*.054,-2.20-liyaofei_k*.151,3.12,.11+liyaofei_k*.108,.15,liyaofei_concrete,true,liyaofei_ground);
    for(const liyaofei_x of[-1.62,-.59,.46])liyaofei_box(liyaofei_x,.126+liyaofei_k*.108,-2.20-liyaofei_k*.151,.83,.035,.101,liyaofei_k%2?liyaofei_teal:liyaofei_dark,false,liyaofei_ground);
  }
  for(let liyaofei_j=0;liyaofei_j<6;liyaofei_j++){
    const liyaofei_x=.76+liyaofei_j*.105;
    liyaofei_path([liyaofei_x,-1.76],[liyaofei_x,-1.49],.013,liyaofei_chalk,.036,liyaofei_ground);
  }
  // Bleacher aisle, aluminium handrails and the standing rail behind the last tier.
  for(const liyaofei_x of[-2.03,.99]){
    for(let liyaofei_k=0;liyaofei_k<4;liyaofei_k++)liyaofei_box(liyaofei_x,.052+liyaofei_k*.055,-2.18-liyaofei_k*.15,.23,.09+liyaofei_k*.108,.16,liyaofei_weathered,false,liyaofei_ground);
    liyaofei_beam([liyaofei_x,.183,-2.18],[liyaofei_x,.53,-2.68],.022,liyaofei_steel,liyaofei_ground);
  }
  liyaofei_box(-.57,.515,-2.695,3.20,.025,.026,liyaofei_steel,true,liyaofei_ground);
  for(const liyaofei_x of[-2.11,-1.12,-.07,.95])liyaofei_box(liyaofei_x,.38,-2.695,.024,.27,.028,liyaofei_steel,true,liyaofei_ground);
  // Running track entrance, handrails and lanes remain visible from the open angle.
  for(const liyaofei_x of[-2.21,1.02]){
    liyaofei_box(liyaofei_x,.121,-2.43,.032,.28,.031,liyaofei_frameMetal,true,liyaofei_ground);
    liyaofei_box(liyaofei_x,.247,-2.46,.033,.033,.52,liyaofei_frameMetal,true,liyaofei_ground);
  }

  const liyaofei_basket=liyaofei_zone("basketball-court",5.25,3.41,.086);
  liyaofei_box(0,-.012,0,5.2,.066,3.36,liyaofei_pavement,true,liyaofei_basket);
  liyaofei_slab(0,.024,0,4.84,3.02,liyaofei_court,liyaofei_basket);
  liyaofei_outline(0,0,4.48,2.7,liyaofei_white,.030,liyaofei_basket);liyaofei_path([0,-1.35],[0,1.35],.022,liyaofei_white,.031,liyaofei_basket);
  liyaofei_strip(liyaofei_arc(0,0,.42,0,2*Math.PI),.022,liyaofei_white,.031,liyaofei_basket,true);
  for(const liyaofei_s of[-1,1]){
    liyaofei_slab(liyaofei_s*1.79,.029,0,.90,.77,liyaofei_key,liyaofei_basket);liyaofei_outline(liyaofei_s*1.79,0,.91,.76,liyaofei_white,.033,liyaofei_basket);
    liyaofei_strip(liyaofei_arc(liyaofei_s*2.17,0,1.10,liyaofei_s>0?Math.PI/2:-Math.PI/2,liyaofei_s>0?1.5*Math.PI:Math.PI/2),.024,liyaofei_white,.033,liyaofei_basket);
    liyaofei_box(liyaofei_s*2.33,.32,0,.065,.63,.065,liyaofei_dark,true,liyaofei_basket);
    liyaofei_beam([liyaofei_s*2.33,.60,0],[liyaofei_s*2.04,.60,0],.041,liyaofei_dark,liyaofei_basket);
    liyaofei_box(liyaofei_s*2.035,.60,0,.026,.275,.54,liyaofei_tinted,true,liyaofei_basket);
    for(const liyaofei_z of[-.276,.276])liyaofei_box(liyaofei_s*2.034,.60,liyaofei_z,.033,.287,.016,liyaofei_concrete,false,liyaofei_basket);
    for(const liyaofei_y of[.463,.737])liyaofei_box(liyaofei_s*2.033,liyaofei_y,0,.034,.013,.55,liyaofei_concrete,false,liyaofei_basket);
    for(const liyaofei_z of[-.116,.116])liyaofei_box(liyaofei_s*2.017,.579,liyaofei_z,.008,.123,.011,liyaofei_white,false,liyaofei_basket);
    liyaofei_box(liyaofei_s*2.017,.637,0,.008,.011,.23,liyaofei_white,false,liyaofei_basket);
    const liyaofei_hoop=liyaofei_mesh(new liyaofei_T.TorusGeometry(.104,.011,6,18),liyaofei_hoopMat,liyaofei_s*1.916,.54,0,false,liyaofei_basket);liyaofei_hoop.rotation.x=-Math.PI/2;
    const liyaofei_netRings=[.099,.064];
    for(let liyaofei_i=0;liyaofei_i<6;liyaofei_i++){
      const liyaofei_angle=liyaofei_i*Math.PI/3,liyaofei_next=liyaofei_angle+Math.PI/6;
      const liyaofei_a=[liyaofei_s*1.916+Math.cos(liyaofei_angle)*liyaofei_netRings[0],.538,Math.sin(liyaofei_angle)*liyaofei_netRings[0]],liyaofei_b=[liyaofei_s*1.916+Math.cos(liyaofei_next)*liyaofei_netRings[1],.425,Math.sin(liyaofei_next)*liyaofei_netRings[1]];
      liyaofei_beam(liyaofei_a,liyaofei_b,.006,liyaofei_net,liyaofei_basket).castShadow=false;
    }
  }

  // Court fence and light masts sit outside the playing lines.
  for(let liyaofei_x=-2.45;liyaofei_x<=2.46;liyaofei_x+=.49)liyaofei_box(liyaofei_x,.225,-1.62,.035,.39,.035,liyaofei_teal,true,liyaofei_basket);
  liyaofei_box(0,.370,-1.62,4.93,.035,.028,liyaofei_teal,true,liyaofei_basket);
  liyaofei_box(0,.214,-1.62,4.93,.020,.023,liyaofei_teal,true,liyaofei_basket);
  for(let liyaofei_x=-2.36;liyaofei_x<2.43;liyaofei_x+=.118)liyaofei_box(liyaofei_x,.208,-1.621,.008,.302,.010,liyaofei_steel,false,liyaofei_basket);
  for(let liyaofei_j=0;liyaofei_j<6;liyaofei_j++)liyaofei_box(0,.076+liyaofei_j*.048,-1.619,4.9,.008,.009,liyaofei_steel,false,liyaofei_basket);
  for(const [liyaofei_x,liyaofei_z]of[[-2.49,-1.46],[2.49,-1.46],[-2.49,1.46],[2.49,1.46]]){
    liyaofei_box(liyaofei_x,.500,liyaofei_z,.050,.95,.050,liyaofei_dark,true,liyaofei_basket);
    liyaofei_box(liyaofei_x+(liyaofei_x<0?.11:-.11),.960,liyaofei_z,.25,.081,.106,liyaofei_teal,true,liyaofei_basket);
    liyaofei_box(liyaofei_x+(liyaofei_x<0?.12:-.12),.917,liyaofei_z,.208,.013,.083,liyaofei_lamp,false,liyaofei_basket);
  }

  const liyaofei_hall=liyaofei_zone("badminton-hall",4.85,3.18,1.52);
  liyaofei_box(0,.041,0,4.76,.12,3.08,liyaofei_concrete,true,liyaofei_hall);
  liyaofei_box(0,.52,0,4.36,.94,2.71,liyaofei_concrete,true,liyaofei_hall);
  liyaofei_box(0,.60,1.361,4.06,.64,.029,liyaofei_hallGlass,true,liyaofei_hall);
  liyaofei_box(.05,.48,1.404,1.08,.60,.032,liyaofei_glass,true,liyaofei_hall);
  liyaofei_box(.05,.091,1.60,1.43,.10,.37,liyaofei_curb,true,liyaofei_hall);
  liyaofei_box(.05,.041,1.77,1.57,.055,.24,liyaofei_curb,true,liyaofei_hall);
  for(let liyaofei_i=-7;liyaofei_i<=7;liyaofei_i++)liyaofei_box(liyaofei_i*.30,.56,1.384,.038,.72,.058,liyaofei_teal,true,liyaofei_hall);
  liyaofei_box(0,.22,1.41,4.31,.115,.092,liyaofei_dark,true,liyaofei_hall);
  for(const liyaofei_side of[-1,1]){
    for(let liyaofei_k=0;liyaofei_k<7;liyaofei_k++)liyaofei_box(liyaofei_side*2.187,.52,-1.02+liyaofei_k*.327,.027,.56,.24,liyaofei_k%3===0?liyaofei_tinted:liyaofei_soffit,true,liyaofei_hall);
    for(let liyaofei_k=0;liyaofei_k<11;liyaofei_k++)liyaofei_box(-1.99+liyaofei_k*.40,.65,liyaofei_side*-1.367,.287,.37,.021,liyaofei_k%3===0?liyaofei_tinted:liyaofei_hallGlass,true,liyaofei_hall);
  }
  liyaofei_box(.05,.46,1.428,.027,.54,.028,liyaofei_steel,true,liyaofei_hall);
  for(const liyaofei_x of[-.16,.26])liyaofei_box(liyaofei_x,.46,1.438,.016,.096,.023,liyaofei_frameMetal,false,liyaofei_hall);
  liyaofei_box(.05,.806,1.605,1.54,.045,.42,liyaofei_soffit,true,liyaofei_hall);
  for(const liyaofei_x of[-.58,.68])liyaofei_box(liyaofei_x,.421,1.74,.037,.72,.037,liyaofei_steel,true,liyaofei_hall);
  liyaofei_box(0,.925,1.43,4.60,.075,.19,liyaofei_roof,true,liyaofei_hall);
  liyaofei_box(0,.882,1.48,4.50,.025,.02,liyaofei_lamp,false,liyaofei_hall);
  const liyaofei_barrel=new liyaofei_T.Shape();
  liyaofei_barrel.moveTo(-1.47,.94);liyaofei_barrel.quadraticCurveTo(0,1.97,1.47,.94);liyaofei_barrel.lineTo(1.47,.88);liyaofei_barrel.quadraticCurveTo(0,1.84,-1.47,.88);liyaofei_barrel.closePath();
  const liyaofei_shell=new liyaofei_T.ExtrudeGeometry(liyaofei_barrel,{depth:4.62,bevelEnabled:false,curveSegments:18});
  liyaofei_shell.rotateY(Math.PI/2);liyaofei_shell.translate(-2.31,0,0);
  liyaofei_mesh(liyaofei_shell,liyaofei_roof,0,0,0,true,liyaofei_hall);
  for(let liyaofei_x=-2.19;liyaofei_x<2.25;liyaofei_x+=.34){
    const liyaofei_p=Array.from({length:20},(liyaofei__,liyaofei_i)=>{const liyaofei_t=liyaofei_i/19;return new liyaofei_T.Vector3(liyaofei_x,.948+2*liyaofei_t*(1-liyaofei_t)*1.03,(liyaofei_t-.5)*2.94);});
    const liyaofei_rib=new liyaofei_T.Line(new liyaofei_T.BufferGeometry().setFromPoints(liyaofei_p),new liyaofei_T.LineBasicMaterial({color:0x3f525b}));
    liyaofei_hall.add(liyaofei_rib);
  }

  // Ridge glazing, seam ribs and a lower service annex.
  for(let liyaofei_x=-1.90;liyaofei_x<2.06;liyaofei_x+=.38)liyaofei_box(liyaofei_x,1.467,0,.322,.034,.18,liyaofei_tinted,false,liyaofei_hall);
  for(const liyaofei_x of[-2.22,2.22]){
    liyaofei_box(liyaofei_x,.707,-1.48,.055,.45,.035,liyaofei_steel,true,liyaofei_hall);
    liyaofei_box(liyaofei_x,.103,-1.48,.12,.10,.10,liyaofei_charcoal,true,liyaofei_hall);
  }
  liyaofei_box(1.85,.259,-1.52,.67,.43,.28,liyaofei_soffit,true,liyaofei_hall);
  for(let liyaofei_i=0;liyaofei_i<5;liyaofei_i++)liyaofei_box(1.85,.153+liyaofei_i*.053,-1.67,.54,.022,.022,liyaofei_steel,false,liyaofei_hall);

  const liyaofei_gym=liyaofei_zone("fitness-center",4.23,2.83,1.19);
  liyaofei_box(0,.043,0,4.15,.14,2.75,liyaofei_concrete,true,liyaofei_gym);
  liyaofei_box(0,.52,0,3.81,.86,2.30,liyaofei_teal,true,liyaofei_gym);
  liyaofei_box(0,.52,1.16,3.66,.66,.055,liyaofei_glass,true,liyaofei_gym);
  for(let liyaofei_i=-5;liyaofei_i<=5;liyaofei_i++)liyaofei_box(liyaofei_i*.316,.53,1.20,.048,.73,.045,liyaofei_concrete,true,liyaofei_gym);
  for(const liyaofei_side of[-1,1])for(let liyaofei_k=0;liyaofei_k<6;liyaofei_k++)liyaofei_box(liyaofei_side*1.915,.57,-.96+liyaofei_k*.37,.026,.54,.27,liyaofei_k%2?liyaofei_tinted:liyaofei_glass,true,liyaofei_gym);
  for(let liyaofei_x=-1.54;liyaofei_x<1.66;liyaofei_x+=.31)liyaofei_box(liyaofei_x,.58,-1.17,.25,.54,.043,liyaofei_glass,true,liyaofei_gym);
  liyaofei_box(.90,.519,1.207,.68,.55,.062,liyaofei_tinted,true,liyaofei_gym);
  liyaofei_box(.90,.518,1.244,.029,.55,.039,liyaofei_steel,true,liyaofei_gym);
  for(const liyaofei_x of[.82,.98])liyaofei_box(liyaofei_x,.507,1.269,.023,.094,.026,liyaofei_frameMetal,false,liyaofei_gym);
  liyaofei_box(0,.99,0,4.12,.17,2.64,liyaofei_roof,true,liyaofei_gym);
  for(const liyaofei_side of[-1,1]){
    liyaofei_box(0,1.103,liyaofei_side*1.279,4.08,.044,.06,liyaofei_steel,true,liyaofei_gym);
    liyaofei_box(liyaofei_side*2.012,1.103,0,.06,.044,2.60,liyaofei_steel,true,liyaofei_gym);
  }
  liyaofei_box(1.10,1.135,-.55,.69,.105,.47,liyaofei_weathered,true,liyaofei_gym);
  for(let liyaofei_i=0;liyaofei_i<6;liyaofei_i++)liyaofei_box(.86+liyaofei_i*.093,1.192,-.55,.025,.024,.34,liyaofei_soffit,false,liyaofei_gym);
  for(const liyaofei_x of[.60,1.22])liyaofei_box(liyaofei_x,.774,1.355,.043,.05,.317,liyaofei_soffit,true,liyaofei_gym);
  liyaofei_box(-.48,1.09,-.20,2.14,.056,.86,liyaofei_dark,true,liyaofei_gym);
  for(let liyaofei_j=0;liyaofei_j<5;liyaofei_j++)liyaofei_box(-1.33+liyaofei_j*.416,1.129,-.20,.34,.026,.71,liyaofei_solar,true,liyaofei_gym);
  liyaofei_box(.90,.056,1.36,1.08,.067,.26,liyaofei_pavement,true,liyaofei_gym);
  for(const liyaofei_x of[-1.44,-1.01,-.60,-.18,.24]){
    liyaofei_path([liyaofei_x-.14,-.17],[liyaofei_x+.14,-.17],.018,liyaofei_jointMat,1.143,liyaofei_gym);
  }
  for (const liyaofei_x of[-1.88,1.88])liyaofei_box(liyaofei_x,.948,1.16,.043,.041,.14,liyaofei_lamp,false,liyaofei_gym);
  liyaofei_box(.90,.108,1.45,.97,.03,.18,liyaofei_curb,false,liyaofei_gym);
  liyaofei_box(.58,.091,5.19,.024,.027,.55,liyaofei_chalk,false);
  liyaofei_box(.26,.091,5.19,.024,.027,.55,liyaofei_chalk,false);

  // Shared quads, cubes and trees are instanced by material and shadow flags.
  liyaofei_world.updateMatrixWorld(true);
  const liyaofei_instanceGeometry=new Set([liyaofei_boxGeo,liyaofei_slabGeo,liyaofei_stemGeo,liyaofei_crownGeo,liyaofei_roundGeo]);
  const liyaofei_buckets=new Map();
  liyaofei_world.traverse(liyaofei_obj=>{
    if(!liyaofei_obj.isMesh||!liyaofei_obj.visible||!liyaofei_instanceGeometry.has(liyaofei_obj.geometry))return;
    let liyaofei_space=liyaofei_obj.parent;
    while(liyaofei_space!==liyaofei_world&&liyaofei_space!==liyaofei_fallbackRoot&&!liyaofei_space.userData.liyaofei_zone)liyaofei_space=liyaofei_space.parent;
    const liyaofei_k=[liyaofei_space.id,liyaofei_obj.geometry.id,liyaofei_obj.material.id,liyaofei_obj.castShadow,liyaofei_obj.receiveShadow].join('/');
    if(!liyaofei_buckets.has(liyaofei_k))liyaofei_buckets.set(liyaofei_k,[]);
    liyaofei_buckets.get(liyaofei_k).push(liyaofei_obj);
  });
  for(const liyaofei_list of liyaofei_buckets.values()){
    if(liyaofei_list.length<3)continue;
    const [liyaofei_ref]=liyaofei_list,liyaofei_set=new liyaofei_T.InstancedMesh(liyaofei_ref.geometry,liyaofei_ref.material,liyaofei_list.length);
    liyaofei_set.castShadow=liyaofei_ref.castShadow;liyaofei_set.receiveShadow=liyaofei_ref.receiveShadow;
    let liyaofei_space=liyaofei_ref.parent;
    while(liyaofei_space!==liyaofei_world&&liyaofei_space!==liyaofei_fallbackRoot&&!liyaofei_space.userData.liyaofei_zone)liyaofei_space=liyaofei_space.parent;
    const liyaofei_inverse=liyaofei_space.matrixWorld.clone().invert(),liyaofei_local=new liyaofei_T.Matrix4();
    liyaofei_list.forEach((liyaofei_obj,liyaofei_i)=>{liyaofei_set.setMatrixAt(liyaofei_i,liyaofei_local.multiplyMatrices(liyaofei_inverse,liyaofei_obj.matrixWorld));liyaofei_obj.removeFromParent();});
    liyaofei_set.instanceMatrix.needsUpdate=true;liyaofei_set.computeBoundingSphere();liyaofei_space.add(liyaofei_set);
  }
  liyaofei_world.updateMatrixWorld(true);

  function liyaofei_dispose(){
    const liyaofei_meshes=new Set(),liyaofei_materials=new Set();
    liyaofei_world.traverse(liyaofei_obj=>{
      if(liyaofei_obj.geometry)liyaofei_meshes.add(liyaofei_obj.geometry);
      if(liyaofei_obj.material)liyaofei_materials.add(liyaofei_obj.material);
      if(liyaofei_obj.isInstancedMesh)liyaofei_obj.dispose();
    });
    for(const liyaofei_geo of liyaofei_meshes)liyaofei_geo.dispose();
    for(const liyaofei_mat of liyaofei_materials)liyaofei_mat.dispose();
    liyaofei_noise.dispose();
  }
  return {groups:liyaofei_groups,hits:liyaofei_hits,badges:liyaofei_badges,fallbackRoot:liyaofei_fallbackRoot,dispose:liyaofei_dispose};
}
