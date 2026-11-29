// @ts-nocheck
// Eaton Fuller Roadranger twin-countershaft transmission for the inspection bench (Powertrain page teardown).
// Geometry, gear timing, the part list and the disassembly sequence are ported from the Roadranger Overhaul
// Simulator (procedural three.js model, units: gear module = 1; +z toward the front of the transmission).
// Steps and specs follow Eaton Fuller service manuals TRSM0550, TRSM0670 and the RTOF-11610 manual; tooth counts
// and the gear layout are simplified for teaching. This module builds the model, steps it through the disassembly,
// and reports labels and camera views; powertrain-teardown.ts places it on the bench and draws it.
import THREE from './three-global';

const TAU = Math.PI * 2;
const frac = (x) => x - Math.floor(x);
export const RR_SCALE = 0.0052; // meters per model unit: the case is about half a meter wide
let CLIPF = [], CLIPA = [];

export function createRoadranger(opts = {}) {
const MODEL = opts.model || 10;
const CSX=26, AX=22;
const DRZ=16, MSZ=[8,0,-11,-19], CLZ=[12,-5.5,-24.5], RZ=-30;
const MSN=[22,26,30,34], CSN=[30,26,22,18], RMS=36, RCS=12, RID=16;
const ADZ=-35.5, SPCZ=-39.5, SPZ=-43.5, SYZ=-49.5, LOZ=-55.5;
/* The two countershafts sit 180 degrees apart across the mainshaft, on a line tilted a few degrees:
   the left countershaft rides slightly higher than the right one, as in the Roadranger case. */
const TILT=12*Math.PI/180;
const CSA=[-CSX*Math.cos(TILT),CSX*Math.sin(TILT)], CSB=[CSX*Math.cos(TILT),-CSX*Math.sin(TILT)];
function idlerPos(c){const r1=(RCS+RID)/2,r2=(RID+RMS)/2,d=Math.hypot(c[0],c[1]),a=(r2*r2-r1*r1+d*d)/(2*d),h=Math.sqrt(r2*r2-a*a),ux=c[0]/d,uy=c[1]/d;
  const p1=[ux*a-uy*h,uy*a+ux*h],p2=[ux*a+uy*h,uy*a-ux*h];return p1[1]<p2[1]?p1:p2;}
const IL=idlerPos(CSA), IR=idlerPos(CSB);

let dirty=true,FOCUS=new Set();let caseGrp,actColor,blackColor;
const G3={},ROTS=[],MARKS=[],SPLITONLY=[],BASE={},GC={};
let CURP=null,ROOT=null;const ZS=1.3,SEQ={};
function baseMats(){const S=o=>new THREE.MeshStandardMaterial(o);
  BASE.gear=S({color:0x9aa2a8,metalness:0.9,roughness:0.34});
  BASE.shaft=S({color:0xb4babd,metalness:0.92,roughness:0.24});
  BASE.phos=S({color:0x34383b,metalness:0.55,roughness:0.55});
  BASE.case=S({color:0x8e9490,metalness:0.25,roughness:0.78});
  BASE.cut=S({color:0xb3362c,metalness:0.10,roughness:0.6,emissive:0x5a120c,side:THREE.BackSide});
  BASE.heat=S({color:0x3c56c4,metalness:0.7,roughness:0.28});BASE.heat2=S({color:0xc8963c,metalness:0.7,roughness:0.3});BASE.insg=S({color:0xc9ced2,metalness:0.7,roughness:0.3});
  BASE.pit=S({color:0x050505,metalness:0.0,roughness:1.0});BASE.plate=S({color:0x7d8388,metalness:0.6,roughness:0.5});
  BASE.bolt=S({color:0x50555a,metalness:0.85,roughness:0.38});
  BASE.brass=S({color:0xb48c40,metalness:0.90,roughness:0.35});
  BASE.strap=S({color:0x6f7478,metalness:0.70,roughness:0.45});
  BASE.rubber=S({color:0x1c1e1f,metalness:0.0,roughness:0.85});
  BASE.mark=S({color:0xff7a1a,metalness:0.0,roughness:0.45,emissive:0x7a2c00});
  actColor=new THREE.Color(0x2f6fb3);blackColor=new THREE.Color(0x000000);}
function mat(k){const m=BASE[k].clone();if(k==="mark")m.userData.mark=true;if(CURP)CURP.mats.push(m);return m;}
function mesh(geo,k,parent,pos){const m=new THREE.Mesh(geo,mat(k));m.castShadow=true;m.receiveShadow=true;if(pos)m.position.set(pos[0],pos[1],pos[2]);parent.add(m);return m;}
function part(id,parent){const G={grp:new THREE.Group(),mats:[],a:-1,f:null};(parent||ROOT).add(G.grp);G3[id]=G;CURP=G;return G.grp;}
function rot(g,fn){ROTS.push({g,fn});}

/* involute spur gear outline, tooth 0 centred on angle 0 */
function gearShape(N,m,chip){const a=20*Math.PI/180,rp=N*m/2,ra=rp+m,rf=rp-1.25*m,rb=rp*Math.cos(a),p=TAU/N;
  const inv=x=>Math.tan(x)-x,half=Math.PI/(2*N)+inv(a),n=6,r0=Math.max(rf,rb),fl=[];
  for(let i=0;i<=n;i++){const r=r0+(ra-r0)*i/n,ar=Math.acos(Math.min(1,rb/r));fl.push([r,half-inv(ar)]);}
  const s=new THREE.Shape();let first=true;const P=(r,t)=>{const x=r*Math.cos(t),y=r*Math.sin(t);if(first){s.moveTo(x,y);first=false;}else s.lineTo(x,y);};
  for(let k=0;k<N;k++){const c=k*p;if(rf<rb)P(rf,c-half);
    for(let i=0;i<=n;i++)P(k===chip?Math.min(fl[i][0],rp+0.3*m):fl[i][0],c-fl[i][1]);
    for(let i=n;i>=0;i--)P(k===chip?Math.min(fl[i][0],rf+0.55*m):fl[i][0],c+fl[i][1]);
    if(rf<rb)P(rf,c+half);
    for(let j=1;j<3;j++)P(rf,c+half+(p-2*half)*j/3);}
  s.closePath();return s;}
function hole(s,x,y,r){const h=new THREE.Path();h.absarc(x,y,r,0,TAU,true);s.holes.push(h);}
function addHole(s,r,bt){if(bt)s.holes.push(new THREE.Path(gearShape(bt[0],bt[1]).getPoints()));else if(r)hole(s,0,0,r);}
function circleShape(r,hr,bt){const s=new THREE.Shape();s.absarc(0,0,r,0,TAU,false);addHole(s,hr,bt);return s;}
function ext(shape,th,b){b=b==null?0.18:b;const d=Math.max(0.05,th-2*b);const g=new THREE.ExtrudeGeometry(shape,{depth:d,bevelEnabled:b>0,bevelThickness:b,bevelSize:b*0.8,bevelSegments:1,curveSegments:12,steps:1});g.translate(0,0,-d/2);return g;}
function gearGeos(N,th,o){o=o||{};const m=o.m||1,key=[N,th,o.bore,o.bt&&o.bt.join(),o.web,m,o.hub].join("|");if(GC[key])return GC[key];
  const rp=N*m/2,rf=rp-1.25*m,out=[];
  if(o.web&&rf>9){const rimIn=rf-2.2,hubR=o.hub||((o.bore||3)+2.6);
    const rim=gearShape(N,m);hole(rim,0,0,rimIn);out.push(ext(rim,th));
    out.push(ext(circleShape(rimIn+0.3,hubR-0.3),th*0.42,0.12));
    out.push(ext(circleShape(hubR,o.bore,o.bt),th,0.2));}
  else{const s=gearShape(N,m);addHole(s,o.bore,o.bt);out.push(ext(s,th));}
  return GC[key]=out;}
function cylZ(r,len,seg){const g=new THREE.CylinderGeometry(r,r,len,seg||28);g.rotateX(Math.PI/2);return g;}
function cylY(r,len,seg){return new THREE.CylinderGeometry(r,r,len,seg||28);}
function ringZ(ri,ro,th){const k="ring|"+ri+"|"+ro+"|"+th;return GC[k]||(GC[k]=ext(circleShape(ro,ri),th,Math.min(0.12,th/4)));}
function boxM(x0,x1,y0,y1,z0,z1,k,parent){const m=mesh(new THREE.BoxGeometry(Math.abs(x1-x0),Math.abs(y1-y0),Math.abs(z1-z0)),k,parent);m.position.set((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);return m;}
function rrectShape(x0,y0,x1,y1,r){const s=new THREE.Shape();s.moveTo(x0+r,y0);s.lineTo(x1-r,y0);s.quadraticCurveTo(x1,y0,x1,y0+r);s.lineTo(x1,y1-r);s.quadraticCurveTo(x1,y1,x1-r,y1);s.lineTo(x0+r,y1);s.quadraticCurveTo(x0,y1,x0,y1-r);s.lineTo(x0,y0+r);s.quadraticCurveTo(x0,y0,x0+r,y0);return s;}
function slab(shape,z0,z1,k,parent){const g=new THREE.ExtrudeGeometry(shape,{depth:z1-z0-0.4,bevelEnabled:true,bevelThickness:0.2,bevelSize:0.2,bevelSegments:1,curveSegments:24});g.translate(0,0,z0+0.2);return mesh(g,k,parent);}
function bolts(parent,list,axis,r,h){r=r||0.85;h=h||0.7;const g=new THREE.CylinderGeometry(r,r,h,6);if(axis==="z")g.rotateX(Math.PI/2);if(axis==="x")g.rotateZ(Math.PI/2);
  const im=new THREE.InstancedMesh(g,mat("bolt"),list.length),d=new THREE.Object3D();list.forEach((p,i)=>{d.position.set(p[0],p[1],p[2]);d.updateMatrix();im.setMatrixAt(i,d.matrix);});im.castShadow=true;parent.add(im);return im;}
function bearing(parent,pos,ri,ro,w){const g=new THREE.Group();g.position.set(pos[0],pos[1],pos[2]);parent.add(g);
  const t=(ro-ri)*0.22;mesh(ringZ(ro-t,ro,w),"shaft",g);mesh(ringZ(ri,ri+t,w),"shaft",g);
  const br=(ro-ri-2*t)*0.45,rm=(ri+ro)/2,n=Math.max(8,Math.floor(TAU*rm/(br*2.25)));
  const im=new THREE.InstancedMesh(new THREE.SphereGeometry(br,12,8),mat("shaft"),n),d=new THREE.Object3D();
  for(let i=0;i<n;i++){const q=i/n*TAU;d.position.set(rm*Math.cos(q),rm*Math.sin(q),0);d.updateMatrix();im.setMatrixAt(i,d.matrix);}g.add(im);
  mesh(ringZ(rm-br*0.35,rm+br*0.35,w*0.5),"brass",g);return g;}
function addMarks(rg,N,m,set,th,flag){const p=TAU/N,rt=N*m/2+m;GC.mkTip=GC.mkTip||new THREE.BoxGeometry(0.34,1.0,1);GC.mkFace=GC.mkFace||new THREE.BoxGeometry(2.2,0.9,0.14);
  set.forEach(k=>{const a=k*p,c=Math.cos(a),sn=Math.sin(a);
    const t=mesh(GC.mkTip,"mark",rg,[(rt+0.1)*c,(rt+0.1)*sn,0]);t.scale.z=th+0.12;t.rotation.z=a;t.castShadow=false;t.visible=false;MARKS.push({mesh:t,flag});
    const f=mesh(GC.mkFace,"mark",rg,[(rt-1.2)*c,(rt-1.2)*sn,th/2+0.12]);f.rotation.z=a;f.castShadow=false;f.visible=false;MARKS.push({mesh:f,flag});});}
function gearIn(parent,N,th,z,o,fn){const rg=new THREE.Group();rg.position.z=z;parent.add(rg);gearGeos(N,th,o).forEach(q=>mesh(q,o&&o.mat||"gear",rg));if(fn)rot(rg,fn);return rg;}
function splineRing(N,m,hr,th){const k="spl|"+N+"|"+m+"|"+hr+"|"+th;if(GC[k])return GC[k];const s=gearShape(N,m);hole(s,0,0,hr);return GC[k]=ext(s,th,0.1);}

/* cutaway: clip planes in the model's frame, moved to the bench by place() */
let CLIP0F=[],CLIP0A=[];
function initClips(){const P=(x,y,z,c)=>new THREE.Plane(new THREE.Vector3(x,y,z),c);
  CLIP0F=[P(-1,0,0,-13),P(0,-1,0,-8),P(0,0,-1,-29.9*ZS)];CLIP0A=[P(-1,0,0,-8),P(0,-1,0,-10)];
  CLIPF=CLIP0F.map(p=>p.clone());CLIPA=CLIP0A.map(p=>p.clone());}
const inCutF=(x,y,z)=>x>-13&&y>-8&&(z==null||z>-29.9),inCutA=(x,y)=>x>-8&&y>-10;
function cast(geo,parent,clip,pos,k){const a=mesh(geo,k||"case",parent,pos);a.material.clippingPlanes=clip;a.material.clipIntersection=true;a.material.clipShadows=true;
  const b=new THREE.Mesh(geo,mat("cut"));b.material.clippingPlanes=clip;b.material.clipIntersection=true;if(pos)b.position.set(pos[0],pos[1],pos[2]);parent.add(b);return a;}
function chaikin(P,it,closed){for(let k=0;k<it;k++){const Q=[],n=P.length;if(!closed)Q.push(P[0]);
  for(let i=0;i<(closed?n:n-1);i++){const a=P[i],b=P[(i+1)%n];Q.push([a[0]*.75+b[0]*.25,a[1]*.75+b[1]*.25],[a[0]*.25+b[0]*.75,a[1]*.25+b[1]*.75]);}
  if(!closed)Q.push(P[n-1]);P=Q;}return P;}
function offsetPoly(P,d,closed){const n=P.length,out=[],nm=(a,b)=>{const x=-(b[1]-a[1]),y=b[0]-a[0],l=Math.hypot(x,y)||1;return [x/l,y/l];};
  for(let i=0;i<n;i++){const hasA=closed||i>0,hasC=closed||i<n-1;const a=P[(i-1+n)%n],b=P[i],c=P[(i+1)%n];
    const n1=hasA?nm(a,b):nm(b,c),n2=hasC?nm(b,c):n1,m=[n1[0]+n2[0],n1[1]+n2[1]],ml=Math.hypot(m[0],m[1])||1,cs=(m[0]*n1[0]+m[1]*n1[1])/ml;
    out.push([b[0]+m[0]/ml*d/cs,b[1]+m[1]/ml*d/cs]);}return out;}
function shapeOf(P){const s=new THREE.Shape();P.forEach((q,i)=>i?s.lineTo(q[0],q[1]):s.moveTo(q[0],q[1]));s.closePath();return s;}
function pathOf(P){const h=new THREE.Path();P.forEach((q,i)=>i?h.lineTo(q[0],q[1]):h.moveTo(q[0],q[1]));h.closePath();return h;}
function zext(shape,z0,z1,bv){bv=bv==null?0.25:bv;const g=new THREE.ExtrudeGeometry(shape,{depth:z1-z0-2*bv,bevelEnabled:bv>0,bevelThickness:bv,bevelSize:bv,bevelSegments:1,curveSegments:20});g.translate(0,0,z0+bv);return g;}
/* Roadranger main case, seen from the front: flat top flange for the shift bar housing, straight sides
   at countershaft height, then the lower case narrows to the oil sump under the mainshaft. */
const CASE_CHAIN=[[-44,34],[-48,31],[-49.5,26],[-49.5,0],[-48,-10],[-44,-20],[-36,-28],[-26,-32],[26,-32],[36,-28],[44,-20],[48,-10],[49.5,0],[49.5,26],[48,31],[44,34]];
const CASE_OUT=chaikin(CASE_CHAIN,2,false);
function buildCase(c){const C=CLIPF;
  // side and bottom walls (U section, open at the top under the shift bar housing)
  const inner=offsetPoly(CASE_OUT,2.6,false);inner[0][1]=34;inner[inner.length-1][1]=34;
  const U=shapeOf(CASE_OUT.concat(inner.slice().reverse()));cast(zext(U,-30,21),c,C);
  // top flange around the shift bar opening
  const fl=rrectShape(-45,-30,45,21,2);fl.holes.push(pathOf([[-33,-26],[33,-26],[33,17],[-33,17]]));
  const fg=new THREE.ExtrudeGeometry(fl,{depth:2.2,bevelEnabled:true,bevelThickness:0.2,bevelSize:0.2,bevelSegments:1});fg.rotateX(Math.PI/2);fg.translate(0,34.2,0);cast(fg,c,C);
  // front wall with input and countershaft bores, plus the raised boss for the input bearing
  const FLG=offsetPoly(CASE_OUT.concat([[0,34]]),-2.4,true);
  const fw=shapeOf(FLG);hole(fw,0,0,6.6);hole(fw,CSA[0],CSA[1],4.6);hole(fw,CSB[0],CSB[1],4.6);cast(zext(fw,21,25),c,C);
  cast(zext(circleShape(11.5,6.6),25,26.4,0.2),c,C);
  // rear wall: auxiliary drive bearing bore, countershaft rear bores, reverse idler shaft bores
  const rw=shapeOf(FLG);hole(rw,0,0,10);hole(rw,CSA[0],CSA[1],4.6);hole(rw,CSB[0],CSB[1],4.6);hole(rw,IL[0],IL[1],2);hole(rw,IR[0],IR[1],2);cast(zext(rw,-34,-30),c,C);
  // cast ribs on both sides
  [-1,1].forEach(sd=>{[-24,-16,-8,0,8,16].forEach(z=>{if(z===-8||z===0)return;cast(new THREE.BoxGeometry(1.8,34,1.3),c,C,[sd*50.2,9,z]);});
    cast(new THREE.BoxGeometry(1.6,1.6,51),c,C,[sd*50.1,25,-4.5]);cast(new THREE.BoxGeometry(1.6,1.6,51),c,C,[sd*49.6,-6,-4.5]);});
  [-20,-10,0,10].forEach(x=>cast(new THREE.BoxGeometry(1.3,1.6,49),c,C,[x,-32.6,-4.5]));
  [[-44,19],[-44,-27]].forEach(q=>{const e=mesh(new THREE.TorusGeometry(2,0.75,10,20),"case",c,[q[0],37.2,q[1]]);e.rotation.y=Math.PI/2;cast(new THREE.BoxGeometry(3,2.4,3),c,C,[q[0],35.4,q[1]]);});
  boxM(-55.5,-50.5,17,25,8,18,"case",c);boxM(-56.2,-55.5,18,24,9,17,"plate",c);
  [[-57,22,11],[-57,22,15],[-57,19,13]].forEach(q=>mesh(cylY(0.6,2.2,10),"brass",c,q).rotation.z=Math.PI/2);
  // 6-bolt PTO openings with covers on both sides, at countershaft height
  [-1,1].forEach(sd=>{cast(new THREE.BoxGeometry(1.6,14,20),c,C,[sd*50.2,4,-6]);
    const cx=sd*51.3;if(!inCutF(cx,4,-6)){boxM(cx-0.45,cx+0.45,-2.2,10.2,-15.2,3.2,"plate",c);
      bolts(c,[[sd*51.9,-1,-13.6],[sd*51.9,-1,-6],[sd*51.9,-1,1.6],[sd*51.9,9,-13.6],[sd*51.9,9,-6],[sd*51.9,9,1.6]],"x",0.7,0.6);}});
  // 8-bolt PTO opening and cover on the bottom
  cast(new THREE.BoxGeometry(24,1.6,22),c,C,[0,-32.2,-8]);boxM(-11,11,-33.9,-33,-18,2,"plate",c);
  bolts(c,[[-9.5,-34.2,-16.5],[-3.2,-34.2,-16.5],[3.2,-34.2,-16.5],[9.5,-34.2,-16.5],[-9.5,-34.2,0.5],[-3.2,-34.2,0.5],[3.2,-34.2,0.5],[9.5,-34.2,0.5]],"y",0.7,0.6);
  // drain plug (bottom) and fill plug (left side)
  bolts(c,[[20,-32.4,-22]],"y",1.2,1.2);bolts(c,[[-47.6,-11,-20]],"x",1.2,1.2);
  // front-face capscrews for the clutch housing; rear-face studs for the auxiliary section
  const ring=offsetPoly(CASE_OUT.slice(1,-1),3.2,false),F=[],Rr=[];ring.forEach((q,i)=>{if(i%6)return;if(!inCutF(q[0],q[1],25))F.push([q[0],q[1],25.4]);});
  bolts(c,F,"z",0.85,0.7);}

function buildShiftbar(g){
  const sh=rrectShape(-40,-20,40,28,3),gp=new THREE.ExtrudeGeometry(sh,{depth:2.2,bevelEnabled:true,bevelThickness:0.2,bevelSize:0.2,bevelSegments:1,curveSegments:8});gp.rotateX(-Math.PI/2);gp.translate(0,34.2,0);mesh(gp,"case",g);
  boxM(-30,30,36.6,41.5,-22,14,"case",g);[-14,0,14].forEach(x=>boxM(x-0.6,x+0.6,41.5,43,-20,12,"case",g));
  mesh(cylY(6.5,6,28),"case",g,[0,44.5,6]);mesh(cylY(7.4,1.2,28),"case",g,[0,47.6,6]);mesh(new THREE.ConeGeometry(4.6,5.5,24),"rubber",g,[0,50.9,6]);mesh(cylY(1.3,18,16),"shaft",g,[0,58,6]);mesh(cylY(0.8,2.4,10),"brass",g,[-20,42.6,-16]);
  
  const B=[];for(let x=-36;x<=36;x+=9){B.push([x,36.8,-26]);B.push([x,36.8,18]);}for(let z=-17;z<=10;z+=9){B.push([-38,36.8,z]);B.push([38,36.8,z]);}bolts(g,B,"y",0.85,0.7);
  const RX=[-7,0,7];RX.forEach(x=>mesh(cylZ(0.9,46,14),"shaft",g,[x,32.6,-4]));
  CLZ.forEach((z,i)=>{const x=RX[i];const f=mesh(new THREE.TorusGeometry(6.3,0.42,8,28,Math.PI),"shaft",g,[0,0,z]);
    boxM(-0.6,0.6,6.3,31.7,z-0.45,z+0.45,"shaft",g);boxM(Math.min(0,x)-0.6,Math.max(0,x)+0.6,31.5,33.2,z-0.45,z+0.45,"shaft",g);});}

function buildClutchHsg(g){
  // bell housing: flat rear plate on the case front, conical bell out to the engine flange
  const P=[[12,25.4],[38,25.4],[38,28],[45.5,40.5],[49,40.5],[49,43],[43.6,43],[43.6,41.6],[36.3,29.2],[12,29.2]].map(q=>new THREE.Vector2(q[0],q[1]));
  const geo=new THREE.LatheGeometry(P,72);geo.rotateX(Math.PI/2);cast(geo,g,CLIPF);
  // release bearing inspection opening cover (lower left) and engine flange capscrews
  boxM(-35,-29,-30,-24,30,37,"plate",g);
  const B=[];for(let i=0;i<14;i++){const q=i/14*TAU+0.11,x=46.3*Math.cos(q),y=46.3*Math.sin(q);if(!inCutF(x,y,43))B.push([x,y,43.4]);}bolts(g,B,"z",0.95,0.8);
  const B2=[];for(let i=0;i<10;i++){const q=i/10*TAU+0.2,x=34*Math.cos(q),y=31*Math.sin(q);if(!inCutF(x,y,29))B2.push([x,y,29.5]);}bolts(g,B2,"z",0.8,0.7);}

function buildInput(g){const rg=gearIn(g,20,5,DRZ,{bt:[16,0.6]},R=>R.md);addMarks(rg,20,1,R0.mdM,5,"front");
  mesh(cylZ(4.2,3),"gear",rg,[0,0,3.6]);mesh(cylZ(2.9,14.5),"shaft",rg,[0,0,9.8]);
  mesh(splineRing(10,0.6,0.01,17),"shaft",rg,[0,0,25.5]);
  bearing(g,[0,0,23],3.0,6.3,3.6);mesh(ringZ(3.6,9.6,2.0),"case",g,[0,0,26.1]);mesh(ringZ(3.0,3.7,1.2),"rubber",g,[0,0,27.4]);
  const B=[];for(let i=0;i<6;i++){const q=i/6*TAU+0.3;B.push([8*Math.cos(q),8*Math.sin(q),27.4]);}bolts(g,B,"z",0.8,0.7);}

function buildCS(g,side){const c=side<0?CSA:CSB,x=c[0],y=c[1],rg=new THREE.Group();rg.position.set(x,y,0);g.add(rg);rot(rg,side<0?R=>R.A:R=>R.B);
  mesh(cylZ(2.4,56,24),"shaft",rg,[0,0,-5.5]);
  const dg=gearIn(rg,32,5,DRZ,{bore:2.4,web:true,hub:5});addMarks(dg,32,1,side<0?R0.aM:R0.bM,5,"front");
  CSN.forEach((n,i)=>gearIn(rg,n,5,MSZ[i],{bore:2.4,web:true,hub:5}));
  if(side<0)gearIn(rg,RCS,5,RZ,{bore:2.4});else{const rr=new THREE.Group();rr.position.set(x,y,0);g.add(rr);gearIn(rr,RCS,5,RZ,{bore:2.4},R=>R.Brev);}
  bearing(g,[x,y,23],2.4,4.3,3.4);bearing(g,[x,y,-32],2.4,4.3,3.4);
  boxM(x-5.5,x+5.5,y-3,y+3,25.1,25.9,"plate",g);bolts(g,[[x,y,26.5]],"z",1.3,1.0);}

function buildIdler(g,side){const q=side<0?IL:IR,x=q[0],y=q[1];mesh(cylZ(1.5,10,16),"shaft",g,[x,y,-29.2]);
  const rg=new THREE.Group();rg.position.set(x,y,RZ);g.add(rg);rot(rg,side<0?R=>R.iL:R=>R.iR);gearGeos(RID,5,{bore:2.3}).forEach(q=>mesh(q,"gear",rg));
  mesh(ringZ(1.5,2.3,4.6),"brass",g,[x,y,RZ]);mesh(ringZ(1.5,3.4,0.5),"phos",g,[x,y,RZ-2.9]);
  mesh(ringZ(1.5,2.6,0.4),"bolt",g,[x,y,-24.3]);bolts(g,[[x,y,-23.6]],"z",1.4,1.0);}

function buildAuxDrive(g){gearIn(g,24,4,ADZ,{bore:3.6,web:true,hub:6},R=>R.ad);bearing(g,[0,0,-32],3.6,9.6,3.6);mesh(ringZ(3.6,6.2,1.2),"phos",g,[0,0,-34.1]);}

function buildMSShaft(g){mesh(splineRing(16,0.4,0.01,47),"shaft",g,[0,0,-11.5]);mesh(cylZ(2,3.2,20),"shaft",g,[0,0,13.6]);mesh(cylZ(2.4,3,20),"shaft",g,[0,0,-36.5]);}
function msGearCommon(g,N,z,fn,id){const Q=[],mk=()=>{const q=new THREE.Group();g.add(q);Q.push(q);return q;};
  // order onto the shaft (gears come on from the rear): front limit washer, front spacer, gear, rear spacer, rear limit washer
  mesh(ringZ(3.65,5.3,0.6),"phos",mk(),[0,0,z+2.85]);
  const s1=new THREE.Group();s1.position.z=z+1.8;mk().add(s1);mesh(splineRing(16,0.6,3.65,1.0),"phos",s1);rot(s1,fn);
  const rg=gearIn(mk(),N,5,z,{bt:[16,0.6],web:true,hub:6.4},fn);
  const s2=new THREE.Group();s2.position.z=z-1.8;mk().add(s2);mesh(splineRing(16,0.6,3.65,1.0),"phos",s2);rot(s2,fn);
  mesh(ringZ(3.65,5.3,0.6),"phos",mk(),[0,0,z-2.85]);if(id)SEQ[id]=Q;return rg;}
function buildMSGear(g,i){msGearCommon(g,MSN[i],MSZ[i],R=>R.ms[i],"g"+i);}
function buildRevGear(g){msGearCommon(g,RMS,RZ,R=>R.rev,"rev");}
function buildClutch(g,z){const c=new THREE.Group();c.position.z=z;g.add(c);
  mesh(ringZ(3.65,5.6,2.4),"shaft",c);mesh(ringZ(5.6,7.1,0.4),"shaft",c,[0,0,0.75]);mesh(ringZ(5.6,7.1,0.4),"shaft",c,[0,0,-0.75]);
  mesh(splineRing(16,0.6,3.65,0.5),"shaft",c,[0,0,1.2]);mesh(splineRing(16,0.6,3.65,0.5),"shaft",c,[0,0,-1.2]);}

const AUX_OUT=rrectShape(-38,-26,38,28,14).getPoints(10).map(v=>[v.x,v.y]).filter((q,i,A)=>{const r=A[(i+1)%A.length];return Math.hypot(q[0]-r[0],q[1]-r[1])>1e-3;});
function taper(geo,z0,z1,k){const p=geo.attributes.position;for(let i=0;i<p.count;i++){const z=p.getZ(i),t=Math.min(1,Math.max(0,(z0-z)/(z0-z1))),f=1-k*t;p.setXY(i,p.getX(i)*f,p.getY(i)*f);}p.needsUpdate=true;geo.computeVertexNormals();return geo;}
function buildAuxHousing(a){const C=CLIPA,inner=offsetPoly(AUX_OUT,2.6,true);
  // front flange matches the main case rear face
  const fr=shapeOf(CASE_OUT);fr.holes.push(pathOf(inner));cast(zext(fr,-36.6,-34.1),a,C);
  // body tapers toward the rear
  const body=shapeOf(AUX_OUT);body.holes.push(pathOf(inner));cast(taper(zext(body,-60,-36.6),-36.6,-60,0.12),a,C);
  [-46,-53].forEach(z=>{const f=1-0.12*((-36.6-z)/23.4);const rb=shapeOf(AUX_OUT.map(q=>[q[0]*f,q[1]*f]));rb.holes.push(pathOf(AUX_OUT.map(q=>[q[0]*f*0.985,q[1]*f*0.985])));cast(zext(rb,z-0.6,z+0.6,0.15),a,C);});
  // rear wall
  const rw=shapeOf(AUX_OUT.map(q=>[q[0]*0.88,q[1]*0.88]));hole(rw,0,0,6.5);hole(rw,-AX,0,4.2);hole(rw,AX,0,4.2);cast(zext(rw,-63,-60),a,C);
  [-AX,AX].forEach(x=>{mesh(ringZ(2.6,6.2,1.0),"plate",a,[x,0,-63.5]);bolts(a,[[x-4.4,4.4,-64.2],[x+4.4,4.4,-64.2],[x-4.4,-4.4,-64.2],[x+4.4,-4.4,-64.2]],"z",0.7,0.6);});
  cast(zext(circleShape(9.5,4.7),-66,-63,0.2),a,C);
  // flange capscrews
  const ring=offsetPoly(CASE_OUT.slice(1,-1),3.2,false),B=[];ring.forEach((q,i)=>{if(i%6)return;if(!inCutA(q[0],q[1]))B.push([q[0],q[1],-36.9]);});bolts(a,B,"z",0.85,0.7);}
function buildAuxCS(g,s){const x=s*AX,rg=new THREE.Group();rg.position.set(x,0,0);g.add(rg);rot(rg,s<0?R=>R.aA:R=>R.aB);
  mesh(cylZ(2.2,28.6,22),"shaft",rg,[0,0,-47.6]);gearIn(rg,20,4,ADZ,{bore:2.2});
  const sg=gearIn(rg,16,4,SPZ,{bore:2.2});addMarks(sg,16,1,s<0?R0.saM:R0.sbM,4,"aux");SPLITONLY.push(sg);
  const lg=gearIn(rg,12,5,LOZ,{bore:2.2});addMarks(lg,12,1,s<0?R0.aaM:R0.abM,5,"aux");
  bearing(g,[x,0,-32],2.2,4.0,3);bearing(g,[x,0,-61.5],2.2,4.0,3);}
function buildOutput(g){mesh(cylZ(3,34,28),"shaft",g,[0,0,-53]);mesh(splineRing(18,0.4,0.01,6),"shaft",g,[0,0,-73]);
  const rg=gearIn(g,32,5,LOZ,{bore:3,web:true,hub:5.6},R=>R.lo);addMarks(rg,32,1,R0.loM,5,"aux");bearing(g,[0,0,-61.5],3,6.3,3.6);}
function buildSynchro(g){const c=new THREE.Group();c.position.z=SYZ;g.add(c);mesh(ringZ(3.1,8.6,3.6),"gear",c);mesh(ringZ(6,8.3,1.0),"brass",c,[0,0,-2.3]);
  for(let i=0;i<6;i++){const q=i/6*TAU;mesh(cylZ(0.45,5.2,10),"shaft",c,[7.2*Math.cos(q),7.2*Math.sin(q),0.3]);}}
function buildSplitter(g){const rg=gearIn(g,28,4,SPZ,{bore:3.4,web:true,hub:5.6},R=>R.sp);addMarks(rg,28,1,R0.spM,4,"aux");buildClutch(g,SPCZ);}
function buildRangeCyl(g){const y=31.4;mesh(cylZ(5,12,32),"case",g,[-16,y,-50]);mesh(cylZ(5.6,1.2,32),"case",g,[-16,y,-43.4]);mesh(cylZ(5.6,1.2,32),"plate",g,[-16,y,-56.6]);
  boxM(-20,-12,25.8,27.2,-55,-45,"case",g);mesh(cylY(0.7,2.2,12),"brass",g,[-16,y+5.8,-46]);mesh(cylY(0.7,2.2,12),"brass",g,[-16,y+5.8,-54]);
  bolts(g,[[-19.6,y+3.6,-57.4],[-12.4,y+3.6,-57.4],[-19.6,y-3.6,-57.4],[-12.4,y-3.6,-57.4]],"z",0.6,0.5);}
function buildSplitCyl(g){mesh(cylZ(3.6,8,28),"case",g,[-30,30.4,-42]);boxM(-33,-27,26,27.2,-45,-39,"case",g);mesh(cylY(0.6,2,12),"brass",g,[-30,34.8,-42]);}
function buildYoke(g){mesh(cylZ(4.6,6,32),"gear",g,[0,0,-67]);mesh(cylZ(6.4,1.4,32),"gear",g,[0,0,-70.7]);
  boxM(3.4,5.6,-3.6,3.6,-71.4,-79,"gear",g);boxM(-5.6,-3.4,-3.6,3.6,-71.4,-79,"gear",g);
  const h=new THREE.CylinderGeometry(1.7,1.7,2.5,20);h.rotateZ(Math.PI/2);mesh(h,"rubber",g,[4.5,0,-76.4]);mesh(h,"rubber",g,[-4.5,0,-76.4]);}
function buildStraps(g){[-AX,AX].forEach(x=>{boxM(x-1.4,x+1.4,-9,9,-65.1,-64.3,"strap",g);bolts(g,[[x,-6.5,-65.5],[x,6.5,-65.5]],"z",0.8,0.7);});}

function buildModel(){CURP=null;caseGrp=new THREE.Group();ROOT.add(caseGrp);buildCase(caseGrp);
  let g;g=part("shiftbar");buildShiftbar(g);g=part("clutchhsg");buildClutchHsg(g);g=part("input");buildInput(g);
  g=part("csA");buildCS(g,-1);g=part("csB");buildCS(g,1);g=part("idlerL");buildIdler(g,-1);g=part("idlerR");buildIdler(g,1);
  g=part("auxdrive");buildAuxDrive(g);
  const ms=part("msAssy");buildMSShaft(ms);
  g=part("msKey",ms);boxM(-0.45,0.45,3.05,3.95,-34,12.5,"shaft",g);
  ["g0","g1","g2","g3"].forEach((id,i)=>{g=part(id,ms);buildMSGear(g,i);});g=part("rev",ms);buildRevGear(g);
  ["cl0","cl1","cl2"].forEach((id,i)=>{g=part(id,ms);buildClutch(g,CLZ[i]);});
  const ax=part("auxsec");buildAuxHousing(ax);
  g=part("yoke",ax);buildYoke(g);g=part("straps",ax);buildStraps(g);g=part("rangecyl",ax);buildRangeCyl(g);
  g=part("auxcsA",ax);buildAuxCS(g,-1);g=part("auxcsB",ax);buildAuxCS(g,1);
  g=part("synchro",ax);buildSynchro(g);g=part("output",ax);buildOutput(g);
  g=part("splitcyl",ax);buildSplitCyl(g);g=part("splitter",ax);buildSplitter(g);CURP=null;}
/* ---------- gear phases (tooth k at angle r + k*2pi/N) ---------- */
function meshR(rx,Nx,ax,ay,Ny,bx,by){const d=Math.atan2(by-ay,bx-ax);const px=frac(Nx*(d-rx)/TAU);return d+Math.PI-TAU*(0.5-px)/Ny;}
function nearest(r,N,dir){const p=TAU/N;return ((Math.round((dir-r)/p)%N)+N)%N;}
let spin=0;
function phases(){const pmd=TAU/20,R={};R.md=Math.atan2(CSA[1],CSA[0])-pmd/2+spin;
  R.A=meshR(R.md,20,0,0,32,CSA[0],CSA[1]);R.B=meshR(R.md,20,0,0,32,CSB[0],CSB[1]);
  R.ms=MSN.map((n,i)=>meshR(R.A,CSN[i],CSA[0],CSA[1],n,0,0));
  R.iL=meshR(R.A,RCS,CSA[0],CSA[1],RID,IL[0],IL[1]);
  R.rev=meshR(R.iL,RID,IL[0],IL[1],RMS,0,0);
  R.iR=meshR(R.rev,RMS,0,0,RID,IR[0],IR[1]);R.Brev=meshR(R.iR,RID,IR[0],IR[1],RCS,CSB[0],CSB[1]);
  R.aA=0;R.lo=meshR(R.aA,12,-AX,0,32,0,0);R.aB=meshR(R.lo,32,0,0,12,AX,0);
  R.ad=meshR(R.aA,20,-AX,0,24,0,0);R.sp=meshR(R.aA,16,-AX,0,28,0,0);return R;}
const R0=(function(){spin=0;const R=phases();const p32=TAU/32;
  return {mdM:new Set([0,1,10,11]),aM:new Set([nearest(R.A,32,Math.atan2(-CSA[1],-CSA[0]))]),bM:new Set([nearest(R.B,32,Math.atan2(-CSB[1],-CSB[0]))]),
    loM:(function(){const s=new Set();[Math.PI,0].forEach(d=>{const p=TAU/32;s.add(nearest(R.lo,32,d-p/2));s.add(nearest(R.lo,32,d+p/2));});return s;})(),
    aaM:new Set([nearest(R.aA,12,0)]),abM:new Set([nearest(R.aB,12,Math.PI)]),
    spM:(function(){const s=new Set();[Math.PI,0].forEach(d=>{const p=TAU/28;s.add(nearest(R.sp,28,d-p/2));s.add(nearest(R.sp,28,d+p/2));});return s;})(),
    saM:new Set([nearest(R.aA,16,0)]),sbM:new Set([nearest(meshR(R.sp,28,0,0,16,AX,0),16,Math.PI)])};})();
const split=()=>MODEL!==10;
const NAMES=()=>MODEL===10?{g:["4th","3rd","2nd","1st"],c:["4th–5th","2nd–3rd","1st–reverse"]}:{g:["3rd","2nd","1st","LO"],c:["3rd–4th","1st–2nd","LO–reverse"]};
function partList(){const N=NAMES();const P=[
  {id:"shiftbar",nm:"Shift bar housing",g:"main",out:[0,40,0],an:[24,46,-4]},
  {id:"clutchhsg",nm:"Clutch housing",g:"main",out:[0,0,40],an:[0,38,36]},
  {id:"input",nm:"Input shaft and main drive gear",g:"main",out:[0,0,50],an:[0,-12,30]},
  {id:"csA",nm:"Left countershaft",g:"main",out:[-16,52,0],an:[CSA[0],24,6]},
  {id:"csB",nm:"Right countershaft",g:"main",out:[16,52,0],an:[CSB[0],24,6]},
  {id:"idlerL",nm:"Left reverse idler",g:"main",out:[-14,-34,0],an:[IL[0],-28,RZ]},
  {id:"idlerR",nm:"Right reverse idler",g:"main",out:[14,-34,0],an:[IR[0],-28,RZ]},
  {id:"auxdrive",nm:"Auxiliary drive gear",g:"main",out:[0,0,-34],an:[0,-18,ADZ]},
  {id:"msAssy",nm:"Mainshaft assembly",g:"main",out:[0,56,0],an:[0,24,-8]},
  {id:"msKey",nm:"Mainshaft key",g:"ms",out:[0,14,0],an:[0,7,-10]},
  {id:"g0",nm:N.g[0]+" gear, limit washer and spacer",g:"ms",out:[0,0,-48],an:[0,15,MSZ[0]]},
  {id:"g1",nm:N.g[1]+" gear, limit washer and spacer",g:"ms",out:[0,0,-48],an:[0,17,MSZ[1]]},
  {id:"g2",nm:N.g[2]+" gear, limit washer and spacer",g:"ms",out:[0,0,-48],an:[0,19,MSZ[2]]},
  {id:"g3",nm:N.g[3]+" gear, limit washer and spacer",g:"ms",out:[0,0,-48],an:[0,21,MSZ[3]]},
  {id:"rev",nm:"Reverse gear, limit washer and spacer",g:"ms",out:[0,0,-48],an:[0,22,RZ]},
  {id:"cl0",nm:N.c[0]+" sliding clutch",g:"ms",out:[0,0,34],an:[0,-11,CLZ[0]]},
  {id:"cl1",nm:N.c[1]+" sliding clutch",g:"ms",out:[0,0,-48],an:[0,-11,CLZ[1]]},
  {id:"cl2",nm:N.c[2]+" sliding clutch",g:"ms",out:[0,0,-48],an:[0,-11,CLZ[2]]},
  {id:"auxsec",nm:"Auxiliary section",g:"main",out:[0,0,-56],an:[0,40,-56]},
  {id:"yoke",nm:"Output yoke and nut",g:"aux",out:[0,0,-24],an:[0,-10,-76]},
  {id:"straps",nm:"Countershaft retaining straps",g:"aux",out:[0,0,-16],an:[AX,-12,-65]},
  {id:"rangecyl",nm:"Range cylinder",g:"aux",out:[0,22,0],an:[-16,41,-50]},
  {id:"auxcsA",nm:"Left auxiliary countershaft",g:"aux",out:[-26,10,0],an:[-AX,10,-48]},
  {id:"auxcsB",nm:"Right auxiliary countershaft",g:"aux",out:[26,10,0],an:[AX,10,-48]},
  {id:"synchro",nm:"Range synchronizer",g:"aux",out:[0,26,0],an:[0,12,SYZ]},
  {id:"output",nm:"Output shaft and LO range gear",g:"aux",out:[0,0,-36],an:[0,-20,LOZ]}];
  if(split()){P.push({id:"splitcyl",nm:"Splitter cylinder",g:"aux",out:[0,20,0],an:[-30,38,-40]});
    P.push({id:"splitter",nm:"Splitter gear and sliding clutch",g:"aux",out:[0,30,0],an:[0,18,SPZ]});}
  return P;}
let PARTS=[],PM={};
/* part state: pose vector, visibility, animation */
let S={};
function initState(){PARTS=partList();PM={};S={};PARTS.forEach(p=>{PM[p.id]=p;S[p.id]={v:[0,0,0],vis:1,fv:[0,0,0],fvis:1,t0:0,d:0};});
  S.straps.v=PM.straps.out.slice();S.straps.fv=PM.straps.out.slice();S.straps.vis=0;S.straps.fvis=0;
  FLAGS={front:false,aux:false,spin:false};}
let FLAGS={};
function target(id,t,delay,instant){const s=S[id];if(!s)return;const now=performance.now(),cur=pose(id,now);
  let v,vis;if(t==="in"){v=[0,0,0];vis=1;}else if(t==="out"){v=PM[id].out.slice();vis=0;}else{v=t.slice();vis=1;}
  if(instant||reduce){s.v=v;s.vis=vis;s.fv=v;s.fvis=vis;s.t0=0;s.d=0;return;}
  s.fv=cur.v;s.fvis=cur.a;s.v=v;s.vis=vis;s.t0=now;s.d=delay||0;s.dur=SEQ[id]?3200:DUR;dirty=true;}
const DUR=1400;const ease=u=>u<0?0:u>1?1:u*u*(3-2*u);
function pose(id,now){const s=S[id];if(!s)return {v:[0,0,0],a:0,moving:false};const D=s.dur||DUR,u=s.t0?ease((now-s.t0-s.d)/D):1;
  const v=[0,1,2].map(i=>s.fv[i]+(s.v[i]-s.fv[i])*u);let a=s.fvis+(s.vis-s.fvis)*u;
  if(s.vis===0&&s.fvis===1)a=1-ease(Math.max(0,(u-0.35)/0.65));
  if(SEQ[id]&&s.vis===1&&s.fvis===0)a=Math.min(1,u*5);
  return {v,a,moving:s.t0&&(now-s.t0-s.d)<D};}

const reduce=false;
const MSKIDS=["msKey","g0","g1","g2","g3","rev","cl0","cl1","cl2"];
const AUXKIDS=["yoke","straps","rangecyl","auxcsA","auxcsB","synchro","output","splitcyl","splitter"];
const FRONT=["shiftbar","clutchhsg","input","csA","csB","idlerL","idlerR","auxdrive"];
function setPart(id,v,a,foc){const G=G3[id];if(!G)return;
  G.grp.visible=a>0.02;if(v)G.grp.position.set(v[0],v[1],v[2]);
  if(v&&SEQ[id]&&PM[id]){const oz=PM[id].out[2],t=oz?Math.min(1,Math.max(0,1-v[2]/oz)):1;G.grp.position.z=0;
    SEQ[id].forEach((q,k)=>{q.position.z=oz*(1-ease((t-k*0.18)/0.28));});}
  if(!G.grp.visible)return;const fk=(foc?1:0)+"|"+(+a.toFixed(3));if(G.f===fk)return;G.f=fk;
  const tr=a<0.995;G.mats.forEach(m=>{if(m.transparent!==tr){m.transparent=tr;m.needsUpdate=true;}m.opacity=a;m.depthWrite=!tr;
    if(!m.userData.mark)m.emissive.copy(foc?actColor:blackColor).multiplyScalar(foc?0.32:0);});}
let VIEW="case";
/** Pose every part for the current time and view; returns the labels to show ([id, name, model-frame point]). */
function draw(now){
  const R=phases();ROTS.forEach(r=>{r.g.rotation.z=r.fn(R);});
  MARKS.forEach(m=>{m.mesh.visible=m.flag==="front"?!!FLAGS.front:!!FLAGS.aux;});
  SPLITONLY.forEach(g=>{g.visible=split();});
  let anyMove=false;const P={};Object.keys(G3).forEach(id=>{const q=pose(id,now);P[id]=q;if(q.moving)anyMove=true;});
  const z3=[0,0,0],labs=[];
  const want=(id,base)=>{if(FOCUS.has(id)&&PM[id]){const q=P[id];if(q.a*(base?base.a:1)>0.3){const b=base?base.v:z3;labs.push([id,PM[id].nm,[PM[id].an[0]+q.v[0]+b[0],PM[id].an[1]+q.v[1]+b[1],(PM[id].an[2]+q.v[2]+b[2])*ZS]]);}}};
  if(VIEW==="case"){caseGrp.visible=true;
    FRONT.forEach(id=>{setPart(id,P[id].v,P[id].a,FOCUS.has(id));want(id);});
    const mb=P.msAssy,ab=P.auxsec;
    setPart("msAssy",mb.v,mb.a,FOCUS.has("msAssy"));setPart("auxsec",ab.v,ab.a,FOCUS.has("auxsec"));
    MSKIDS.forEach(id=>setPart(id,P[id].v,P[id].a*mb.a,FOCUS.has(id)||FOCUS.has("msAssy")));
    AUXKIDS.forEach(id=>setPart(id,P[id].v,P[id].a*ab.a,FOCUS.has(id)));
    want("msAssy");want("auxsec");MSKIDS.forEach(id=>want(id,mb));AUXKIDS.forEach(id=>want(id,ab));}
  else{caseGrp.visible=false;FRONT.forEach(id=>setPart(id,null,0,false));
    const ms=VIEW==="ms";setPart("msAssy",z3,ms?1:0,false);setPart("auxsec",z3,ms?0:1,false);
    MSKIDS.forEach(id=>setPart(id,P[id].v,ms?P[id].a:0,FOCUS.has(id)));AUXKIDS.forEach(id=>setPart(id,P[id].v,ms?0:P[id].a,FOCUS.has(id)));
    (ms?MSKIDS:AUXKIDS).forEach(id=>want(id));
    if(ms)labs.push(["__pilot","Pilot end (front)",[0,8,19*ZS]]);}
  const tm=/mark|Time /.test(STEPS[cur].t);
  if(tm&&FLAGS.front&&VIEW==="case")labs.push(["__mk","Timing marks (orange)",[8,-18,(DRZ+4)*ZS]]);
  if(tm&&FLAGS.aux&&VIEW==="aux")labs.push(["__mka","Timing marks (orange)",[-6,-30,-37*ZS]]);
  return {moving:anyMove,labs};}

/* ---------- disassembly steps ---------- */
const MC=(q,opts,ok,why)=>({type:"mc",q,opts,ok,why});
function buildSteps(){const N=NAMES(),sp=split(),S_=[];
  const D=(t,body,ref,view,set,task,focus,stagger)=>S_.push({ph:"D",t,body,ref,view,set:set||{},task,focus,stagger});
  const m=MODEL;
  D("Clean and mount the transmission",["Drain the oil and clean the outside of the case.","Mount the transmission on a stand or bench.","As parts come off, lay them on a clean bench in the same order they were removed."],"TRSM0670, General precautions","case",{},{type:"chk",items:["Oil drained","Exterior cleaned","Clean bench space ready for parts in removal order"]},[]);
  D("Remove the shift bar housing",["Put the shift bar housing in neutral.","Remove the capscrews.","Jar the housing to break the gasket seal, then lift it off. Check the roll pin."],"RTX-16710C manual, Shift bar housing removal","case",{shiftbar:"out"});
  D("Remove the output yoke",["Lock the transmission by engaging two mainshaft gears at once.","Turn out the output nut and pull the yoke."],"RTOF-11610 manual, Removal of companion flange","case",{yoke:"out"},MC("How do you keep the output shaft from turning while you break the yoke nut loose?",["Engage two mainshaft gears at the same time to lock the transmission","Hold the yoke with a pry bar against the case","Let the impact wrench do it with the transmission in neutral"],0,"Engaging two gears at once locks the gear train, so the nut can be turned without damaging the yoke or case."));
  D("Install the countershaft retaining straps",["Remove the auxiliary countershaft rear bearing covers.","Install the retaining straps across the auxiliary countershafts with capscrews, hand tight only.","The straps keep the auxiliary countershafts in time while the section is off the case."],"RTX-16710C manual, Auxiliary section removal","case",{straps:"in"},MC("Why do the straps go on before the auxiliary section comes off?",["They hold the auxiliary countershafts in place so they stay in time","They are lifting points for the hoist","They lock the range cylinder in LO"],0,"The auxiliary countershafts can drop and move out of time without the straps."),["straps"]);
  D("Remove the auxiliary section",["Remove the capscrews that hold the auxiliary section to the main case.","Thread puller screws into the tapped holes in the flange and tighten them evenly to break the seal.","Support the section with a hoist and hanger bracket, or a steel bar through the yoke, and slide it straight back off the dowel pins."],"TRSM0550, Auxiliary section removal","case",{auxsec:"out"},null,["auxsec"]);
  D("Remove the clutch housing",["Remove the clutch release parts.","Remove the nuts and capscrews, then jar the housing loose with a rubber mallet."],"RTOF-11610 manual, Removal of clutch housing","case",{clutchhsg:"out"});
  D("Remove the range cylinder"+(sp?" and splitter cylinder":""),["With the auxiliary section on the bench, remove the range cylinder cover, piston nut and yoke bolts, then the piston.",sp?"Remove the splitter cylinder the same way.":"Inspect the O-rings."],"RTX-16710C manual, Range cylinder","aux",sp?{rangecyl:"out",splitcyl:"out"}:{rangecyl:"out"});
  D("Remove the auxiliary countershafts",["Remove the retaining straps.","Drive the output shaft forward with a soft bar and maul to free the countershaft bearings.","Lift out both auxiliary countershafts and mark them left and right."],"RTX-16710C manual, Auxiliary countershaft removal","aux",{straps:"out",auxcsA:"out",auxcsB:"out"});
  if(sp)D("Remove the splitter gear and splitter clutch",["Remove the splitter sliding clutch and the splitter gear from the front of the auxiliary mainshaft.","Keep the parts in order for inspection."],"TRSM0670, Auxiliary section bench service","aux",{splitter:"out"});
  D("Remove the range synchronizer",["Pull the high-range sliding clutch off the LO-range synchronizer pins.","Cover the synchronizer with a rag first. The springs are under load and can fly out."],"RTX-16710C manual, Synchronizer","aux",{synchro:"out"});
  D("Remove the output shaft and LO range gear",["Drive the output shaft out through the rear bearing.","Remove the rear cover, bearing cups and spacer, then press the shaft out of the LO range gear."],"RTX-16710C manual, Output shaft","aux",{output:"out"});
  D("Remove the auxiliary drive gear",["Back in the main case: remove the snap ring at the rear of the mainshaft.","Remove the bearing retainer capscrews and pull the auxiliary drive gear assembly with puller screws."],"RTOF-11610 manual, Front section disassembly","case",{auxdrive:"out"});
  D("Remove the reverse idlers",["Turn out the stop nut on the front of each idler shaft and remove the washer.","Remove the pipe plug at the rear of the shaft, thread a slide hammer (1/2-13) into the shaft and pull it out of the case bore.","Remove the thrust washer and idler gear as the shaft comes out. Check the needle bearings for wear."],"RTOF-11610 manual, Reverse idler removal","case",{idlerL:"out",idlerR:"out"});
  D("Remove the countershaft bearings",["Remove the snap ring at the rear of each countershaft and the front bearing retainer plate.","Drive the countershaft rearward, then forward, to unseat and pull the front bearing.","To get the mainshaft out, only the right countershaft bearings must come out. Move the right countershaft against the case wall."],"RTOF-11610 manual, Countershaft bearing removal","case",{csB:[3,0,0]},null,["csB"]);
  D("Remove the mainshaft",["Block the right countershaft against the case wall.","Pull the mainshaft rearward to free its pilot from the main drive gear pocket.","Tilt the front up and lift it out. The reverse gear is loose and can fall."],"RTOF-11610 manual, Mainshaft removal","case",{msAssy:"out"},MC("Why must the right countershaft be against the case wall before the mainshaft comes out?",["So the mainshaft gears clear the countershaft gears","So the countershaft bearings don't fall out","So the timing marks stay lined up"],0,"With the countershaft pushed aside, the mainshaft gears can lift past the countershaft gears."),["msAssy","csB"]);
  D("Remove the input shaft and main drive gear",["Remove the front bearing cover.","Remove the input shaft, bearing and main drive gear from the front of the case."],"RTOF-11610 manual, Front section disassembly","case",{input:"out"});
  D("Remove the countershafts",["Move each countershaft rearward, pull the front out of its bore, swing it to the center and lift it out.","Mark them L and R."],"RTOF-11610 manual, Countershaft removal","case",{csA:"out",csB:"out"});
  D("Disassemble the mainshaft",["Remove the front sliding clutch and the snap ring at the rear.","Remove the reverse gear and spacer, then pull the key out of the keyway.","Turn each limit washer to line its splines up with the shaft and slide off the washer, gear and spacer one gear at a time.","Keep each gear's limit washer and spacer with that gear."],"RTOF-11610 manual, Mainshaft disassembly","ms",{cl0:"out",rev:"out",msKey:"out",cl2:"out",g3:"out",g2:"out",cl1:"out",g1:"out",g0:"out"},null,null,true);
  return S_;}
let STEPS=[],cur=0;
function applySet(set,instant,stagger){let i=0;Object.keys(set).forEach(id=>{if(id==="__front"){FLAGS.front=true;return;}if(id==="__aux"){FLAGS.aux=true;return;}if(id==="__spin")return;
    if(!S[id])return;target(id,set[id],stagger?i*320:0,instant);i++;});}
function goto(i,instant){spin=0;initState();
  for(let j=0;j<i;j++)applySet(STEPS[j].set,true);
  cur=i;const st=STEPS[i];applySet(st.set,!!instant,!!st.stagger);
  FOCUS=new Set(st.focus||Object.keys(st.set).filter(k=>k.indexOf("__")!==0));
  VIEW=st.view==="ins"?"case":st.view;}

// ---------- build ----------
const outer=new THREE.Group();outer.name="roadranger";
ROOT=new THREE.Group();ROOT.scale.z=ZS;outer.add(ROOT);
outer.scale.setScalar(RR_SCALE);outer.rotation.y=Math.PI/2; // model +z (front) -> truck +x
initClips();baseMats();
if(opts.envMap)Object.values(BASE).forEach(m=>{m.envMap=opts.envMap;m.envMapIntensity=0.6;});
initState();buildModel();STEPS=buildSteps();goto(0,true);
const VIEWS={case:{t:[0,-2,-18],yaw:-1.0,pitch:0.36,dist:300,name:"Full transmission"},
  ms:{t:[0,0,-11],yaw:-1.12,pitch:0.32,dist:165,name:"Mainshaft on the bench"},
  aux:{t:[0,-2,-52],yaw:-0.62,pitch:0.5,dist:235,name:"Auxiliary section on the bench"}};
const v=new THREE.Vector3();
return {
  root: outer,
  steps: () => STEPS,
  step: () => cur,
  go: (i, instant) => { goto(Math.max(0, Math.min(STEPS.length - 1, i)), instant); dirty = true; },
  spin: (da) => { spin += da; },
  view: () => VIEW,
  viewName: () => VIEWS[VIEW].name,
  /** Camera for the current view: [position, target] in world space (call after the root is placed). */
  camera(){const g=VIEWS[VIEW];outer.updateMatrixWorld(true);
    const t=new THREE.Vector3(g.t[0],g.t[1],g.t[2]*ZS),p=new THREE.Vector3(g.t[0]-g.dist*Math.sin(g.yaw)*Math.cos(g.pitch),g.t[1]+g.dist*Math.sin(g.pitch),g.t[2]*ZS+g.dist*Math.cos(g.yaw)*Math.cos(g.pitch));
    return [p.applyMatrix4(outer.matrixWorld),t.applyMatrix4(outer.matrixWorld)];},
  /** Move the cutaway planes with the model (after it is placed on the bench). */
  place(){outer.updateMatrixWorld(true);CLIP0F.forEach((p,i)=>CLIPF[i].copy(p).applyMatrix4(outer.matrixWorld));CLIP0A.forEach((p,i)=>CLIPA[i].copy(p).applyMatrix4(outer.matrixWorld));},
  frame(now){const r=draw(now);return {moving:r.moving,labels:r.labs.map(([id,nm,p])=>[id,nm,v.set(p[0],p[1],p[2]).applyMatrix4(outer.matrixWorld).clone()])};},
};
}
