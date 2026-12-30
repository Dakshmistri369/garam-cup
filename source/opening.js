// Portrait stage in studio units. The cap diameter is 272 units.
// The positive Y axis points up and positive Z points towards the lens.
import {Vector3,Quaternion,Matrix4,Euler} from './three.core.min.js'
import {surface} from './geometry.js'
const {sin,cos,max,min,sqrt,abs,exp,PI}=Math
const clamp=v=>min(1,max(0,v))
const ease=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t)}
const arc=t=>sqrt(max(0,1-t*t))
const sq=v=>v*v
const point=(x,y,z)=>new Vector3(x-627,627-y,z)
const capCentre=point(456,370,70)
const wrist=point(248,310,84)
const elbow=point(103,674,-68)
const shoulder=point(395,708,-235)
const pivot=point(804,517,-176)
const shift=(x,y,z)=>new Matrix4().makeTranslation(x,y,z)
function joint(from,to,rot){
  return shift(to.x,to.y,to.z).multiply(new Matrix4().makeRotationFromQuaternion(rot)).multiply(shift(-from.x,-from.y,-from.z))
}
function bone(a,b,ta,tb){
  const q=new Quaternion().setFromUnitVectors(b.clone().sub(a).normalize(),tb.clone().sub(ta).normalize())
  return joint(a,ta,q)
}
function photo(x,y,z,tx=x,ty=y){return [x-627,627-y,z,tx/1254,ty/1254]}
function body(){
  return surface(186,202,(u,v)=>{
    const x=207+1047*u,y=v*1254
    let z=-305+130*arc((x-770)/494)
    const skull=-218+160*arc((x-853)/236)*arc((y-245)/270)
    const cheek=28*exp(-sq((x-799)/98)-sq((y-323)/129))
    const nose=26*exp(-sq((x-786)/46)-sq((y-309)/47))
    const face=ease(586,439,y)*ease(608,672,x)
    z=z*(1-face)+(skull+cheek+nose)*face
    const front=ease(964,1090,y)*ease(1230,805,x)
    z+=(122+139*arc((x-540)/355))*front
    const distX=(x-476)/max(126,171-39*exp(-sq((y-684)/107)))
    const jar=ease(1.095,.972,abs(distX))*ease(448,484,y)*ease(1114,1079,y)
    const glass=71+129*arc(distX)+23*exp(-sq((y-530)/68))
    z+=jar*(glass-z)
    z+=145*front*exp(-sq((x-484)/176)-sq((y-1127)/73))
    return photo(x,y,z)
  })
}
function sleeve(){
  return surface(58,68,(u,v)=>{
    const x=20+349*u, y=682+(v-.5)*2*(103+74*u)*arc(min(0,(x-134)/114))+53*u
    const z=-163+69*arc(v*2-1)-74*u
    return photo(x,y,z,96+198*u,609+v*(153+86*u))
  })
}
function reach(){
  return surface(155,160,(u,v)=>{
    const x=560*u,y=185+632*v
    const cyl=arc((x-112-max(0,540-y)*.54)/(y>461?106:79))
    const armZ=-68+(674-y)*.406+cyl*(y>470?80:60)
    const endX=x-456
    const gripZ=70+155*arc(endX/168)+9*exp(-sq((y-328)/26))
    const palm=92+58*arc((x-340)/186)*arc((y-288)/98)
    const fingers=ease(259,326,y)*ease(280,346,x)
    const hand=palm+(gripZ-palm)*fingers
    const blend=ease(381,269,y)+ease(261,324,x)
    const z=armZ+(hand-armZ)*clamp(blend)
    return photo(x,y,z)
  })
}
// The circular cap has a rolled rim, a tapered sidewall and a dark underside.
// The same transform drives both the fingertips and the cap.
function lid(){
  const rings=[[1,64],[121,64],[132,64],[136,62],[136,56],[135,43],[133,23],[130,-4],[126,-26],[119,-55],[114,-65],[106,-70],[75,-73],[1,-74]]
  return surface(140,rings.length-1,(u,v,i)=>{
    const th=(u-.5)*2*PI,[r,h]=rings[rings.length-1-i]
    return photo(456+r*sin(th),370+h,70+cos(th)*r,u*1254,(1-v)*1254)
  })
}
export function makeOpening(upload){
  return [body(),sleeve(),reach(),lid()].map(upload)
}
export function pose(t,clock,still){
  const turn=ease(.216,.353,t),lift=ease(.351,.468,t)
  const settle=ease(.460,.51,t)
  const active=still?0:1
  const breath=sin(clock*1.48)*active
  // Twist counterclockwise from above. Lift only after releasing the threads.
  const yaw=-.363+.769*turn-.385*lift+.072*settle
  const q=new Quaternion().setFromEuler(new Euler(-.018-.092*lift,yaw,-.018+.152*lift-.052*settle,'ZXY'))
  const target=point(476-64*lift+10*settle,513-21*turn-196*lift+9*settle+2*breath*lift,71+14*lift)
  const hand=joint(capCentre,target,q)
  const w=wrist.clone().applyMatrix4(hand)
  const el=elbow.clone()
  // Two-bone inverse kinematics, using the elbow's preferred bend plane.
  const a=elbow.distanceTo(shoulder),b=wrist.distanceTo(elbow)
  const sw=w.clone().sub(shoulder),d=sw.length(),dir=sw.normalize()
  const along=(sq(a)-sq(b)+sq(d))/(2*d),height=sqrt(max(0,sq(a)-sq(along)))
  const bend=el.clone().sub(shoulder)
  bend.addScaledVector(dir,-bend.dot(dir)).normalize()
  el.copy(shoulder).addScaledVector(dir,along).addScaledVector(bend,height)
  const arm=bone(elbow,wrist,el,w)
  const upper=bone(shoulder,elbow,shoulder,el)
  const nod=sin((t-.195)*17.0)*.033+breath*.009
  const head=joint(pivot,pivot,new Quaternion().setFromEuler(new Euler(nod,-.038+.063*lift,-.013+.049*lift+breath*.007)))
  return {hand,arm,upper,head,turn,lift}
}
