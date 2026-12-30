import {makeOpening,pose} from './opening.js'
import {Matrix4,Vector3,Euler,Quaternion,PerspectiveCamera} from './three.core.min.js'
import * as mesh from './geometry.js'
import {vertex, fragment} from './shaders.js?v=2'
const {sin,cos,PI,abs}=Math
const sat=x=>Math.max(0,Math.min(x,1))
export function step(a,b,x){const v=sat((x-a)/(b-a));return v*v*(3-2*v)}
export const anchors=[0,.462,.649,1]
export const cuts=[.181,.54,.785]
export const chapter=t=>cuts.reduce((i,v)=>i+Number(t>=v),0)
function transform(x,y,z,s,rx=0,ry=0,rz=0,sy=s){
  return new Matrix4().compose(new Vector3(x,y,z),new Quaternion().setFromEuler(new Euler(rx,ry,rz,'ZXY')),new Vector3(s,sy,s))
}
const id=new Matrix4()
function compile(gl){
  let p=gl.createProgram()
  for(const [type,src] of [[35633,vertex],[35632,fragment]]){
    const shader=gl.createShader(type);gl.shaderSource(shader,src);gl.compileShader(shader)
    if(!gl.getShaderParameter(shader,35713))throw Error(gl.getShaderInfoLog(shader))
    gl.attachShader(p,shader);gl.deleteShader(shader)
  }
  gl.linkProgram(p)
  if(!gl.getProgramParameter(p,35714))throw Error(gl.getProgramInfoLog(p))
  gl.useProgram(p)
  return Object.fromEntries(['mvp','model','param','kind','view','atlas','hand','arm','upper','head'].map(n=>[n,gl.getUniformLocation(p,n)]))
}
function upload(gl,geo){
  const vao=gl.createVertexArray();gl.bindVertexArray(vao)
  ;['position','uv','normal'].forEach((k,i)=>{
    const b=gl.createBuffer();gl.bindBuffer(34962,b)
    gl.bufferData(34962,geo.attributes[k].array,35044)
    gl.vertexAttribPointer(i,geo.attributes[k].itemSize,5126,0,0,0)
    gl.enableVertexAttribArray(i)
  })
  gl.bindBuffer(34963,gl.createBuffer())
  gl.bufferData(34963,geo.index.array,35044)
  return {vao,count:geo.index.count}
}
export function createScene(gl,images){
  const loc=compile(gl)
  const textures=images.map(img=>{
    const tx=gl.createTexture()
    gl.bindTexture(3553,tx)
    if(img.data)gl.texImage2D(3553,0,6408,img.width,img.height,0,6408,5121,img.data)
    else gl.texImage2D(3553,0,6408,6408,5121,img)
    gl.texParameteri(3553,10240,9729);gl.texParameteri(3553,10241,9987)
    gl.texParameteri(3553,10242,33071);gl.texParameteri(3553,10243,33071)
    gl.generateMipmap(3553)
    return tx
  })
  gl.uniform1i(loc.atlas,0)
  const jar=upload(gl,mesh.jar()),actor=makeOpening(g=>upload(gl,g)),mug=upload(gl,mesh.mug())
  const beans=[0,1].map(k=>upload(gl,mesh.bean(k)))
  const blurs=[[166,1108],[476,1111],[781,1112],[1086,1111]].map(([x,y])=>upload(gl,mesh.billboard(x,y,155,134)))
  const plane=upload(gl,mesh.quad()),dust=upload(gl,mesh.dust())
  const vp=new Matrix4(),mvp=new Matrix4()
  const f32=new Float32Array(16),cam=new PerspectiveCamera()
  const draw=(obj,kind,m,a=0,b=0,c=0,alpha=1,tex=0,flat=false)=>{
    gl.bindTexture(3553,textures[tex]);gl.bindVertexArray(obj.vao)
    gl.uniformMatrix4fv(loc.mvp,0,(flat?m:mvp.multiplyMatrices(vp,m)).toArray(f32))
    gl.uniformMatrix4fv(loc.model,0,m.toArray(f32))
    gl.uniform1i(loc.kind,kind);gl.uniform4f(loc.param,a,b,c,alpha)
    gl.drawElements(4,obj.count,5123,0)
  }
  // Independent positions for foreground, focus plane and background.
  // A negative Z is farther from the lens. Positions are in stage heights.
  const pieces=[
    [-.313,.232,.10,.075,.82,-.59,.39],[-.217,.378,-.50,.039,.97,.35,.21],
    [.331,.301,-.12,.103,-.99,.02,.22],[.261,.149,.33,.046,.21,1.02,.05],
    [.365,-.068,.39,.083,.64,.58,.27],[-.319,-.099,-.129,.056,-.09,.17,-.85],
    [-.318,-.285,.32,.115,-.61,-.16,.41],[.212,-.296,.12,.065,.79,-.38,.72],
    [-.188,-.39,-.46,.047,.57,.91,.77],[.18,-.466,-.66,.080,.64,-.45,.29],
    [.383,.112,-.83,.061,.95,.11,-.51],[-.368,.025,-.47,.028,-.3,.13,.28],
    [-.078,.429,-.33,.031,-.91,-.13,-.3],[.332,-.229,1.10,.184,.84,.04,.11],
    [-.337,.415,1.01,.132,-.61,.28,.59],[.50,.233,.9,.134,-.94,.21,-.17],
    [-.460,-.413,.72,.088,.79,-.13,.34],[-.154,.084,-.76,.05,1.13,.14,-.55],
    [.125,-.104,-.46,.10,-.23,.1,.32],[.12,.14,-.68,.067,.99,.34,.2],
  ]
  let seed=94318
  const rng=()=>((seed=seed*16807%2147483647)/2147483647)
  const rnds=pieces.map(()=>[rng(),rng(),rng()])
  const halo=Array.from({length:38},(_,i)=>({
      theta:i*2.399963+.14, radius:.257+.275*rng(), phase:rng()*PI*2,
      scale:.024+.062*rng()**2, speed:.74+.5*rng(), depth:rng()*1.51-.95
  }))
  gl.blendFunc(770,771);gl.enable(3042);gl.depthFunc(515)
  return function render({width:w,height:h,t,clock=0,px=0,py=0,portrait=false,film=false,still=false}){
    const aspect=w/h
    const entrance=step(.137,.208,t),leave=step(.488,.572,t)
    const present=entrance*(1-leave)
    const hover=step(.474,.602,t)*(1-step(.709,.868,t)),finish=step(.730,.907,t)
    const zoom=step(.005,.135,t)
    const motion=still?0:1
    const breathe=motion*sin(clock*1.46)
    const home=1-step(.08,.17,t)
    const size=portrait?Math.min(aspect*.84,.456):Math.min(1,aspect/1.36)
    const cx=portrait?.5:.705,cy=portrait?.319:.493
    const wide=aspect/size
    gl.viewport(0,0,w,h)
    gl.clear(16640)
    gl.uniform4f(loc.view,cx,cy,aspect,0)
    gl.disable(2929);gl.depthMask(0)
    draw(plane,0,id,t,hover,finish,1,0,true)
    const distance=3.35
    cam.aspect=aspect;cam.fov=360/PI*Math.atan(1/(2*size*distance))
    cam.near=.1;cam.far=15;cam.updateProjectionMatrix()
    cam.projectionMatrix.elements[8]=1-2*cx
    cam.projectionMatrix.elements[9]=2*cy-1
    vp.copy(cam.projectionMatrix).multiply(new Matrix4().makeTranslation(0,0,-distance))
    const sm=1-.42*zoom+.42*finish
    draw(plane,5,transform(-.014,portrait?-.47:-.403,.01,.312*sm,0,0,-.07,.052),0,0,0,.64*(1-hover)*(1-entrance+finish))
    draw(dust,6,transform(px*.022,.018*breathe,0,1+.33*zoom,0,.06*cos(clock),t*-2.31+clock*.018),0,0,0,.89)
    gl.enable(2929);gl.depthMask(1)
    const paintBean=(x,y,z,scale,roll,pitch,yaw,k,a=1,hard=false)=>{
      if(a<=.01||Math.abs(y)>1.55||Math.abs(x)>wide)return
      const far=abs(z)
      if(far>.69&&!hard){
        gl.depthMask(0)
        draw(blurs[k%4],8,transform(x,y,z,1.1*scale,0,0,roll,.938*scale),0,1.42+(far-.66)*2.64,0,a*(z<0?.67:.99),1)
        gl.depthMask(1)
      }else draw(beans[k%2],3,transform(x,y,z,scale,pitch,yaw,roll),k%2,hard?0:Math.max(0,far-.27)*2.42,0,a,1)
    }
    const staged=[]
    const ambient=clock*.81
    pieces.forEach(([x,y,z,sz,r,p,l],i)=>{
      const [q,v,b]=rnds[i]
      const first=1-step(.137,.217,t),last=step(.81,.948,t)
      if(first+last<=0)return
      const fly=zoom*.42+(1-first-last)*1.16
      const depth=z+fly*(.45+v*.44)
      const X=x*(1+fly*.58)+.013*cos(ambient+q*9)*motion+px*(.017+.027*z)+finish*.09*(v-.5)
      const Y=y*(1+fly*.63)+.015*sin(ambient+b*7)*motion+py*(.02+.038*z)-.05*zoom+finish*(.18*(q-.5)+.04)
      const rot=r+.12*sin(ambient+q*8)*motion+zoom*(q-.5)*4.21+finish*b*3.47
      staged.push([X,Y,depth,sz*(1+fly*.15),rot,p+t*(b-.52)*7+.1*breathe,l+t*(v-.51)*6,i,first+last*.92])
    })

    // The beans float on tilted circular paths at different depths. Scroll
    // opens the orbit. Time keeps it alive when the reader stops scrolling.
    const orbit=step(.356,.51,t),suspension=step(.178,.275,t)*(1-step(.745,.93,t))
    const seconds=clock*motion
    const ex=portrait?0:.059,ey=portrait?.045:-.068
    const extent=(portrait?.936:.90)+.086*(1-step(.195,.384,t))+.037*step(.411,.536,t)
    const jarX=ex-.1204*extent, mouthY=ey+.106*extent
    if(suspension>.001){
      halo.forEach(({theta,radius,phase,scale,speed,depth},i)=>{
        const forward=i%3===0,seed=i%6===0
        const born=step(.388+i*.0006,.438+i*.0006,t)
        const spread=step(.484,.59,t)
        const a=theta+(seconds*.17+t*1.47)*speed
        const r=radius*(.78+.31*orbit)+.025*sin(phase+seconds*.75)
        let x=r*cos(a)*1.03+.032*px
        let y=r*sin(a)*.92+.026*cos(phase+seconds*.97)+.026*py
        let size=scale*(.46+orbit*.62),opacity=suspension
        if(seed){
          const sw=theta+seconds*.62+t*9.4
          const reach=.039+.067*born
          const u=jarX+reach*sin(sw),v=mouthY+.004+.044*born+.020*cos(sw+phase)
          x=u+(x-u)*spread
          y=v+(y-v)*spread
          size=(.027+.012*sin(phase)+.012*spread)*born
          opacity*=born
        }else{
          const face=Math.hypot(x-ex-.15,y-ey-.24)
          const clear=step(.231,.287,face)*step(.275,.405,Math.hypot(x-ex,y-ey))
          opacity*=1-present*(1-clear)
        }
        if(portrait)opacity*=step(-.50,-.36,y)
        if(!portrait)opacity*=step(-wide*.292,-wide*.20,x)
        const z=seed? .19+.11*cos(phase+seconds):depth+.099*cos(a+phase)
        if(opacity>.01 && size>.003)staged.push([x,y,z,size,phase+seconds*.23+t*5,theta+seconds*.56+t*6,phase+seconds*.24+t*4,i,opacity])
      })
    }
    // Viewport edge beans give the motion parallax beyond the product stage.
    if(!portrait){
      const side=wide*cx
      const a=1-step(.05,.25,t)+finish*.82
      staged.push([(-side-.010)*.69,-.235+.024*breathe,1.02,.135,-.72+t,.4,.31,0,a],
                  [(-side+.40)*.72,-.369+.009*breathe,.904,.062,-.80,.3,-.6,1,a*.64])
    }
    staged.sort((a,b)=>a[2]-b[2])
    staged.filter(p=>p[2]<0).forEach(p=>paintBean(...p))
    if(t<.201){
      const match=step(.128,.192,t)
      const h0=portrait?.85:.656
      const hjar=(h0+.144*zoom)*(1-match)+.502*extent*match
      const lean=(-.226+.31*zoom+.037*home*sin(clock*.9)*motion+px*.041)*(1-match)
      const yaw=(.104-.35*step(0,.12,t)+.28*match+px*.112)*(1-match)
      const hero=transform((.019*home+.029*zoom+px*.014)*(1-match)+jarX*match,
            .009*breathe*(1-match)+(ey-.115*extent)*match,
            (.04*home+.176*zoom)*(1-match),hjar,(.032*home+.063*py)*(1-match),yaw,lean)
      draw(jar,1,hero,0,-.23,0,1-step(.169,.193,t))
    }
    if(present>.001){
      const rig=pose(t,clock,still)
      for(const name of ['arm','upper','head','hand'])gl.uniformMatrix4fv(loc[name],0,rig[name].toArray(f32))
      const prev=vp.clone()
      const unit=extent/1254
      const position=transform(ex+px*.009,ey+.003*breathe,0,unit,py*.012,px*.025,0)
      // Long-lens portrait projection. Preserve the contact points on the
      // screw threads while rendering the near arm in front of the torso.
      vp.makeOrthographic(-cx*wide,(1-cx)*wide,cy/size,(cy-1)/size,-1,1)
      gl.clear(256)
      const alpha=step(.145,.186,t)*(1-step(.495,.56,t))
      const pass=(i)=>draw(actor[i],9+i,position,rig.turn,-.16,rig.lift,alpha,2)
      pass(1);pass(0);pass(3);pass(2)
      vp.copy(prev);gl.clear(256)
    }
    if(t>.502 && t<.827){
      const appear=step(.504,.601,t),exit=step(.708,.826,t)
      const phase=(t-.64)*7.2+seconds*.36
      const X=jarX*(1-appear)+(.042+.064*sin(phase)+.033*px)*appear+.44*exit
      const Y=mouthY+.023+.047*cos(phase*.88)+.024*py-.091*exit
      const scale=(.055+.35*appear+.074*step(.597,.724,t))*(1+.67*exit)
      const fade=step(.502,.544,t)*(1-exit)
      paintBean(X,Y,.32+.36*exit,scale,-.67+.3*sin(phase)+exit,
        (t-.645)*8.7+.19*sin(phase)+1.7*exit,.35*cos(phase)+exit,0,fade,true)
    }
    if(finish>.001){
      const scale=(portrait?.72:.475)*(.63+.37*finish)
      const cup=transform(-.017+.013*px,-.65*(1-finish)-.013+.011*breathe,-.34*(1-finish)+.10*finish,scale,
        .039*py-.045*sin(clock*.84)*motion,.088*px+.19*(1-finish),.106+.049*sin(clock*.96)*motion-.69*(1-finish))
      draw(mug,4,cup,0,-.2,0,step(.738,.823,t),1)
    }
    staged.filter(p=>p[2]>=0).forEach(p=>paintBean(...p))
    gl.disable(2929)
    if(film){
      const i=chapter(t),a=cuts.reduce((a,c)=>Math.min(a,step(.001,.036,abs(t-c))),1)
      draw(plane,7,transform(0,-.018*(1-a),0,1),0,0,0,a,3+i,true)
    }
  }
}
function sq(x){return x*x}
