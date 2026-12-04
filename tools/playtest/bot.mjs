// Plays jobs with real key and mouse events: `CDP_HTTP=http://127.0.0.1:PORT node bot.mjs taxi-0-3 boat ...`.
// Writes a log to $LOG (default /tmp/playtest-log.txt). MAXMIN caps each job in real minutes.
import {connect} from './cdp.mjs';import fs from 'fs';import {fileURLToPath} from 'url';
const LOG=process.env.LOG||'/tmp/playtest-log.txt';
const log=(...a)=>{fs.appendFileSync(LOG,new Date().toISOString().slice(11,19)+' '+a.map(x=>typeof x==='string'?x:JSON.stringify(x)).join(' ')+'\n')};
const c=await connect();const sleep=ms=>new Promise(r=>setTimeout(r,ms));
await c.ev(fs.readFileSync(fileURLToPath(new URL('./ctl.js',import.meta.url)),'utf8'));
let held=new Set();
async function apply(want){for(const k of held)if(!want.has(k)){await c.kd(k,'keyUp');held.delete(k)}for(const k of want)if(!held.has(k)){await c.kd(k,'keyDown');held.add(k)}}
async function tap(k){await apply(new Set());await c.kd(k,'keyDown');await sleep(260);await c.kd(k,'keyUp');await sleep(400)}
const S=()=>c.ev(`(()=>{const s=__bot.snap();s.veh=vehicles.map(v=>[v.kind,Math.round(v.g.position.x),Math.round(v.g.position.z)]);s.goal=typeof goal!=='undefined'?goal:null;s.region=region;return s})()`);
const D=(x,z,o={})=>c.ev(`(()=>{const r=__bot.drive(${x},${z},${JSON.stringify(o)});return {hold:[...r.hold],why:r.why,d:r.d}})()`);
async function startJob(id){await apply(new Set());if(!(await S()).board)await tap('o');await sleep(800);
 const rect=await c.ev(`(()=>{const i=missions.list.indexOf(${JSON.stringify(id)});const d=[...document.querySelectorAll('#board .job')][i];if(!d)return null;const b=d.querySelector('button');b.scrollIntoView({block:'center'});const q=b.getBoundingClientRect();return [q.x+q.width/2,q.y+q.height/2]})()`);
 if(!rect){log('ERR no board job',id);return false}await sleep(300);await c.click(rect[0],rect[1]);await sleep(1200);const s=await S();
 if(s.board)await tap('o');log('START',id,'active=',s.act);return s.act?.id===id}
const need={haul:'utility',boat:'boat',flight:'plane',altitude:'plane',sights:'foot'};const needOf=id=>need[id]??'car';
async function getVehicle(s,kind){
 if(kind==='foot'){if(s.ride!=='foot'){if(Math.abs(s.sp)>2)return {hold:[' ']};return {tap:'e'}}return null}
 if(s.ride===kind)return null;
 const v=s.veh.filter(v=>v[0]===kind).map(v=>[...v,Math.hypot(v[1]-s.x,v[2]-s.z)]).sort((a,b)=>a[3]-b[3])[0];
 if(s.ride!=='foot'){if(s.ride==='car'&&v[3]>45)return await D(v[1],v[2],{stopAt:30});if(Math.abs(s.sp)>2)return {hold:[' ']};return {tap:'e'}}
 if(s.near===kind)return {tap:'e'};
 return await D(v[1],v[2])}
