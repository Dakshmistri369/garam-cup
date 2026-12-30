// UVs are in the original studio atlases. Model space is Y-up, in jar heights.
import {BufferGeometry, Float32BufferAttribute, Vector3} from './three.core.min.js'
const {sin,cos,PI,pow,abs,sqrt,exp}=Math
const sq=x=>x*x
const sgnpow=(x,f)=>Math.sign(x)*pow(abs(x),f)
export function surface(cols,rows,get){
  const verts=[],tex=[],faces=[]
  for(let i=0;i<=rows;i++)for(let j=0;j<=cols;j++){
    const [x,y,z,u,v]=get(j/cols,i/rows,i,j)
    verts.push(x,y,z);tex.push(u,v)
    if(i && j){
      const d=i*(cols+1)+j, a=d-cols-2
      faces.push(a,d-1,d, a,d,a+1)
    }
  }
  const geo=new BufferGeometry()
  geo.setAttribute('position',new Float32BufferAttribute(verts,3))
  geo.setAttribute('uv',new Float32BufferAttribute(tex,2))
  geo.setIndex(faces);geo.computeVertexNormals()
  return geo
}
const profile=[[195,1],[196,58],[198,98],[200,110],[204,145],[209,170],[213,180],[220,189],[232,197],[248,203],[275,211],[306,218],[338,222],[365,223],[371,222],[376,212],[380,214],[384,221],[391,225],[402,226],[417,225],[437,222],[467,213],[491,207],[518,202],[538,202],[558,205],[580,210],[620,222],[660,234],[700,244],[745,254],[800,263],[855,268],[905,271],[945,271],[998,270],[1040,266],[1085,259],[1130,250],[1162,240],[1183,230],[1194,219],[1200,205],[1204,183],[1206,130],[1207,75],[1207,1]]
export function jar(){
  return surface(144,profile.length-1,(u,v,i)=>{
    const [y,r]=profile[i],phi=(u-.5)*2*PI, power=y<388?.93:.77
    const x=sgnpow(sin(phi),power)*r,z=sgnpow(cos(phi),power)*r*(y<388?.89:.79)
    // Extend the shoulders around the sides while keeping the front print square.
    const tx=cos(phi)>=0?x:x*(.87+.13*abs(sin(phi)))
    return [x/1012,(701-y)/1012,z/1012,(335.7+tx*.994)/1254,(y+.5)/1254]
  })
}
export function mug(){
  // Convex ceramic walls, flat elliptical surface and a recessed handle.
  return surface(124,114,(u,v)=>{
    const x=201+976*u,y=8+873*v
    const az=(x-575)/365, h=(y-180)/675
    const top=1-sq(az)-sq((y-180)/162)
    const lip=.248+(.069*(y-180)/160)
    const wall=.245+.102*sqrt(Math.max(0,1-sq(az)))-.070*Math.max(h,0)-.101*sq(h)
    const handle=.176+.045*sqrt(Math.max(0,1-sq((x-1043)/147)))
    const radius=363-60*sq(Math.max(0,(y-416)/350))
    const mix=Math.max(0,Math.min(1,(x-575-radius+16)/36))
    const blend=Math.max(0,Math.min(1,(top+.30)/.5))
    const z=(lip*blend+wall*(1-blend))*(1-mix)+mix*handle
    return [(x-660)/869,(440-y)/869,z-.157,x/1254,y/1254]
  })
}
// Sculpted coffee bean with two lobes, a curved center seam and rounded back.
export function bean(n){
  return surface(64,36,(u,v)=>{
    const phi=2*PI*(u-.5),theta=PI*(v-.5)
    let x=sin(phi)*cos(theta),y=-sin(theta),z=cos(phi)*cos(theta)
    const groove=y+.036*sin(4*x+n)-.055*x
    const shift=.26*exp(-sq(groove/.135))*Math.max(0,z)
    const rough=1+.013*sin(x*12+n*2)*sin(y*14)+.009*cos(z*24)*cos(y*18)
    const px=x*.504*(1-.022*y)*rough, py=y*.382*(1+.035*x)*rough
    const pz=.324*(z-shift)*rough
    const centers=n?[476,1111,1086,1111]:[166,1108,781,1112]
    const b=z<0?2:0
    return [px,py,pz,(centers[b]+x*(b?125:129))/1254,(centers[b+1]-y*(b?96:97))/1254]
  })
}
export function billboard(cx,cy,rx,ry){
 return surface(1,1,(u,v)=>[u-.5,.5-v,0,(cx+(2*u-1)*rx)/1254,(cy+(2*v-1)*ry)/1254])
}
export function quad(){
 return surface(1,1,(u,v)=>[2*u-1,1-2*v,0,u,v])
}
export function dust(){
 const p=[],uv=[],faces=[]
 let seed=9313
 const r=()=>((seed=seed*16807%2147483647)/2147483647)
 for(let i=0;i<850;i++){
   let t=r()*6.283,dist=.22+.52*Math.pow(r(),1.5)
   const x=cos(t)*dist,y=sin(t)*dist*1.33,z=r()*1.7-.92
   const size=.00055+.0028*r()**4
   for(let k=0;k<4;k++){
     const a=k%2,b=k>>1
     p.push(x+(a-.5)*size,y+(b-.5)*size*1.35,z);uv.push(a,b)
   }
   const q=i*4;faces.push(q,q+1,q+2,q+2,q+1,q+3)
 }
 const geo=new BufferGeometry()
 geo.setAttribute('position',new Float32BufferAttribute(p,3))
 geo.setAttribute('uv',new Float32BufferAttribute(uv,2))
 geo.setIndex(faces);geo.computeVertexNormals();return geo
}
