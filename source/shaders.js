export const vertex=`#version 300 es
precision highp float;
precision highp int;
layout(location=0) in vec3 p;
layout(location=1) in vec2 tex;
layout(location=2) in vec3 normal;
uniform mat4 mvp, model, hand, arm, upper, head;
uniform int kind;
uniform vec4 param;
out vec2 uv;
out vec3 norm;
out vec3 orig;
out vec3 obj;
void main(){
 uv=tex;obj=p;
 norm=normalize(mat3(model)*normal);
 orig=normal;
 vec3 pos=p;
 if(kind==9){
    vec2 a=tex*1254.;
    float headWeight=smoothstep(603.,682.,a.x)*(1.-smoothstep(429.,588.,a.y));
    pos=mix(p,(head*vec4(p,1.)).xyz,headWeight);
    // A slight counter-turn of the glass within the supporting hand.
    float turn=.076-.144*param.x;
    float strength=1.-smoothstep(110.,170.,abs(a.x-476.));
    strength*=smoothstep(548.,665.,a.y)*(1.-smoothstep(1003.,1078.,a.y));
    vec2 rel=p.xz-vec2(-151.,75.);
    pos.xz+=strength*(mat2(cos(turn),-sin(turn),sin(turn),cos(turn))*rel-rel);
 }else if(kind==10){
    float w=1.-smoothstep(144.,367.,p.x+627.);
    pos=mix(p,(upper*vec4(p,1.)).xyz,w);
 }else if(kind==11){
    vec2 a=tex*1254.;
    float w=smoothstep(144.,309.,a.x+(327.-a.y)*.39);
    pos=mix((arm*vec4(p,1.)).xyz,(hand*vec4(p,1.)).xyz,w);
    pos.z+=99.*w;
 }else if(kind==12){
    pos=(hand*vec4(p,1.)).xyz;
    pos.z+=74.;
    norm=normalize(mat3(hand)*normal);
 }
 gl_Position=mvp*vec4(pos,1.);
}`
export const fragment=`#version 300 es
precision highp float;
precision highp int;
in vec2 uv;
in vec3 norm;
in vec3 orig;
in vec3 obj;
uniform sampler2D atlas;
uniform int kind;
uniform vec4 param;
uniform vec4 view;
out vec4 color;

float sq(float x){return x*x;}
float gauss(vec2 p){return exp(-dot(p,p));}
float hash(vec2 p){vec3 q=fract(p.xyx*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
void main(){
 if(kind==0){
   float bean=param.y;
   vec2 p=uv-vec2(view.x,view.y);
   p.x*=view.z;
   float glow=gauss(p*vec2(1.89,1.88));
   float key=gauss((p+vec2(.11,-.03))*vec2(3.,2.5));
   float vignette=smoothstep(.3,.85,distance(uv,vec2(.51,.42)));
   float ray=gauss((p+vec2(.15,-.12))*vec2(1.2,2.4));
   vec3 dark=vec3(.38,.006,.029);
   vec3 red=vec3(.81,.012,.044);
   vec3 col=mix(dark,red,.47+.30*(1.-uv.y)+.16*ray-.90*vignette);
   col+=glow*vec3(.236,.043,.024)+key*vec3(.119,.100,.046);
   col+=vec3(.097,.0,.0)*gauss((p+vec2(.69,.09))*1.85);
   col*=1.-.31*gauss((p-vec2(.08,.46))*vec2(1.3,6.1));
   vec3 espresso=vec3(.156,.041,.022)+vec3(.32,.086,.022)*glow+vec3(.38,.15,.05)*key;
   col=mix(col,espresso,bean*.9);
   col+=vec3(.055,.023,.004)*param.z*(glow+.2);
   col+=(hash(gl_FragCoord.xy)-.5)*.021;
   color=vec4(col,1.);
   return;
 }
 if(kind==5){
   float a=gauss((uv-.5)*vec2(4.,4.8));
   color=vec4(.12,.0,.005,param.w*a);
   return;
 }
 if(kind==6){
   color=vec4(1.,.69,.39,.63*param.w*(1.-smoothstep(.12,.51,length(uv-.5))));
   return;
 }
 vec4 t=texture(atlas,uv,param.y);
 if(kind==7){
   color=vec4(t.rgb,t.a*param.w);
   return;
 }
 if(kind==8){
   t=textureLod(atlas,uv,clamp(2.65+param.y*.48,3.15,4.68));
   color=vec4(t.rgb*vec3(.87,.75,.69),t.a*param.w);
   return;
 }
 if(kind>=9 && kind<=12){
    vec2 a=uv*1254.;
    if(kind==9){
       if(a.x<628. && a.y<462.)discard;
       if(a.x<269. && a.y<577.)discard;
       if(a.x<295. && a.y>838.)discard;
       if(a.x<234.)discard;
       float threadShadow=(1.-smoothstep(0.,1.,param.z))*gauss((a-vec2(476.,569.))/vec2(157.,41.));
       t.rgb*=1.-.36*threadShadow;
    }else if(kind==10){
       float d=(obj.x+607.)/349.;
       float dy=abs(obj.y+55.+53.*d)/(103.+74.*d);
       t.rgb*=1.-.14*pow(min(1.,dy),3.);
       
    }else if(kind==11){
       if(a.x>316. && a.y>308. && (a.y>358. || t.r-t.b<.068 || t.r<.30))discard;
       if(a.x>532. && a.y>300.)discard;
       if(a.x>294. && a.y>362.)discard;
       if(a.x>273. && a.y>428.)discard;
       if(a.y>554. && a.x>198.+.104*(a.y-589.)-.0067*sq(max(0.,a.y-663.)))discard;
       if(a.y>740. && a.y>795.-.0027*sq(a.x-87.))discard;
       if(a.x<9. && a.x<.00113*sq(a.y-664.))discard;
    }else{
       vec3 N=normalize(norm);
       if(!gl_FrontFacing) discard;
       float theta=(uv.x-.5)*6.2831853;
       float height=obj.y-257.;
       float speck=hash(floor(vec2(415.*theta,height*1.7)))-.5;
       float light=pow(max(dot(N,normalize(vec3(.43,.31,.86))),0.),6.);
       float rim=pow(1.-abs(N.z),4.);
       vec3 base=vec3(.115,.102,.103)+.201*light+speck*.062+rim*vec3(.37,.104,.045);
       float grooves=smoothstep(.68,.99,cos(theta*118.))*.045;
       base-=grooves;
       base+=.105*exp(-sq((height+63.)/1.7));
       base*=1.-.44*smoothstep(27.,54.,height);
       if(uv.y<.16)base=vec3(.049,.021,.012)+.095*vec3(1.,.58,.21)*smoothstep(.05,.14,uv.y);
       if(uv.y>.84)base=vec3(.12,.105,.101);
       t=vec4(base,1.);
    }
    if(t.a<.22)discard;
    if(kind==9 && view.z<1.36)t.a*=1.-smoothstep(1110.,1253.,a.y);
    color=vec4(t.rgb*vec3(.989,.966,.936),t.a*param.w);
    return;
 }
 vec3 n=normalize(norm);
 if(n.z<0.)n=-n;
 if(kind==1){
   if(t.a<.22)discard;
   vec3 n0=normalize(orig);
   float shine=exp(-sq((n.x-.61)/.13))*.085+exp(-sq((n.x+.78)/.10))*.075;
   float rim=pow(1.-n.z,3.);
   float spec=.65+.35*smoothstep(.14,.18,obj.y);
   float shadow=1.-.19*param.z*smoothstep(.30,.45,obj.y);
   vec3 lit=t.rgb*vec3(.978,.954,.928)*(.995+.29*(n.x-n0.x));
   lit+=spec*shine*vec3(1.,.8,.62)+rim*vec3(.27,.072,.026);
   color=vec4(lit*shadow,t.a*param.w);
   return;
 }
 if(kind==3){
   vec2 v=vec2(obj.x/.51,-obj.y/.392);
   float g=param.x;
   vec2 front=mix(vec2(166.,1108.),vec2(476.,1111.),g);
   vec2 back=mix(vec2(781.,1112.),vec2(1086.,1111.),g);
   vec3 face=texture(atlas,(front+v*vec2(128.,97.))/1254.,param.y).rgb;
   vec3 shell=texture(atlas,(back+v*vec2(120.,93.))/1254.,param.y).rgb;
   t.rgb=mix(shell,face,smoothstep(-.015,.13,obj.z));
   float high=pow(max(0.,dot(n,normalize(vec3(-.54,.65,.62)))),19.);
   float diff=.69+.36*max(0.,dot(n,normalize(vec3(-.38,.6,.84))));
   float rim=pow(1.-n.z,3.);
   vec3 light=t.rgb*vec3(.94,.89,.83)*diff+rim*vec3(.29,.078,.021)+high*vec3(.22,.17,.115);
   color=vec4(light,param.w);
   return;
 }
 if(kind==4){
   if(t.a<.25)discard;
   color=vec4(t.rgb*vec3(1.,.954,.93),t.a*param.w);
   return;
 }
 color=t;
}`
