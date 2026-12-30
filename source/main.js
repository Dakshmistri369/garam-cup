import {createScene,anchors,chapter} from './scene.js?v=2'
const $=s=>document.querySelector(s)
const stories=[
  ["Coffee","for two.","I knew I was falling for you when I reached for two mugs without thinking."],
  ["Your","usual.","One spoonful of Garam Cup Classic, a splash of milk. I know your order by heart."],
  ["Almost","awake.","The scent of roasted coffee drifts down the hall. A sleepy voice calls, “Is that mine?”"],
  ["One more","cup?","Your mug is empty. You’re halfway through a story. I put the kettle back on."]
]
const canvas=$('#stage'),fallback=$('.scrub'),card=$('#card'),note=$('#message')
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
const port=matchMedia('(max-aspect-ratio: 9/10)')
let paused=reduce.matches,active=-1,progress=0,goal=0,clock=0,lastTime=0,request=0
let mouseX=0,mouseY=0,px=0,py=0,live=null,isFallback=false
let sectionEffect=null,seek=null,lastVideoTime=-1
function part(i){
 if(active===i)return
 if(active>=0&&!paused){
   sectionEffect?.cancel()
   sectionEffect=$('.chapter').animate([{opacity:.2,transform:'translateY(12px)'},{opacity:1,transform:'translateY(0)'}],{duration:340,easing:'cubic-bezier(.22,1,.36,1)'})
 }
 active=i
 document.body.dataset.part=i
 $('#line').textContent=stories[i][0];$('#script').textContent=stories[i][1]
 $('#heart').hidden=i!==0
 $('.copy').textContent=stories[i][2]
 $('#note').hidden=i!==3
 $('#explore span').textContent=i===3?'Back to start':'Scroll to explore'
 $('#explore').setAttribute('aria-label',i===3?'Back to the first chapter':'Scroll to the next chapter')
}
function maxScroll(){return Math.max(1,document.documentElement.scrollHeight-innerHeight)}
function read(){goal=Math.max(0,Math.min(1,scrollY/maxScroll()));kick()}
function go(i){
 const t=anchors[Math.max(0,Math.min(3,i))]
 if(paused){window.scrollTo(0,t*maxScroll());goal=progress=t;part(chapter(t));kick();return}
 // Start the twist with the lid fully closed when revisiting the scene.
 if(i===1 && goal>.202){
   goal=progress=.202
   window.scrollTo(0,goal*maxScroll())
 }
 const duration=i===1 ? 2950+Math.max(0,.202-goal)*7600 : 650+Math.abs(goal-t)*2200
 seek={from:goal,to:t,start:performance.now(),duration}
 kick()
}
function cancel(){seek=null}
document.querySelectorAll('[data-scene]').forEach(el=>el.addEventListener('click',()=>go(+el.dataset.scene)))
$('#explore').onclick=()=>go((active+1)%4)
addEventListener('scroll',read,{passive:true})
for(const type of ['wheel','touchstart','pointerdown'])addEventListener(type,cancel,{passive:true})
addEventListener('keydown',e=>{
  if(document.querySelector('dialog[open]')||e.ctrlKey||e.metaKey||e.altKey)return
  const n={ArrowRight:active+1,ArrowLeft:active-1,PageDown:active+1,PageUp:active-1,Home:0,End:3}[e.key]
  if(n!==undefined){e.preventDefault();go(n)}
  else cancel()
})
addEventListener('pointermove',e=>{
 if(e.pointerType==='mouse'){mouseX=(e.clientX/innerWidth-.5)*2;mouseY=1-(e.clientY/innerHeight)*2;kick()}
},{passive:true})
document.documentElement.addEventListener('pointerleave',()=>{mouseX=mouseY=0})
function resize(){
 const cap=port.matches?1.6e6:2.9e6
 const dpr=Math.min(2,devicePixelRatio||1,Math.sqrt(cap/(innerWidth*innerHeight)))
 canvas.width=Math.round(innerWidth*dpr);canvas.height=Math.round(innerHeight*dpr)
 read()
}
addEventListener('resize',resize)
function motion(value){
 if(value)cancel()
 paused=value
 document.body.classList.toggle('paused',paused)
 if(paused)px=py=0
 kick()
}
reduce.addEventListener('change',()=>motion(reduce.matches))
// Quiet moving holds on the two middle chapters for devices without WebGL.
const idle=$('.idle')
let idleClip=''
function idleVideo(){
 const near=(active===1||active===2) && Math.abs(progress-anchors[active])<.005
 const file=!paused && !seek && near && Math.abs(progress-goal)<.0006 && !document.hidden
   ? (port.matches?'portrait':'scroll')+'-'+active+'.webm' : ''
 if(idleClip===file)return
 idleClip=file
 idle.classList.remove('ready')
 idle.pause()
 if(!file)return
 if(idle.getAttribute('src')!==file) idle.src=file
 else idle.currentTime=0
 idle.muted=true
 idle.play().then(()=>{if(idleClip===file)idle.classList.add('ready')}).catch(()=>{})
}
function syncScrollVideo(){
 if(!isFallback||!Number.isFinite(fallback.duration)||fallback.seeking)return
 const time=Math.min(fallback.duration-.04,(paused?anchors[active]:progress)*fallback.duration)
 if(Math.abs(time-lastVideoTime)>.032){
   lastVideoTime=time
   if(Math.abs(time-fallback.currentTime)>.016)fallback.currentTime=time
 }
}
function useFallback(){
 live=null;isFallback=true;canvas.classList.remove('ready')
 fallback.addEventListener('loadeddata',()=>{fallback.classList.add('ready');syncScrollVideo()})
 fallback.addEventListener('seeked',syncScrollVideo)
 function source(){
   lastVideoTime=-1;fallback.classList.remove('ready');fallback.preload='auto'
   fallback.src=port.matches?'portrait.webm':'scroll.webm';fallback.load();kick()
 }
 port.addEventListener('change',source);source()
}
function kick(){if(!request&&!document.hidden)request=requestAnimationFrame(paint)}
function paint(now){
 request=0
 const dt=Math.min(.12,(now-(lastTime||now))/1000);lastTime=now
 if(seek){
   const a=Math.min(1,(now-seek.start)/seek.duration)
   goal=seek.from+(seek.to-seek.from)*(.5-.5*Math.cos(a*Math.PI))
   scrollTo(0,goal*maxScroll())
   if(a===1)seek=null
 }
 const diff=goal-progress
 if(Math.abs(diff)<.00008||paused)progress=goal
 else progress+=Math.sign(diff)*Math.min(.88*dt,Math.abs(diff)*(1-Math.exp(-dt*11)))
 if(!paused){
   clock+=dt
   px+=(mouseX-px)*(1-Math.exp(-dt*5))
   py+=(mouseY-py)*(1-Math.exp(-dt*5))
 }
 part(chapter(progress))
 if(live){
   const t=paused?anchors[active]:progress
   live({width:canvas.width,height:canvas.height,t,clock,px,py,portrait:port.matches,still:paused})
   canvas.classList.add('ready')
 }else if(isFallback){syncScrollVideo();idleVideo()}
 if(!document.hidden&&(seek||progress!==goal||(live&&!paused)))kick()
}
$('#note').onclick=()=>{card.showModal();$('#copied').textContent='';note.focus()}
{
 const d=card
 d.querySelector('.close').onclick=()=>d.close()
 d.addEventListener('click',e=>{if(e.target===d){
   const r=d.getBoundingClientRect()
   if(e.clientX<r.left||e.clientX>r.right||e.clientY>r.bottom||e.clientY<r.top)d.close()
 }})
}
note.oninput=()=>{$('#copied').textContent=''}
$('#copy').onclick=async()=>{
 const out=$('#copied')
 if(!note.value.trim()){out.textContent='Add a few words to your note first.';note.focus();return}
 try{await navigator.clipboard.writeText(note.value);out.textContent='Note copied.'}
 catch{note.focus();note.select();out.textContent=document.execCommand('copy')?'Note copied.':'Select Copy to save the highlighted note.'}
}
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(isFallback)idleVideo()}else kick()})
function load(src){
 const img=new Image();img.src=globalThis.coffeeTextures?.[src] || src
 return img.decode().then(()=>img)
}
async function init(){
 const gl=canvas.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'low-power',depth:true})
 if(!gl){useFallback();return}
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();if(!isFallback)useFallback()})
 try{
   const images=await Promise.all([load('classic.png'),load('ritual.png'),load('morning.png')])
   live=createScene(gl,images);kick()
 }catch(e){console.warn(e);useFallback()}
}
resize();progress=goal;part(chapter(progress));motion(paused);init()
