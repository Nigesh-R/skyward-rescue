export function mesh(){
  const data=[];
  function tri(a,b,c,color,light=1){
    for(const p of [a,b,c])data.push(...p,...color.map(v=>v*light/255));
  }
  function quad(a,b,c,d,col,k=1){tri(a,b,c,col,k);tri(a,c,d,col,k);}
  function box(x,y,z,w,h,l,c){
    const a=[x-w,y-h,z-l],b=[x+w,y-h,z-l],d=[x-w,y+h,z-l],e=[x+w,y+h,z-l];
    const f=[x-w,y-h,z+l],g=[x+w,y-h,z+l],j=[x-w,y+h,z+l],k=[x+w,y+h,z+l];
    quad(d,e,k,j,c,1.12);quad(a,b,e,d,c,.81);quad(f,g,k,j,c,.9);quad(a,d,j,f,c,1);quad(b,e,k,g,c,.73);quad(a,b,g,f,c,.6);
  }
  return {data,tri,quad,box};
}
