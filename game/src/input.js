export function flightControls(canvas,action){
  const held=new Set();let stick=null,release=false;
  const clear=()=>{held.clear();stick=null;release=false;};
  window.addEventListener('blur',()=>{clear();action('pauseOnly');});
  const commands={KeyC:'camera',KeyP:'pause',Escape:'pause',KeyR:'restart',Enter:'confirm',KeyH:'help',KeyM:'sound'};
  window.addEventListener('keydown',e=>{
    if(commands[e.code] || /^(Arrow|Space)/.test(e.code))e.preventDefault();
    held.add(e.code);if(!e.repeat){if(e.code==='Space')release=true;if(commands[e.code])action(commands[e.code]);}
  });
  window.addEventListener('keyup',e=>held.delete(e.code));
  canvas.addEventListener('pointerdown',e=>{canvas.setPointerCapture(e.pointerId);stick={x:e.clientX,y:e.clientY,roll:0,pitch:0};});
  canvas.addEventListener('pointermove',e=>{if(stick){stick.roll=(e.clientX-stick.x)/95;stick.pitch=(e.clientY-stick.y)/80;}});
  canvas.addEventListener('lostpointercapture',()=>stick=null);
  canvas.addEventListener('wheel',e=>{e.preventDefault();action(e.deltaY<0?'more':'less');},{passive:false});
  canvas.addEventListener('dblclick',()=>{release=true;});
  const any=(...codes)=>Number(codes.some(c=>held.has(c)));
  const bound=v=>Math.max(-1,Math.min(1,v));
  return ()=>{const i={roll:bound(any('KeyD','ArrowRight')-any('KeyA','ArrowLeft')+(stick?.roll||0)),
    pitch:bound(any('ArrowDown','KeyS')-any('ArrowUp','KeyW')+(stick?.pitch||0)),
    power:any('ShiftLeft','ShiftRight','Equal')-any('ControlLeft','ControlRight','Minus'),
    yaw:any('KeyE')-any('KeyQ'),release};release=false;return i;};
}