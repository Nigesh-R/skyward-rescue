import {flightInstruments} from './instruments.js';
import {dispatch,advance,legs,clamp} from './flight.js';
import {flightControls} from './input.js';
import {basinRenderer} from './render.js';
const el=id=>document.getElementById(id);
let sortie=0,s=dispatch(),mode='menu',cockpit=false,previous='fly',audio=null,tone=null,mute=true,best=0;
try{best=Number(localStorage.getItem('morrow-best'))||0;}catch{}
const names=['Full rescue sortie','Lake supply run','Runway qualification'];
function panel(){
  el('panel').hidden=mode==='fly';document.body.classList.toggle('hiddenHud',mode!=='fly');
  const menu=mode==='menu',end=mode==='end',help=mode==='help';
  el('eyebrow').textContent=menu?'FIELD OPERATIONS   /   MORROW BASIN':end?'AFTER FLIGHT REPORT':help?'KESTREL 04   /   PILOT HANDBOOK':'FLIGHT HOLD';
  el('title').textContent=menu?'Skyward Rescue':end?s.result:help?'Flight controls':'Sortie paused';
  el('description').textContent=menu?'A distress signal echoes across Glasswater Lake. Fly the narrows, drop a medical kit and bring your crew home. Choose your point of departure.':end?
    (s.result==='Crew recovered'?'Landing grade '+s.landingGrade+' · '+Math.round(s.touchdownSpeed*1.944)+' kt · '+s.touchdownSink.toFixed(1)+' m/s sink · '+s.landingDrift.toFixed(1)+' m/s drift\n':'')+'Sortie score '+s.score+'  ·  Best '+best+'\nFuel remaining '+Math.round(s.fuel)+'%  ·  Airframe '+Math.round(100-s.damage)+'%':help?
    'S / ↓ pull up    ·    W / ↑ nose down\nA / D or ← / → bank    ·    Q / E yaw\nShift / Ctrl or + / − adjust throttle\nDrag to steer    ·    Scroll to adjust throttle\nSpace or double click releases supplies\nC camera    ·    P pause    ·    R dispatch again':'Your aircraft and mission clock are on hold.';
  el('choices').replaceChildren();
  if(menu)names.forEach((n,j)=>{const b=document.createElement('button');b.className='choice'+(j===sortie?' selected':'');b.textContent=n;b.onclick=()=>{sortie=j;s=dispatch(j);panel();};el('choices').append(b);});
  el('launch').textContent=menu?'Launch sortie  ↗':end?'Return to dispatch':help?'Close handbook':'Resume flight';
}
function act(a){
  if(a==='confirm'){
    if(mode==='menu'){s=dispatch(sortie);mode='fly';}else if(mode==='end'){mode='menu';s=dispatch(sortie);}else if(mode==='help')mode=previous;else if(mode==='pause')mode='fly';
  }else if(a==='camera')cockpit=!cockpit;
  else if(a==='restart'){s=dispatch(sortie);mode='menu';}
  else if(a==='pauseOnly' && mode==='fly')mode='pause';
  else if(a==='pause'){if(mode==='fly')mode='pause';else if(mode==='pause')mode='fly';else if(mode==='help')mode=previous;}
  else if(a==='help'){if(mode==='help')mode=previous;else{previous=mode;mode='help';}}
  else if(a==='sound'){
    if(!audio){audio=new AudioContext();tone=audio.createOscillator();tone.type='sawtooth';const filter=audio.createBiquadFilter();filter.frequency.value=210;
      const gain=audio.createGain();gain.gain.value=.036;tone.connect(filter).connect(gain).connect(audio.destination);tone.start();}
    mute=!mute;if(mute)audio.suspend();else audio.resume();
  }else if(mode==='fly' && (a==='more'||a==='less'))s.throttle=clamp(s.throttle+(a==='more'?.04:-.04),0,1);
  el('cam').textContent=cockpit?'C · Chase':'C · Cockpit';el('sound').textContent=mute?'M · Audio off':'M · Audio on';
  document.body.classList.toggle('inside',cockpit);panel();
}
for(const [id,a] of Object.entries({launch:'confirm',cam:'camera',help:'help',pause:'pause',sound:'sound'}))el(id).onclick=()=>act(a);
const read=flightControls(el('scene'),act);
let render;
try{render=basinRenderer(el('scene'));}catch(e){el('title').textContent='Flight deck offline';el('description').textContent=e.message;throw e;}
const gauges=flightInstruments(el('gauges'));
function hud(){if(cockpit)gauges(s);
  const g=legs[s.leg],hdg=Math.round(s.heading*180/Math.PI+3600)%360;
  el('heading').textContent=String((hdg+360)%360||360).padStart(3,'0')+'°';
  el('leg').textContent='RESCUE   /   '+String(s.leg+1).padStart(2,'0')+' OF 04';el('objective').textContent=g.name;el('guide').textContent=g.brief;
  [...document.querySelectorAll('.route i')].forEach((n,i)=>n.className=i===s.leg?'active':i<s.leg&&i>=s.start?'done':'');
  const bearing=Math.atan2(g.x-s.x,g.z-s.z)-s.heading;
  el('area').textContent=g.area;el('range').textContent=(Math.hypot(s.x-g.x,s.z-g.z)/1000).toFixed(2)+' KM  '+(Math.cos(bearing)<0?'TURN BACK':Math.sin(bearing)>.1?'↗':Math.sin(bearing)<-.1?'↖':'↑');
  el('speed').textContent=Math.round(s.speed*1.944);el('alt').textContent=Math.round(s.y*3.281);el('power').textContent=Math.round(s.throttle*100);
  const cross=s.wind.east*Math.cos(s.heading)-s.wind.north*Math.sin(s.heading);
  el('wind').textContent='X-WIND '+(cross>=0?'→ ':'← ')+Math.abs(cross*1.944).toFixed(0)+' KT';
  el('fuel').textContent=Math.ceil(s.fuel)+'%';el('hull').textContent=Math.round(100-s.damage)+'%';el('score').textContent=String(s.score).padStart(5,'0')+' PTS';
  el('notice').textContent=mode==='fly'?(s.noticeTime?s.notice:s.speed<35?'STALL · Increase power':s.leg===1&&Math.hypot(s.x-g.x,s.z-g.z,s.y-g.y)<g.radius?'DROP NOW · Space':''):'';
}
panel();let last=performance.now(),acc=0,nextHud=0;
function frame(now){
  const dt=Math.min(.15,(now-last)/1000);last=now;
  if(mode==='fly'){
    acc+=dt;
    while(acc>=1/60 && !s.result){advance(s,read(),1/60);acc-=1/60;}
    if(s.result){mode='end';best=Math.max(best,s.score);try{localStorage.setItem('morrow-best',best);}catch{}panel();}
  }else acc=0;
  if(tone&&!mute)tone.frequency.setTargetAtTime(mode==='fly'?32+s.throttle*42:25,audio.currentTime,.2);
  render(s,cockpit);if(now>=nextHud){hud();nextHud=now+80;}requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

