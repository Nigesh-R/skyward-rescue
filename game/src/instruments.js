// Mechanical faces remain legible in low light and supplement the digital landing instruments.
export function flightInstruments(canvas){
  const c=canvas.getContext('2d');
  function dial(x,label,ticks,value,unit){
    const y=53,r=44;
    c.fillStyle='#495b5b';c.beginPath();c.arc(x,y,r+4,0,Math.PI*2);c.fill();
    c.fillStyle='#12292e';c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();
    for(let j=0;j<=20;j++){
      const a=2.36+j*.2355,u=Math.cos(a),v=Math.sin(a);
      c.strokeStyle=j>16?'#e5a47e':'#b9cbb8';c.lineWidth=j%5===0?2:1;c.beginPath();c.moveTo(x+u*(r-3),y+v*(r-3));c.lineTo(x+u*(r-(j%5===0?12:7)),y+v*(r-(j%5===0?12:7)));c.stroke();
    }
    c.fillStyle='#e6e6c9';c.textAlign='center';c.font='bold 9px monospace';c.fillText(label,x,y-10);c.font='11px monospace';c.fillText(ticks,x,y+21);
    const a=2.36+4.71*Math.max(0,Math.min(1,value));c.strokeStyle='#f7af6d';c.lineWidth=3;c.beginPath();c.moveTo(x,y);c.lineTo(x+32*Math.cos(a),y+32*Math.sin(a));c.stroke();c.fillStyle='#b5c4b7';c.beginPath();c.arc(x,y,4,0,7);c.fill();
    c.font='8px monospace';c.fillText(unit,x,y+33);
  }
  return s=>{c.clearRect(0,0,314,110);dial(51,'AIR SPEED',Math.round(s.speed*1.944),s.speed*1.944/180,'KNOTS');
    dial(157,'VERTICAL',Math.round(s.vertical*197),.5+s.vertical/20,'FT/MIN');dial(263,'BANK',Math.round(s.bank*57.3)+'°',.5+s.bank/2,'DEG');};
}