// Signal geometry for Wait for green: the nearest road into a district centre, approached from its far end.
const SIG=`(()=>{const p=ride.g.position;let best=null;for(const q of ambientParts.signals){const P=pads[q.from],B=pads[q.to];const L=Math.hypot(B[0]-P[0],B[1]-P[1]),dx=(B[0]-P[0])/L,dz=(B[1]-P[1])/L;const sx=B[0]-dx*60,sz=B[1]-dz*60,d=Math.hypot(sx-p.x,sz-p.z);if(!best||d<best.d)best={d,to:B,from:[sx,sz]}}return best})()`;
async function policy(id,s){const st=s.st;const g=await getVehicle(s,needOf(id));if(g)return g;
 if(st.any){
  if(id==='speed'||(id==='brake'&&s.act.step===0)){const t=await c.ev(`pads[${[1,0,4,5,2,3][s.region]}]`);return await D(t[0],t[1],{speed:99})}
  if(id==='altitude'){if(s.act.step===0)return {hold:['w',...(s.sp>25?['r']:[])]};return s.y>2.6?{hold:['f',...(s.sp>45?[' ']:[])]}:{hold:[' ']}}
  if(id==='tour'){if(s.goal===null)return {tap:'j'};const [x,z]=await c.ev(`pads[${s.goal}]`);return await D(x,z)}
  if(id==='getaway'||id==='most-wanted'){if(s.act.step===0){const t=await c.ev(`(()=>{const p=ride.g.position;let b=null,d=1e9;for(const t of ambientParts.traffic){const q=t.mesh.position.distanceTo(p);if(q<d){d=q;b=t.mesh.position}}return [b.x,b.z]})()`);return await D(t[0],t[1],{reckless:true,speed:99})}
   // Flee carefully: obey the road but don't stop for lights, and steer to the pad farthest from the police car.
   const t=await c.ev(`(()=>{const c=ambientParts.cop.position;let b=0,d=-1;pads.forEach((p,i)=>{const q=Math.hypot(p[0]-c.x,p[1]-c.z);if(q>d){d=q;b=i}});return pads[b]})()`);return await D(t[0],t[1],{speed:99})}
  if(id==='red-light'){if(!__s.sig)__s.sig=await c.ev(SIG);const g=__s.sig;if(s.act.step===0&&Math.hypot(g.from[0]-s.x,g.from[1]-s.z)>12&&!__s.lined)return await D(g.from[0],g.from[1],{stopAt:4});__s.lined=true;return await D(g.to[0],g.to[1])}
  return {hold:[]}}
 if(s.ride==='plane'){const r=await D(st.x,st.z,{mode:'plane'});const h=r.hold.filter(k=>k==='a'||k==='d');
  if(st.y!=null){h.push('w');if(s.y<st.y-1.5&&s.sp>25)h.push('r');if(s.y>st.y+1.5)h.push('f')}
  else if(st.land&&s.y<3&&r.d>st.r*.5){if(s.sp<25)h.push('w');else h.push(' ')}
  else if(st.land){if(r.d>70){h.push('w');if(s.y>14)h.push('f');else if(s.y<8&&s.sp>25)h.push('r')}else{h.push('f');if(s.sp>30)h.push(' ')}}
  else{h.push('w');if(s.y<20&&s.sp>25)h.push('r')}return {hold:h,why:r.why}}
 if(st.dump&&Math.hypot(st.x-s.x,st.z-s.z)<st.r*.7&&Math.abs(s.sp)<2)return {tap:'g'};
 return await D(st.x,st.z,{stopAt:st.stop||st.dump?Math.max(1,st.r*.45):0})}
let __s={};
for(const id of process.argv.slice(2)){
 __s={};let s=await S();if(!s.act||s.act.id!==id){if(!await startJob(id)){log('FAILED TO START',id);continue}}
 await c.ev('__bot.reset()');let lastStep=-1,lastBig='',lastHeat=0,lastLog=0,t0=Date.now(),why={};const cash0=s.cash;
 while(true){s=await S();if(!s.act||s.act.id!==id){log('END',id,'big="'+s.big+'"','cash',cash0,'→',s.cash,'whys',why);break}
  if(s.act.step!==lastStep){log('step',s.act.step+1+'/'+s.act.n,s.st.label,'@',[s.x,s.y,s.z],'ride',s.ride);lastStep=s.act.step}
  if(s.big&&s.big!==lastBig)log('SHOUT',s.big);lastBig=s.big;if(s.heat!==lastHeat){log('heat',lastHeat,'→',s.heat);lastHeat=s.heat}
  if(s.errs)log('PAGE ERRORS',await c.ev('JSON.stringify(bootErrors)'));
  const p=await policy(id,s);for(const w of p.why||[]){why[w]=(why[w]||0)+1;if(w==='STUCK')log('STUCK at',[s.x,s.y,s.z],s.ride,'sp',s.sp)}
  if(p.tap)await tap(p.tap);else await apply(new Set(p.hold||[]));
  if(Date.now()-lastLog>20000){lastLog=Date.now();log('…',{x:s.x,y:s.y,z:s.z,ride:s.ride,sp:s.sp,step:s.act.step,obj:s.obj})}
  if(Date.now()-t0>(+process.env.MAXMIN||8)*60000){log('TIMEOUT',id);break}
  await sleep(110)}
 await apply(new Set());await sleep(1500)}
log('DONE');c.close();process.exit(0)
