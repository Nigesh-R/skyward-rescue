import { valleyWind } from './weather.js';
import { ground, strip } from './terrain.js';
export const legs = [
  {name:'Find the signal', area:'LARKSPUR NARROWS', x:0,y:210,z:1000, radius:88, brief:'Fly through the locator ring to acquire the distress signal.'},
  {name:'Deliver the kit', area:'GLASSWATER LAKE', x:115,y:145,z:2850,radius:100, brief:'Press Space inside the amber drop zone to release medical supplies.'},
  {name:'Line up on final', area:'MORROW STATION', x:0,y:132,z:4750,radius:85, brief:'Cross the approach ring and reduce throttle for runway 36.'},
  {name:'Land at Morrow', area:'RUNWAY 36',x:0,y:54,z:5760,radius:0, brief:'Touch down on the strip below 45 m/s. Keep wings level and sink below 4 m/s.'}
];
export const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
export function dispatch(start=0) {
  const z=[0,1850,4100][start];
  return {x:[0,95,0][start],y:[212,148,136][start],z,heading:0,bank:0,pitch:0,speed:58,throttle:.60,
    fuel:100,damage:0,score:0,leg:start,start,elapsed:0,vertical:0,wind:valleyWind(0,z,0,0),result:'',notice:'',noticeTime:0,drop:false,parcels:[]};
}
function message(s,msg){s.notice=msg;s.noticeTime=3;}
export function advance(s,i,dt){
  if(s.result)return;
  s.elapsed+=dt; s.noticeTime=Math.max(0,s.noticeTime-dt);
  s.throttle=clamp(s.throttle+i.power*dt*.4,0,1);
  if(!s.fuel)s.throttle=0;
  s.wind=valleyWind(s.x,s.z,s.y-ground(s.x,s.z),s.elapsed);
  const authority=clamp(s.speed/45,.32,1);
  s.bank+=(i.roll*.98+s.wind.roll-s.bank)*dt*2.8*authority;
  s.pitch+=(i.pitch*.36-s.pitch)*dt*1.8*authority;
  s.heading+=(Math.tan(s.bank)*9.81/Math.max(20,s.speed)+i.yaw*.29*authority)*dt;
  const trim=26+s.throttle*56-s.damage*.06;
  s.speed=clamp(s.speed+((trim-s.speed)*.22-9.81*Math.sin(s.pitch))*dt,17,96);
  const sink=Math.max(0,36-s.speed)*.52+(1-Math.cos(s.bank))*3;
  s.vertical+=(s.speed*Math.sin(s.pitch)-sink+s.wind.lift-s.vertical)*Math.min(1,dt*2.3);
  s.x+=(Math.sin(s.heading)*s.speed+s.wind.east)*dt;s.z+=(Math.cos(s.heading)*s.speed+s.wind.north)*dt;s.y+=s.vertical*dt;
  s.fuel=Math.max(0,s.fuel-(.07+.19*s.throttle)*dt);
  for(const p of s.parcels){p.v-=9.81*dt;p.y=Math.max(ground(p.x,p.z)+2,p.y+p.v*dt);}
  const g=legs[s.leg], distance=Math.hypot(s.x-g.x,s.z-g.z,s.y-g.y);
  if(s.leg<3 && distance<g.radius && (s.leg!==1 || i.release)){
    if(s.leg===1)s.parcels.push({x:s.x,y:s.y,z:s.z,v:0});
    s.score+=Math.round(400+2*(g.radius-distance));s.leg++;
    message(s,['Signal acquired','Medical kit delivered','Cleared to land'][s.leg-1]);
  }else if(i.release && s.leg===1)message(s,'Hold release until inside the drop zone');
  const floor=ground(s.x,s.z)+2;
  if(s.y<=floor){
    const runway=Math.abs(s.x)<strip.width/2 && s.z>=strip.start && s.z<=strip.end;
    const aligned=Math.cos(s.heading)>.96;
    if(runway && s.leg===3 && aligned && s.speed<45 && s.vertical>-4 && Math.abs(s.bank)<.15){
      const lateralDrift=Math.abs(Math.sin(s.heading)*s.speed+s.wind.east);
      const quality=Math.max(0,100-Math.max(0,-s.vertical)*9-Math.abs(s.x)*.62
        -Math.abs(s.bank)*100-lateralDrift*3-Math.abs(s.speed-39)*1.4);
      s.landingGrade=quality>=88?'A':quality>=74?'B':quality>=58?'C':'D';
      s.landingDrift=lateralDrift;
      s.y=floor;s.touchdownSpeed=s.speed;s.touchdownSink=-s.vertical;s.result='Crew recovered';s.score+=Math.round(1000+s.fuel+100-s.damage+5*quality);return;
    }
    if(s.vertical < -8 || s.speed>65 || s.damage>65 || floor<39){s.damage=100;s.result=runway?'Hard landing':floor<39?'Ditched in lake':'Terrain impact';return;}
    s.damage+=35;s.y=floor+3;s.vertical=4;s.pitch=.09;message(s,'Airframe struck terrain');
  }
  if(Math.abs(s.x)>8000 || Math.abs(s.z-3000)>12000)s.result='Outside search sector';
}