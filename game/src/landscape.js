import { mesh } from './mesh.js';
import { elevation, hash, water, strip } from './terrain.js';
export function buildBasin(){
  const m=mesh(),cell=115;
  function vertex(i,j){
    const x=(i+.55*(hash(i,j)-.5))*cell,z=(j+.55*(hash(j,i+37)-.5))*cell;
    return [x,elevation(x,z),z];
  }
  function face(a,b,c,i,j){
    const y=(a[1]+b[1]+c[1])/3, u=b.map((v,k)=>v-a[k]),v=c.map((n,k)=>n-a[k]);
    const nx=u[1]*v[2]-u[2]*v[1],ny=u[2]*v[0]-u[0]*v[2],nz=u[0]*v[1]-u[1]*v[0];
    const slope=Math.hypot(nx,nz)/Math.abs(ny), detail=hash(i,j);
    const snow=y>640+150*Math.sin(i*.31+j*.24)+slope*290;
    const col=snow?[234,223,209]:y>520||slope>.78?[110,112,122]:y>280?[92,116,113]:y<52?[132,150,128]:[89,129,113];
    m.tri(a,b,c,col,Math.max(.59,Math.min(1.23, .96+.40*nx/ny+.17*nz/ny+.07*detail)));
  }
  for(let i=-68;i<68;i++)for(let j=-73;j<118;j++){
    const a=vertex(i,j),b=vertex(i+1,j),c=vertex(i+1,j+1),d=vertex(i,j+1);
    face(a,b,c,i,j);face(a,c,d,i+1,j);
  }
  for(let i=0;i<16500;i++){
    const x=(hash(i,12)-.5)*6800,z=hash(i,13)*12200-2300,y=elevation(x,z);
    if(y<water+7 || y>550 || (Math.abs(x)<65 && z>5350 && z<6500))continue;
    const h=8+hash(i,44)*17,r=h*.23,top=[x,y+h,z];
    m.tri([x-r,y-3,z-r],[x+r,y-3,z-r],top,[40,80,74]);m.tri([x+r,y-3,z-r],[x,y-3,z+r],top,[32,66,67]);m.tri([x,y-3,z+r],[x-r,y-3,z-r],top,[59,96,82]);
  }
  m.quad([-8100,water,-8400],[8100,water,-8400],[8100,water,13700],[-8100,water,13700],[54,130,145]);
  for(let i=0;i<1800;i++){
    const x=(hash(i,78)-.5)*1500,z=hash(i,79)*10500-1800;
    if(elevation(x,z)>water-1)continue;
    m.tri([x-19,water+.4,z],[x+26,water+.4,z+2],[x+8,water+.4,z+3],[94,165,171]);
  }
  const level=strip.level+1;
  m.box(0,level,5975,34,.4,375,[51,66,69]);
  for(const x of [-32,32])m.box(x,level+1,5975,.5,.1,370,[230,218,181]);
  for(let z=5615;z<6340;z+=40)m.box(0,level+1,z,1,.15,8,[232,218,182]);
  for(const x of [-21,-15,-9,9,15,21])m.box(x,level+1,5620,1.6,.1,9,[240,232,204]);
  function shelter(x,z,c){
    const y=elevation(x,z);m.box(x,y+5,z,11,5,15,[201,185,148]);m.box(x,y+11,z,13,1.4,17,c);
    m.box(x,y+4,z-15.1,5,4,.3,[56,70,69]);
  }
  shelter(69,5680,[174,81,51]);shelter(99,5690,[132,84,62]);shelter(67,5760,[143,89,62]);
  // Floating aid station and its moored marker at Glasswater.
  m.box(150,water+2,2850,19,2,13,[143,99,64]);m.box(150,water+7,2850,7,4,6,[235,199,141]);
  m.box(150,water+12,2850,9,1,8,[208,83,43]);return m.data;
}
