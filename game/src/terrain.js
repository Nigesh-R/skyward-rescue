// Morrow Basin uses metres throughout. The lake surface and runway share the collision mesh.
export const water = 36;
export const strip = { x: 0, start: 5600, end: 6350, width: 68, level: 54 };
export const axis = z => 135 * Math.sin(z / 950);
const fract = n => n - Math.floor(n);
export const hash = (x,z) => fract(Math.sin(x*127.1+z*311.7)*43758.5453);
export function elevation(x,z) {
  const d = Math.abs(x-axis(z));
  const shelf = Math.max(0, d-435);
  const ridge = .40 + .22*Math.sin(z*.0021+x*.0015)+.15*Math.cos(z*.0041-x*.0028);
  const peaks = 210*Math.abs(Math.sin(z*.0023+x*.0028)) + 120*Math.sin(x*.005);
  const relief = shelf*ridge + Math.min(1,shelf/650)*peaks;
  const lakebed = 15+18*Math.sin(z*.0011)+12*Math.sin(x*.004+z*.0018)+d*.038;
  const headwall=Math.max(0,1-Math.abs(z-8600)/1600)*(1350+500*Math.cos(x*.0024)+280*Math.sin(x*.006-z*.003));
  const natural = Math.min(2450,lakebed+relief+headwall);
  const shoulder = Math.max(0,1-Math.max(Math.abs(x)-75,strip.start-z,z-strip.end,0)/210);
  return natural*(1-shoulder)+strip.level*shoulder;
}
export function ground(x,z) { return Math.max(water,elevation(x,z)); }
