// Test-only driver brain, injected into the page by bot.mjs. It reads game state and returns which keys to hold;
// it never moves the player or changes game state itself.
window.__bot=(()=>{
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const pos=()=>ride?ride.g.position:player.position,head=()=>ride?ride.a:angle;
const nearestPad=(x,z)=>{let b=0,d=1e9;pads.forEach((p,i)=>{const q=Math.hypot(p[0]-x,p[1]-z);if(q<d){d=q;b=i}});return b};
function bfs(a,b){const prev=new Map([[a,null]]),q=[a];for(let n=0;n<q.length;n++)for(const [i,j] of links){const o=i===q[n]?j:j===q[n]?i:null;if(o!==null&&!prev.has(o)){prev.set(o,q[n]);q.push(o)}}const r=[];for(let n=b;n!=null;n=prev.get(n))r.unshift(n);return r}
function clear(x0,z0,x1,z1,mode){const L=Math.hypot(x1-x0,z1-z0),n=Math.ceil(L/4);for(let i=1;i<=n;i++){const x=x0+(x1-x0)*i/n,z=z0+(z1-z0)*i/n,y=surface(x,z);if(mode==='car'&&(y<1.4||blocked(x,z,y,1.0)))return false;if(mode==='boat'&&y>=1.4)return false;if(mode==='foot'&&blocked(x,z,Math.max(y,0),.4))return false}return true}
let plan=null,planKey='',revUntil=0,state={},segA=null,hist=[];
function route(tx,tz,mode){const p=pos();if(mode!=='car'||clear(p.x,p.z,tx,tz,mode))return [[tx,tz]];const a=nearestPad(p.x,p.z),b=nearestPad(tx,tz);const r=bfs(a,b).map(i=>pads[i]);
 if(r.length>1){const [x0,z0]=r[0],[x1,z1]=r[1];if(((p.x-x0)*(x1-x0)+(p.z-z0)*(z1-z0))>0&&clear(p.x,p.z,x1,z1,'car'))r.shift()}
 return [...r.map(q=>[q[0],q[1]]),[tx,tz]]}
function hazard(p,h,sp){const A=window.ambientParts;if(!A)return null;const fx=Math.sin(h),fz=Math.cos(h);
 for(const t of A.traffic){const rx=t.mesh.position.x-p.x,rz=t.mesh.position.z-p.z,ah=rx*fx+rz*fz,lat=Math.abs(rx*fz-rz*fx);if(ah>0&&ah<8+sp*.6&&lat<3.4)return 'traffic'}
 for(const t of A.peds){if(t.down>0)continue;const rx=t.mesh.position.x-p.x,rz=t.mesh.position.z-p.z,ah=rx*fx+rz*fz,lat=Math.abs(rx*fz-rz*fx);if(ah>0&&ah<6+sp*.5&&lat<2.5)return 'ped'}
 let pick=null,bl=1e9;for(const q of A.signals){const P=pads[q.from],B=pads[q.to],L=Math.hypot(B[0]-P[0],B[1]-P[1]),dx=(B[0]-P[0])/L,dz=(B[1]-P[1])/L,rx=B[0]-p.x,rz=B[1]-p.z,along=rx*dx+rz*dz,lat=Math.abs(rx*dz-rz*dx);
  if(lat<9&&fx*dx+fz*dz>.6&&along>22&&along<22+6+sp*.9&&lat<bl){bl=lat;pick=[q,along]}}
 if(pick){const [q,along]=pick,st=A.lightAt(q.to,q.from);if(st==='red'||st==='amber'&&along-22>sp*.5)return 'light-'+st}return null}
function drive(tx,tz,o={}){const p=pos(),mode=o.mode||(ride?(ride.kind==='boat'?'boat':ride.kind==='plane'?'plane':'car'):'foot'),key=mode+Math.round(tx)+','+Math.round(tz);
 if(planKey!==key){plan=route(tx,tz,mode==='plane'?'boat':mode);planKey=key;segA=[p.x,p.z]}
 while(plan.length>1&&Math.hypot(plan[0][0]-p.x,plan[0][1]-p.z)<14){segA=plan.shift()}
 let [wx,wz]=plan[0];if(segA&&mode==='car'){const ax=segA[0],az=segA[1],L=Math.hypot(wx-ax,wz-az);if(L>20){const ux=(wx-ax)/L,uz=(wz-az)/L,t=Math.max(0,(p.x-ax)*ux+(p.z-az)*uz),k=Math.min(L,t+18);wx=ax+ux*k;wz=az+uz*k}}
 const err=wrap(Math.atan2(wx-p.x,wz-p.z)-head()),sp=ride?ride.speed:0,d=Math.hypot(tx-p.x,tz-p.z),hold=new Set(),why=[];
 const rev=elapsed<revUntil;let s=rev?-1:1;
 if(Math.abs(err)>.06)hold.add((err>0)===(s>0)?'a':'d');
 if(rev){hold.add('s');return {hold,why:['reversing'],d}}
 let want=o.speed??(mode==='foot'?99:40);if(Math.abs(err)>.5&&mode!=='foot'&&mode!=='plane')want=Math.min(want,9);
 if(o.stopAt&&d<o.stopAt+Math.abs(sp)*.35)want=0;
 if(mode==='car'&&!o.reckless){const hz=hazard(p,head(),Math.abs(sp));if(hz){want=0;why.push(hz)}}
 if(mode==='foot'){if(want>0)hold.add('w')}else if(Math.abs(sp)<want-1)hold.add('w');else if(want===0&&Math.abs(sp)>.6)hold.add(' ');
 hist.push([elapsed,p.x,p.z]);while(hist.length&&elapsed-hist[0][0]>2.5)hist.shift();const h0=hist[0];
 if(hold.has('w')&&h0&&elapsed-h0[0]>2.3&&Math.hypot(p.x-h0[1],p.z-h0[2])<2){hist=[];revUntil=elapsed+(mode==='foot'?0:1.4);why.push('STUCK');if(mode==='foot')state.side=elapsed+1.5}
 if(mode==='foot'&&state.side>elapsed){hold.delete('d');hold.add('a')}
 return {hold,why,d}}
const txt=id=>document.getElementById(id)?.textContent||'';
function snap(){const p=pos(),A=window.ambientParts,a=missions.active;const st=a?missions.steps(a.id)[a.step]:null;
 return {t:+elapsed.toFixed(1),ride:ride?.kind||'foot',x:Math.round(p.x),y:+p.y.toFixed(1),z:Math.round(p.z),sp:ride?+(ride.speed*2.24).toFixed(0):0,act:a&&{id:a.id,step:a.step,n:a.steps,t:a.t},st:st&&{x:Math.round(st.x),z:Math.round(st.z),y:st.y,r:st.r,stop:!!st.stop,any:!!st.any,dump:!!st.dump,land:!!st.land,label:st.label},
  big:txt('big'),obj:txt('obj').slice(0,140),heat:A?.heat.level,cop:A?.cop?.visible?Math.round(A.cop.position.distanceTo(p)):null,cash:missions.save.cash,errs:bootErrors.length,near:typeof near!=='undefined'&&near?near.kind:null,board:!document.getElementById('board')?.hidden}}
return {drive,snap,state,reset(){plan=null;planKey='';hist=[]}}})();'bot ready'
