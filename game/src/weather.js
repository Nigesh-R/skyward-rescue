// Wind is deterministic in simulation time and strengthens near the valley walls.
export function valleyWind(x,z,altitude,time){
  const ridge=Math.min(1,Math.abs(x)/850);
  const lee=.35+ridge+Math.max(0,altitude-220)/650;
  const wave=time*.57+z*.006;
  return {
    east: Math.sin(z*.0016)*3.1+Math.sin(time*.16)*1.7,
    north: -1.8+Math.cos(z*.0011+time*.12)*1.5,
    lift: lee*(Math.sin(wave)*1.4+Math.cos(wave*2.7+x*.022)*.65),
    roll: lee*(Math.sin(wave*2+x*.013)*.048+Math.cos(time*5.2)*.019),
  };
}
