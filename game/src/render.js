import {buildBasin} from './landscape.js';
import {buildKestrel} from './aircraft.js';
import {legs} from './flight.js';
import {mesh} from './mesh.js';
function signalRing(radius,drop){
  const m=mesh(),col=drop?[255,177,59]:[255,133,63],p=(r,t)=>[r*Math.cos(t),r*Math.sin(t),0];
  for(let i=0;i<64;i++){
    const a=i*Math.PI/32,b=a+Math.PI/32*.96;
    m.quad(p(radius,a),p(radius,b),p(radius-3.6,b),p(radius-3.6,a),col);
    if(i%8===0)m.quad(p(radius+1,a),p(radius+1,b),p(radius+7,b),p(radius+7,a),[255,231,167]);
  }
  return m.data;
}
export function basinRenderer(canvas){
  const gl=canvas.getContext('webgl',{alpha:true,antialias:true});
  if(!gl)throw Error('3D graphics unavailable. Enable hardware acceleration or WebGL in this browser.');
  const pr=gl.createProgram();
  function shader(type,source){
    const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
    gl.attachShader(pr,s);
  }
  shader(gl.VERTEX_SHADER,`attribute vec3 point,color;
  uniform vec3 origin,rotation,eye,look; uniform vec2 lens; varying vec3 tint;
  vec2 turn(vec2 p,float a){float c=cos(a),s=sin(a);return vec2(c*p.x-s*p.y,s*p.x+c*p.y);}
  void main(){
    vec3 p=point;p.xy=turn(p.xy,-rotation.z);p.zy=turn(p.zy,rotation.y);p.zx=turn(p.zx,rotation.x);
    p+=origin-eye;p.zx=turn(p.zx,-look.x);p.zy=turn(p.zy,-look.y);p.xy=turn(p.xy,look.z);
    gl_Position=vec4(p.x*lens.x,p.y*lens.y,p.z*1.00006-1.,p.z);
    float fog=1.-exp(-max(0.,p.z)*.000145);
    tint=mix(color,vec3(.83,.76,.72),fog);
  }`);
  shader(gl.FRAGMENT_SHADER,`precision mediump float; varying vec3 tint; void main(){gl_FragColor=vec4(tint,1.);}`);
  gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(pr));gl.useProgram(pr);
  const pos=gl.getAttribLocation(pr,'point'),color=gl.getAttribLocation(pr,'color');
  gl.enableVertexAttribArray(pos);gl.enableVertexAttribArray(color);gl.enable(gl.DEPTH_TEST);
  const uni=Object.fromEntries(['origin','rotation','eye','look','lens'].map(n=>[n,gl.getUniformLocation(pr,n)]));
  function upload(data){const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW);return {buf,n:data.length/6};}
  const land=upload(buildBasin()),plane=upload(buildKestrel()),rings=legs.slice(0,3).map((g,i)=>upload(signalRing(g.radius,i===1)));
  const parcel=mesh(); parcel.box(0,0,0,1.8,1.3,1.8,[240,130,58]);const kit=upload(parcel.data);
  function draw(model,x=0,y=0,z=0,hd=0,pt=0,bk=0){
    gl.uniform3f(uni.origin,x,y,z);gl.uniform3f(uni.rotation,hd,pt,bk);
    gl.bindBuffer(gl.ARRAY_BUFFER,model.buf);gl.vertexAttribPointer(pos,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(color,3,gl.FLOAT,false,24,12);
    gl.drawArrays(gl.TRIANGLES,0,model.n);
  }
  return (s,cockpit)=>{
    const w=canvas.clientWidth,h=canvas.clientHeight,d=Math.min(devicePixelRatio,1.5);
    if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);}
    gl.viewport(0,0,canvas.width,canvas.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    const back=cockpit?-3:33,lookPitch=cockpit?s.pitch-.025:-.09+s.pitch*.58;
    gl.uniform3f(uni.eye,s.x-back*Math.sin(s.heading)+(cockpit?0:4.2*Math.cos(s.heading)),s.y+(cockpit?1.4:13),s.z-back*Math.cos(s.heading)-(cockpit?0:4.2*Math.sin(s.heading)));
    gl.uniform3f(uni.look,s.heading-(cockpit?0:.115),lookPitch,cockpit?s.bank:s.bank*.30);gl.uniform2f(uni.lens,1.45*h/w,1.45);
    draw(land);const target=legs[s.leg];if(s.leg<3)draw(rings[s.leg],target.x,target.y,target.z);
    for(const p of s.parcels)draw(kit,p.x,p.y,p.z);
    if(!cockpit)draw(plane,s.x,s.y,s.z,s.heading,s.pitch,s.bank);
    document.body.style.setProperty('--horizon',(49+lookPitch*72)+'%');
  };
}

