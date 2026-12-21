import {mesh} from './mesh.js';
// Kestrel 04, a high-wing utility twin with a glazed flight deck and twin-boom tail.
export function buildKestrel(){
  const m=mesh(), orange=[233,85,39],cream=[244,223,173], dark=[42,60,62],glass=[49,103,117];
  const sections=[[-7,.52,.62],[-4,1.05,1.05],[-1,1.55,1.48],[2,1.53,1.57],[4.4,1.17,1.17],[5.6,.42,.57]];
  const ring=([z,w,h])=>[[-w*.68,-h,z],[w*.68,-h,z],[w,-.2,z],[w*.77,h*.71,z],[w*.46,h,z],[-w*.46,h,z],[-w*.77,h*.71,z],[-w,-.2,z]];
  for(let k=1;k<sections.length;k++){
    const a=ring(sections[k-1]),b=ring(sections[k]);
    for(let i=0;i<8;i++){const j=(i+1)%8; m.quad(a[i],a[j],b[j],b[i],k>=4&&i>=2&&i<=6?glass:i===0?dark:i===1||i===7?orange:cream,.84+.13*Math.sin(i));}
  }
  const cap=ring(sections[0]);for(let i=1;i<7;i++)m.tri(cap[0],cap[i],cap[i+1],orange);
  for(const sign of [-1,1]){
    function wing(a,b,front,back,col){
      const p=[a*sign,1.18,front],q=[b*sign,1.55,front-.82],r=[b*sign,1.49,back+.35],s=[a*sign,1.08,back];
      m.quad(p,q,r,s,col);m.quad(s,r,[r[0],r[1]-.31,r[2]],[s[0],s[1]-.38,s[2]],col,.57);
    }
    wing(.75,8.55,2.1,-1.65,cream);wing(8.55,10.55,1.28,-1.30,orange);
    m.box(sign*4.5,.84,.35,.83,.74,2.26,orange);m.box(sign*4.5,.85,2.77,.71,.61,.27,dark);
    m.box(sign*4.5,.9,3.15,2.2,.075,.07,dark);
    m.box(sign*4.5,.65,-4.2,.32,.35,3.6,cream);
    const x=sign*4.5;
    m.quad([x,.6,-8.2],[x,3.35,-8.2],[x,3.35,-7.05],[x,.6,-5.4],orange);
    m.quad([x,.61,-8.24],[x,1.2,-8.24],[x,1.2,-5.85],[x,.61,-5.39],cream);
    m.box(sign*6.7,1.55,0,.29,.06,1.35,orange);
  }
  m.box(0,1.18,-7.48,4.76,.15,.79,cream);
  return m.data;
}
