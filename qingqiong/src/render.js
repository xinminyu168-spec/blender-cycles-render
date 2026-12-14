import {T,V,clamp,mix,ss,animal,heartwood,from64} from './mesh.js'
import lampRooms from '../art/lamprooms.json'
import {lettering} from './bazaar.js'
import {basins} from './torrent.js'
import {clusterTexture} from './leaf.js'
const core=`
uniform bool reflecting,regional;
uniform float datum,clipSide;
uniform float slice,orbitSpan,cloudCover,wet,spring,dusk;
uniform float clockT,moon,rain,autumn,frost,veil,wind,lightning;
uniform vec4 glimpse;
varying vec2 woUV,repeatV;
#if defined(DEER) || defined(PARD) || defined(FISH) || defined(VISITOR)
varying vec3 local;
#endif
uniform mat4 sunVP;
uniform sampler2D surfaceGrid;
#ifdef LILY
uniform vec4 hyla[12];
#endif
vec4 gridSample(vec2 p){return texture2D(surfaceGrid,(p+vec2(87.,17.2))/vec2(72.,86.4));}
uniform vec3 sun;
uniform bool bake;
`
const vertex=core+`
varying vec3 wp,N,C;
varying vec2 st;
#ifdef HERD
attribute vec4 posture,cycle,flexion,support;
#endif
#ifdef FISH
attribute vec4 swim;
#endif
void main(){
 vec4 v=vec4(position,1.);
 #if defined(DEER) || defined(PARD) || defined(FISH) || defined(VISITOR)
 local=position;
 #endif
 N=normal;
 C=color;
 st=uv;woUV=st;repeatV=vec2(1.);
 #ifdef USE_INSTANCING
   #ifdef BLOSSOM
 v.xyz*=.035+.965*smoothstep(.042,.86,spring);
 #endif
 #ifdef BUD
 v.xz*=.095+.905*moon;
 v.y+=(1.-moon)*length(position.xz);
 #endif
 #ifdef VISITOR
 float tick=clockT+instanceMatrix[3].x*2.37;
 float phase=sin(2.136*tick);
 float breeze=wind*(.61*sin(tick*2.417)+.39*cos(tick*1.193));
 float back=smoothstep(.94,1.493,v.y);
 float cap=smoothstep(1.457,1.539,v.y);
 float nod=.097*sin(.631*tick)+.043*sin(.954*tick);
 float turn=.251*cos(.434*tick)-.071*sin(.77*tick);
 vec3 pivot=vec3(0.,1.51,0.);
 #ifdef SYLVAN
 pivot.x=-.091;
 turn+=.22;
 v.z+=.062*breeze*smoothstep(1.71,2.064,v.y);
 v.x+=.026*sin(tick*3.141+v.z)*smoothstep(1.71,2.041,v.y);
 float arm=(1.-smoothstep(-.47,-.256,v.x))*smoothstep(.94,1.092,v.y);
 v.y+=arm*(.036*sin(tick*1.24)+.121*smoothstep(.29,.97,cos(tick*.692)));
 v.z+=arm*.052*sin(.642*tick);
 #elif defined(GUIDE)
 back*=1.-smoothstep(.257,.339,v.x);
 cap*=1.-smoothstep(.247,.339,v.x);
 v.x+=.014*breeze*smoothstep(.191,.319,v.z)*(1.-smoothstep(.84,1.16,v.y));
 #else
 float hem=smoothstep(.345,.417,v.y)*(1.-smoothstep(.357,.922,v.y));
 v.z+=.016*breeze*hem;
 v.x+=hem*.013*sin(4.1*tick+position.z*11.);
 #endif
 vec3 localH=v.xyz-pivot;
 nod*=cap;turn*=cap;
 mat2 bend=mat2(cos(nod),sin(nod),-sin(nod),cos(nod));
 mat2 yawH=mat2(cos(turn),sin(turn),-sin(turn),cos(turn));
 localH.yz=bend*localH.yz;N.yz=bend*N.yz;
 localH.xz=yawH*localH.xz;N.xz=yawH*N.xz;
 v.xyz=pivot+localH;
 v.z+=.014*phase*back;
 v.y+=.007*phase*back;
 v.x+=.012*back*sin(.974*tick);
 #endif
 #ifdef WATCHER
 float raise=smoothstep(.29,.74,v.y);
 float whisk=smoothstep(.645,.834,v.y)*(1.-smoothstep(-.008,.021,v.z));
 float sniff=.38*sin(clockT*.764)+.147*sin(clockT*1.327);
 float dip=.16*smoothstep(.61,.99,cos(clockT*.56));
 v.z+=whisk*.027*sin(clockT*5.67+v.x*15.9);
 vec3 head=v.xyz-vec3(.047,.588,.01);
 head.xz=mat2(cos(sniff),-sin(sniff),sin(sniff),cos(sniff))*head.xz;
 head.xy=mat2(cos(dip),sin(dip),-sin(dip),cos(dip))*head.xy;
 v.xyz=mix(v.xyz,head+vec3(.047,.588,.01),smoothstep(.516,.69,v.y));
 v.z+=raise*(.011*sin(clockT*2.752)+.022*sin(clockT*.88));
 v.x+=raise*.027*cos(clockT*.88);
 v.z+=smoothstep(.173,.43,-v.x)*.054*sin(clockT*2.54);
 #endif
 #ifdef DEER
 float calm=sin(clockT*1.26)+.34*sin(clockT*.57);
 float neck=smoothstep(1.09,1.54,v.y)*(1.-smoothstep(-.56,-.27,v.x));
 float gaze=glimpse.x;
 float nod=glimpse.y;
 float ear=smoothstep(.085,.191,abs(v.z))*smoothstep(1.57,1.69,v.y)*(1.-smoothstep(1.749,1.842,v.y));
 float listen=sin(clockT*24.11+sign(v.z)*1.51)*smoothstep(.61,.997,cos(clockT*1.961+sign(v.z)))+.71*glimpse.z;
 #ifdef HERD
 bool calf=length(instanceMatrix[1].xyz)<.761;
 if(calf){
 // Juveniles have a shorter barrel and a larger head relative to the trunk.
 float face=smoothstep(1.341,1.55,v.y)*(1.-smoothstep(-.53,-.264,v.x));
 v.xyz+=face*(v.xyz-vec3(-.681,1.48,0.))*vec3(.171,.307,.232);
 v.y+=.071*smoothstep(.148,.769,v.y);
 v.x*=.964;
 }
 gaze=posture.x;
 nod=posture.y;
 listen=listen*.17+posture.z;
 // Front and hind limbs swing on staggered phases. Each ankle has its
 // own contact height. Above the elbow the offset blends into the trunk.
 bool fore=v.x<.0;
 int limbIndex=(v.z<.0?0:1)+(fore?0:2);
 float hoof=1.-smoothstep(.034,.941,v.y);
 float lower=1.-smoothstep(.14,.58,v.y);
 float knee=smoothstep(.12,.411,v.y)*(1.-smoothstep(.42,.767,v.y));
 float bend=flexion[limbIndex];
 float delta=cycle[limbIndex];
 float shock=posture.w;
 v.x+=delta*hoof+bend*knee*(fore?-.819:1.146);
 v.y+=support[limbIndex]*hoof+bend*lower+.49*bend*knee+shock*(1.-hoof);
 v.z+=knee*(fore?.029:-.031)*delta;
 #endif
 v.y+=.0523*ear*listen;
 v.x+=.036*ear*listen;
 float eyeFold=smoothstep(.941,.997,cos(clockT*2.97))*smoothstep(-.291,.67,sin(clockT*1.141))*smoothstep(.092,.108,abs(v.z))*(1.-smoothstep(.029,.057,length(v.xy-vec2(-.824,1.601))));
 v.y=mix(v.y,1.601,eyeFold*.956);
 v.y-=.176*smoothstep(1.649,2.29,v.y);
 vec3 rel=v.xyz-vec3(-.54,1.26,0.);
 rel.xy=mat2(cos(nod),sin(nod),-sin(nod),cos(nod))*rel.xy;
 rel.xz=mat2(cos(gaze),sin(gaze),-sin(gaze),cos(gaze))*rel.xz;
 v.xyz=mix(v.xyz,rel+vec3(-.54,1.26,0.),neck);
 N.xy=mat2(cos(nod*neck),sin(nod*neck),-sin(nod*neck),cos(nod*neck))*N.xy;
 N.xz=mat2(cos(gaze*neck),sin(gaze*neck),-sin(gaze*neck),cos(gaze*neck))*N.xz;
 v.z*=1.+.042*sin(clockT*2.49)*smoothstep(.46,1.05,v.y);
 if(v.x>.53&&v.y>.9)v.z+=.59*(v.x-.53)*sin(clockT*2.23);
 #endif
 #ifdef PARD
 float cat=smoothstep(.509,.641,v.x)*smoothstep(.58,.758,v.y);
 v.y+=.183*smoothstep(-.218,.24,v.x);
 #ifdef ATTENDANT
 float chord=clamp((v.y-.954)*1.68,0.,1.);
 if(v.x>0.)chord=clamp((v.y-1.332)*5.,0.,1.);
 v.z+=chord*.037*sin(clockT*3.18)*sign(v.z-.052);
 v.y+=chord*.013*cos(clockT*3.18);
 #endif
 v.z+=cat*.081*sin(clockT*1.81+1.61*v.x);
 v.y+=cat*.046*cos(clockT*1.37+1.12*v.x);
 v.z*=1.+.057*sin(clockT*2.17)*smoothstep(.37,.78,v.y);
 float inspect=(1.-smoothstep(-.69,-.47,v.x))*smoothstep(.45,.683,v.y);
 #ifdef ATTENDANT
 inspect=v.x<.0?1.:0.;
 #endif
 float dip=(.334+.052*sin(clockT*.619)-.096*glimpse.w-.182*glimpse.z)*inspect;
 vec2 snout=v.xy-vec2(-.587,.728);
 v.xy=vec2(-.587,.728)+mat2(cos(dip),sin(dip),-sin(dip),cos(dip))*snout;
 float yawCat=(.977+.164*cos(clockT*.486)-.611*glimpse.w+.176*glimpse.z)*inspect;
 vec2 catEye=v.xz-vec2(-.564,0.);
 v.xz=vec2(-.564,0.)+mat2(cos(yawCat),-sin(yawCat),sin(yawCat),cos(yawCat))*catEye;
 v.z+=.033*cos(clockT*.834)*inspect;
 N.xy=mat2(cos(dip),sin(dip),-sin(dip),cos(dip))*N.xy;
 N.xz=mat2(cos(yawCat),-sin(yawCat),sin(yawCat),cos(yawCat))*N.xz;
 v.y+=.029*sin(clockT*.693)*inspect;
 #endif
 #ifdef FISH
 float flick=swim.x;
 float amp=min(.87,.434+.191*swim.y);
 float curve=sin(flick+v.z*7.61);
 float spine=clamp(.43-v.z,0.,1.);
 float fold=swim.z*.059+curve*.218*amp;
 float keel=fold*pow(spine,2.63);
 float pitchFin=smoothstep(.151,.216,abs(v.x));
 v.y+=pitchFin*(.048*sin(1.83*flick-v.z*4.)-.031*swim.w);
 v.y+=smoothstep(.37,.46,v.z)*swim.w*.05;
 v.x+=.014*curve*amp+keel;
 v.z+=.018*amp*sin(flick+v.x*11.)*max(.0,.3-v.z);
 N.z+=N.x*keel*1.93;
 #endif
 #ifdef FISHLING
 float s=instanceMatrix[3].x+1.21*instanceMatrix[3].z;
 v.x+=.22*pow(max(0.,.39-v.z),2.)*sin(clockT*9.13+s+8.*v.z);
 #endif
 #ifdef WEED
 v.x+=.21*sin(clockT*1.49+v.y+instanceMatrix[3].z)*uv.y*uv.y;
 v.z+=.089*sin(clockT*.83+2.*v.y+instanceMatrix[3].x)*uv.y;
 #endif
 #if defined(LILY) || defined(PETAL)
 v.y+=.013*sin(clockT*2.71+instanceMatrix[3].x);
 #endif
 v=instanceMatrix*v;
   mat3 im=mat3(instanceMatrix);
   N=normalize(im*(N/vec3(dot(im[0],im[0]),dot(im[1],im[1]),dot(im[2],im[2]))));
   C*=instanceColor;
 #if defined(TIMBER) || defined(PANEL) || defined(ROPE)
 vec3 dim=vec3(length(im[0]),length(im[1]),length(im[2]));
 vec3 localP=position*dim;
 vec3 axis=abs(normal);
 vec2 q=axis.z>.5?localP.xy:axis.x>.5?localP.zy:localP.xz;
 vec2 side=axis.z>.5?dim.xy:axis.x>.5?dim.zy:dim.xz;
 if(side.x>side.y)q=q.yx;
 if(axis.x<.952&&axis.z<.952&&axis.y<.95)q=uv*vec2(dim.x*3.14,dim.y);
 woUV=q*vec2(.699,.553)+fract(instanceMatrix[3].xz*vec2(.345,.281));
 repeatV=vec2(dim.x,max(.42,dim.y/max(.062,dim.x*3.61)));
 #endif
 #endif
 v=modelMatrix*v;
 #if defined(LILY) || defined(PETAL)
 vec3 wave=gridSample(v.xz).rgb-vec3(.50196078431);
 v.y+=wave.z*.317;
 N.xz+=wave.xy*.791;
 #endif
 N=normalize(mat3(modelMatrix)*N);
 #ifdef SILK
 v.z+=uv.y*uv.y*(.082*sin(clockT*3.+v.x*5.+uv.y*4.)+.094*sin(clockT*1.9+v.x*1.7+v.z))*wind;
 v.x+=uv.y*.046*sin(v.z*6.+clockT*2.4)*wind;
 v.y+=uv.y*uv.y*.026*cos(v.x*8.+clockT*3.4)*wind;
 #endif
 #ifdef WIND
 if(!bake){
 float w=sin(v.x*.61+v.z*.21+clockT*1.26)+.48*sin(v.y*1.3+clockT*2.25);
 v.xz+=vec2(.7,.46)*w*WIND*wind*uv.y*uv.y;
 }
 #endif
 #ifdef WATER
 v.y+=.037*sin(v.x*1.8+clockT)*sin(v.z*.89+clockT*.7);
 #endif
 wp=v.xyz;
 gl_Position=projectionMatrix*viewMatrix*v;
}`
const frag=core+`
varying vec3 wp,N,C;
varying vec2 st;
uniform sampler2D shade,albedo,normMap,detail,mossMap,surfaceData;
uniform vec3 porches[11];
uniform mat4 nearVP;
uniform sampler2D nearShade,rainDepth;
float skyExposure(vec3 p) {
 vec2 uv=.5+vec2(p.x,51.-p.z)/198.;
 if(max(abs(uv.x-.5),abs(uv.y-.5))>.499)return 1.;
 float top=51.9-68.*texture2D(rainDepth,uv).r;
 return smoothstep(-.6,-.035,p.y-top);
}
uniform float nearPixel;
float understorySky(vec3 pt){
 vec3 t=(nearVP*vec4(pt,1.)).xyz*.5+.5;
 vec2 n=vec2(.51,1.21)*nearPixel;
 float z=t.z-.00047;
 float vis=step(z,texture2D(nearShade,t.xy+n).r)+step(z,texture2D(nearShade,t.xy-n).r);
 vis+=step(z,texture2D(nearShade,t.xy+vec2(n.y,-n.x)).r)+step(z,texture2D(nearShade,t.xy-vec2(n.y,-n.x)).r);
 return .25*vis;
}
uniform highp sampler3D u_lamps,u_rebound,u_court,u_lodges,u_trade;
uniform vec3 huts[4];
uniform float pixel;
float shadow(vec3 pt){
 vec3 l=(sunVP*vec4(pt,1.)).xyz*.5+.5;
 float border=max(abs(l.x-.5),abs(l.y-.5));
 if(border>.5||l.z>1.||l.z<0.)return .74;
 vec2 uv=l.xy;
 float z=l.z-.00016;
 vec2 a=vec2(.32,1.07)*pixel;
 float s=step(z,texture2D(shade,uv+a).r)+step(z,texture2D(shade,uv-a).r)+step(z,texture2D(shade,uv+vec2(a.y,-a.x)).r)+step(z,texture2D(shade,uv-vec2(a.y,-a.x)).r);
 return mix(.25*s,.74,smoothstep(.461,.5,border));
}
vec3 perturb(vec3 N0, vec3 p, vec2 uv, vec3 map){
 vec3 a=dFdx(p),b=dFdy(p);
 vec2 x=dFdx(uv),y=dFdy(uv);
 vec3 c=cross(b,N0),d=cross(N0,a);
 vec3 u=c*x.x+d*y.x,v=c*x.y+d*y.y;
 float f=inversesqrt(max(1e-16,max(dot(u,u),dot(v,v))));
 return normalize(mat3(u*f,v*f,N0)*map);
}
// World-space occlusion of the cut rooms and their rising passages.
// Sheltered surfaces stay dry. Light falls off into the trunk at the lintel.
// Local visibility for the three occupied cottages and the east root lodge.
// Each atlas entry is paired with the diffuse return immediately to its right.
float lodge(vec3 p,out vec3 uv){
 uv=vec3(0.);
 if(p.y<10.17||p.y>37.06||p.z<8.11||p.z>45.64||abs(p.x)<6.26)return 0.;
 int j=p.x< -56.?1:p.x<0.?0:p.x>31.?2:3;
 vec3 q=(p-huts[j]+vec3(4.8,.57,3.6))/vec3(9.6,4.5,7.2);
 vec3 edge=abs(q-.5);
 float weight=1.-smoothstep(.382,.49,max(max(edge.x,edge.z),edge.y));
 uv=vec3(q.x*.5,q.y,(q.z+float(j))*.25);
 return weight;
}
float insideWood(vec3 p){
 if(abs(p.x)>8.92||p.y>27.55||p.y<6.44||p.z<11.7||p.z>54.38)return 0.;
 vec3 l=p.y<10.44?vec3(50.64,5.68,6.84):p.y<15.49?vec3(40.53,4.48,12.21):p.y<20.1?vec3(36.78,4.5,15.81):vec3(24.79,8.06,23.76);
 float rear=p.y<10.44?38.62:p.y<15.49?31.25:p.y<20.1?26.16:12.71;
 float hall=smoothstep(rear-.51,rear-.068,p.z)*(1.-smoothstep(l.x-.77,l.x+.54,p.z))*(1.-smoothstep(l.y-.11,l.y+.29,abs(p.x)))*(1.-smoothstep(3.28,3.61,p.y-l.z))*smoothstep(-.39,.04,p.y-l.z);
 bool a=p.x>0.&&p.z>33.5;
 vec3 s=a?vec3(3.01,43.334,34.18):p.x<0.?vec3(-2.821,36.92,30.18):vec3(2.936,32.76,19.213);
 float stair=(1.-smoothstep(1.,1.24,abs(p.x-s.x)))*smoothstep(s.z-.75,s.z,p.z)*(1.-smoothstep(s.y,s.y+.39,p.z));
 float incline=a?6.84:p.x<0.?12.21:15.81;
 float rise=a?5.37:p.x<0.?3.6:7.95;
 float ly=incline+rise*clamp((s.y-p.z)/(s.y-s.z),0.,1.);
 stair*=smoothstep(-.31,.09,p.y-ly)*(1.-smoothstep(2.73,3.18,p.y-ly));
 return max(stair,hall);
}
void main(){
 if(reflecting&&(wp.y-datum)*clipSide<.004)discard;
 #ifdef BLOSSOM
 if(spring<.064||bake)discard;
 #endif
 vec3 col=C;
 if(!bake&&wp.y>slice)discard;
 #if defined(BARK) || defined(CUT) || defined(LEAF) || defined(WILD) || defined(ROPE)
 if(!bake&&orbitSpan>2.){
 float distC=distance(cameraPosition,wp);
 float freeRadius=clamp(orbitSpan*.283,.42,55.);
 if(distC<freeRadius)discard;
 }
 #endif
 #ifdef CUT
 vec4 a=texture2D(albedo,st);
 if(a.a<.41)discard;
 if(frost>.36&&wp.y<12.&&length(wp.xz-vec2(-51.,31.))<10.){
 float shed=texture2D(detail,wp.xz*.61+wp.y*.38).r;
 if(shed+.17*a.r<.518*frost)discard;
 }
 col*=a.rgb*1.51;
 col*=.56+1.1*texture2D(detail,wp.xz*.86+wp.y*.46).g;
 #endif
 if(bake&&wp.y>13.&&length((wp.xz-sun.xz/sun.y*(wp.y+3.)-vec2(-49.,33.))/vec2(16.,17.))<1.)discard;
 if(bake&&wp.y>90.&&length(wp.xz)<176.&&cameraPosition.y<570.)discard;
 if(bake){gl_FragColor=vec4(1.);return;}
 vec3 n=normalize(N);
 #ifndef COAT
 if(!gl_FrontFacing)n=-n;
 #endif
 vec3 eye=normalize(cameraPosition-wp);
 float gloss=.055;
 float rough=.82,ao=1.,metal=0.,soaked=0.;
 vec3 reflected=vec3(0.);
 float coatings=0.;
 #ifdef VISITOR
 vec2 weaveUV=vec2(local.x+.851*local.z,local.y+.27*local.z);
 float dThread=clamp(1.-length(fwidth(weaveUV))*92.,0.,1.);
 float fibers=sin(weaveUV.x*1721.)*sin(weaveUV.y*2061.);
 float grade=texture2D(detail,weaveUV*2.56).r;
 float fleck=texture2D(detail,weaveUV*13.24).g;
 float flesh=smoothstep(.02,.29,col.r-col.b)*smoothstep(.58,.74,col.r);
 float shell=1.-flesh;
 col*=.729+.301*grade+.266*fleck+shell*fibers*.137*dThread;
 vec3 grain=texture2D(detail,weaveUV*9.121).rgb-.5;
 n=normalize(n+grain*shell*.308+vec3(.057*shell*dThread*fibers));
 rough=.879-.288*flesh;gloss=.056+.091*flesh;
 float stain=smoothstep(.03,.427,local.y);
 col*=mix(vec3(.731,.61,.513),vec3(1.),stain);
 #endif
 #ifdef FISH
 float patchColor=texture2D(detail,local.xz*vec2(2.47,1.42)+.03*local.y).g;
 float fishMark=sin(local.z*18.7+local.y*12.6+col.g*4.)+.71*cos(local.x*21.3+local.z*9.2)+.12*sin(127.*local.z-89.*local.x);
 vec3 pigment=mix(vec3(.965,.164,.032),vec3(1.,.66,.051),smoothstep(.28,.83,col.g));
 pigment=mix(pigment,vec3(.986,.887,.758),smoothstep(.58,.69,fishMark));
 pigment=mix(pigment,vec3(.137,.064,.026),smoothstep(1.17,1.34,fishMark));
 float scaleGrid=abs(cos(st.x*62.83+sin(st.y*61.82))*cos(st.y*106.81));
 float backScale=.62+.36*clamp(n.y+.54,0.,1.);
 float belly=1.-smoothstep(-.132,-.05,local.y);
 pigment=mix(pigment,vec3(.934,.734,.576),.74*belly);
 col=pigment*(.86+.14*scaleGrid)*backScale;
 if(abs(local.x)>.156||local.z<-.347)col=mix(col,vec3(.86,.462,.21),.52);
 float fin=smoothstep(.157,.183,abs(local.x))+.83*(1.-smoothstep(-.397,-.318,local.z));
 float stripe=.6+.4*cos((st.x+st.y*.17)*62.83);
 col=mix(col,mix(vec3(.904,.377,.129),vec3(.97,.823,.529),stripe),min(.85,fin*.64));
 gloss=.241;rough=.288;
 // The scales have staggered rows and only their outer edge catches a glint.
 vec2 tile=vec2(st.x*28.,st.y*24.);
 tile.x+=.5*mod(floor(tile.y),2.);
 vec2 koiEdge=fract(tile)-.5;
 float cresc=length(vec2(koiEdge.x,koiEdge.y*.839+.164));
 float visible=1.-smoothstep(.16,.64,length(fwidth(tile)));
 float serr=exp(-abs(cresc-.488)*26.)*visible;
 gloss+=serr*.331;
 col*=1.-.111*serr;
 n=normalize(n+serr*vec3(.032,.053,-.142));
 if(st.x<-.4){
 if(st.x< -1.46){col*=.427+.419*st.y;gloss=.153;}
 else{
 col=mix(vec3(.009,.012,.011),vec3(.989,.598,.184),smoothstep(.221,.269,st.y)*(1.-smoothstep(.407,.526,st.y)));
 gloss=.781;rough=.12;
 col+=vec3(.71)*exp(-dot(local.yz-vec2(.067,.365),local.yz-vec2(.067,.365))*51587.);
 }
 }
 #endif
 #ifdef LILY
 vec2 padUV=vec2(st.x*6.01+.16,st.y);
 vec2 dir=vec2(cos(padUV.x),sin(padUV.x));
 vec2 lily=dir*st.y;
 vec4 micro=texture2D(detail,.72*lily+vec2(.12,.36));
 float veinDist=sin(padUV.x*9.)*st.y;
 float trace=exp(-abs(veinDist)*131.);
 float fiber=sin(72.*st.y+10.*abs(veinDist)+micro.g*12.);
 float sub=pow(abs(fiber),13.)*smoothstep(.13,.79,st.y);
 float rimPad=smoothstep(.9,.993,st.y);
 col*=.71+.463*micro.g+.131*micro.r;
 col=mix(col,vec3(.703,.767,.224),clamp(trace*.64+.137*sub+.317*rimPad,0.,.92));
 n.xz+=.093*(micro.rg-.36)+dir*(.011*fiber+.005*sub)+vec2(dir.y,-dir.x)*.091*trace;
 // Rounded beads on the waxy leaf. Water sheets between beads once wet.
 vec2 pc=lily*9.9;
 vec2 cell=floor(pc);
 vec2 delta=fract(pc)-.5;
 vec2 jit=texture2D(detail,cell*.3144+.54).rg;
 delta+=.39*(jit-.44);
 float scaleD=min(.05+.17*jit.x*jit.y+.072*wet,.27);
 float bead=(1.-smoothstep(scaleD*.79,scaleD,length(delta)))*smoothstep(.36,.61,jit.g+rain*.22);
 float highlight=pow(max(.0,1.-length(delta/scaleD-vec2(.214,.329))),7.);
 col=mix(col,col*.71+vec3(.027,.046,.04)+highlight*2.13,bead);
 n=normalize(n+vec3(delta.x,.03,delta.y)*bead/.095);
 gloss=.089+.72*bead;rough=.428-.315*bead;
 #endif
 #ifdef PETAL
 if(st.y<1.01){
 float petalGroove=.48+.52*sin(88.14*st.x+.412*sin(st.y*8.+st.x*11.61));
 float transparency=.142+.334*pow(abs(st.x-.5)*2.,1.81);
 col*=.87+.154*petalGroove+.169*texture2D(detail,wp.xz*6.+wp.y*.45).g;
 n=normalize(n+.064*vec3(petalGroove-.5,.39,0.));
 col+=vec3(.233,.071,.083)*transparency;
 }
 rough=.414;gloss=.131;
 #endif
 #ifdef PAPER
 float motes=texture2D(detail,wp.xy*1.37+wp.zz).r;
 float k=sin(floor(wp.x*1.16)*3.+wp.z+clockT*.49);
 // Oiled paper over latticed windows. Shadow of activity behind the screen.
 vec2 f=vec2(st.x-.54+.197*sin(clockT*.51+floor(wp.x/4.)),st.y-.084);
 float g=1.-smoothstep(.007,.048,dot(f-vec2(0.,.334),f-vec2(0.,.334)));
 g+=.88*(1.-smoothstep(.086,.291,length(f*vec2(1.,.57))))*(1.-smoothstep(.14,.3,f.y));
 col*=vec3(1.,.89,.71)*(.61+.49*motes+.055*k-.36*g*(.5+.5*sin(1.5+floor(wp.x/5.))))*(.96+.49*moon);
 float gallery=smoothstep(22.7,24.2,wp.y)*(1.-smoothstep(26.07,27.81,wp.y))*(1.-smoothstep(7.,9.51,abs(wp.x)))*smoothstep(24.7,25.,wp.z);
 col*=mix(vec3(1.),vec3(1.512,.847,.861),gallery);
 gl_FragColor=vec4(col,1.);return;
 #endif
 #ifdef LAMP
 float ribs=pow(max(.0,cos(st.x*75.4)),14.);
 float lathe=smoothstep(.13,.28,st.y)*(1.-smoothstep(.72,.87,st.y));
 float hot=lathe*(.92+.08*sin(5.*clockT+wp.z*3.));
 col=mix(col*vec3(1.,.44,.19),vec3(1.72,.91,.39),hot*.93);
 col*=.95-.22*ribs-.23*pow(abs(cos(st.y*21.)),22.);
 float remote=slice<49.?0.:smoothstep(4.,22.,distance(cameraPosition,wp));
 float mask=1.-remote*.989*insideWood(wp)*(1.-.74*moon);
 gl_FragColor=vec4(col*(1.+.32*moon)*mask,1.);return;
 #endif
 #ifdef GLYPH
 float glyph=smoothstep(.24,.68,texture2D(albedo,st).r);
 float stain=texture2D(detail,wp.xy*1.67+wp.z*.103).g;
 col=mix(col*(.713+.443*stain),vec3(1.16,.853,.49),glyph);
 if(glyph>.6){
 gl_FragColor=vec4(col*(.823+.282*moon)*(.731+.511*stain),1.);return;
 }
 #endif
 #ifdef WEFT
 vec2 weave=st*vec2(137.,112.);
 float linen=texture2D(detail,wp.xy*.81+wp.zz*.271).r;
 col*=.82+.41*linen+.026*cos(weave.x)*sin(weave.y);
 rough=.87;
 #endif
 #ifdef SILK
 float thread=texture2D(detail,st*2.).r;
 col*=.69+thread*.63+.083*sin(st.y*370.);
 rough=.91;
 #endif
 #ifdef CERAMIC
 float mottled=texture2D(detail,wp.xy*2.09+wp.z).r;
 col*=.54+.96*mottled;rough=.26;gloss=.47;
 #endif
 #ifdef ROPE
 float cord=st.x*3.-st.y*repeatV.y*2.;
 float strand=cos(cord*6.283);
 float hair=texture2D(detail,vec2(st.x*1.69,st.y*repeatV.y)).r;
 col*=.54+hair*.76-.19*pow(.5+.5*strand,3.);
 rough=.97;
 vec3 m=vec3(.37*sin(cord*6.283),.23*strand,.95);
 n=perturb(n,wp,st,m);
 #endif
 #ifdef BRONZE
 vec2 uv=wp.xy*1.52+wp.zy*.73;
 float pits=texture2D(detail,uv).g;
 float ox=smoothstep(.34,.509,pits+.051*n.y)*.83;
 col=mix(col*(.59+pits*.69),vec3(.21,.32,.263),ox);
 rough=.32+ox*.55;gloss=.42;metal=.58*(1.-ox);
 #endif
 #if defined(PARD) || defined(DEER)
 #ifndef ATTENDANT
 // The same broken spots run across the skin and the actual guard hairs.
 float seed=fract(52.982*fract(dot(floor(local.xy*vec2(840.,920.)+local.z*363.),vec2(.06711,.005837))));
 float fibers=(seed-.5)*.014;
 float x=local.x,y=local.y,z=local.z;
 float k=11.21;
 #ifdef DEER
 k=15.68;
 #endif
 vec2 uv0=vec2(x*k+.197*sin(26.*y+x*8.),y*k*1.13+abs(z)*.71+.176*sin(x*26.-y*7.));
 uv0+=vec2(fibers,-fibers)*3.21;
 float r=3.,a=0.;
 vec2 tile=floor(uv0);
 for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
 vec2 near=tile+vec2(float(i),float(j));
 vec3 h=fract(vec3(near.xyx)*vec3(.1031,.11369,.13787));
 h+=dot(h,h.zyx+19.19);
 vec3 value=fract((h.xxy+h.yxx)*h.zyx);
 vec2 d=uv0-near-.5-(value.xy-.5)*.695;
 float m=length(vec2(d.x,(.78+.31*value.x)*d.y))*(.86+.315*value.y);
 if(m<r){r=m;a=2.*value.z-1.;}
 }
 float border=min(.135,.025+fwidth(r)*.33);
 float nap=.972+fibers*12.+.071*sin(local.y*44.+x*26.);
 #ifdef PARD
 if(x>-.598&&x<.629&&y<1.055){
 float mask=smoothstep(-.632,-.532,x)*(1.-smoothstep(.573,.646,x));
 vec3 fur=mix(vec3(.865,.852,.794),vec3(.619,.611,.564),smoothstep(.49,.771,y));
 fur+=vec3(.054,.077,.024)*smoothstep(.734,.85,y)*(1.-smoothstep(.0,.11,abs(z)));
 float spot=1.-smoothstep(.297+.092*a-border,.311+.084*a+border,r);
 if(a>.07)spot-=.37*(1.-smoothstep(.08,.165,r));
 if(y<.378)spot=1.-smoothstep(.141,.236,r);
 col=mix(col,mix(fur,vec3(.115,.118,.112),spot),mask);
 }
 #else
 if(x>-.53&&x<.61&&y>.15&&y<1.322&&min(col.r,col.g)>.09){
 float area=smoothstep(-.543,-.367,x)*(1.-smoothstep(.503,.61,x))*(1.-smoothstep(1.226,1.299,y))*smoothstep(.717,.84,y);
 vec3 fur=mix(vec3(.939,.826,.657),vec3(.632,.368,.174),smoothstep(.738,.935,y));
 float spot=(1.-smoothstep(.286+.072*a-border,.286+.072*a+border,r))*smoothstep(.766,.848,y);
 #ifdef HERD
 vec3 warm=mix(vec3(.107,.057,.034),vec3(1.059,.891,.652),.263+.46*a);
 col=mix(col,mix(fur*vec3(.849,.843,.93),warm,spot),area*.956);
 #else
 col=mix(col,mix(fur,vec3(.139,.067,.029),spot),area*.937);
 #endif
 }
 #endif
 col*=nap;
 gloss=.028;
 #ifdef COAT
 col*=.78+.58*seed;
 #endif
 #else
 float iridescence=pow(1.-abs(dot(n,eye)),2.);
 col*=1.01+.47*iridescence;
 gloss=.23;
 #endif
 #endif
 vec3 hutCoord;float hutWeight=lodge(wp,hutCoord);
 #ifdef TEX
 vec2 uv=st;
 #ifdef TIMBER
 uv=woUV;
 #endif
 #ifdef PANEL
 uv=woUV.yx*.77;
 #endif
 #ifdef HEART
 // Unlike a regular branch the inner trunk exposes both end and side grain.
 float inside=1.-smoothstep(7.2,10.1,abs(wp.x));
 vec2 plane=abs(n.x)>.71?wp.zy:abs(n.y)>.78?wp.xz:wp.xy;
 if(inside>.31&&wp.z>11.5&&wp.y<27.28&&insideWood(wp)>.39)uv=plane*.296;
 if(wp.z<-.1)uv=plane/5.9;
 #endif
 #ifdef BARK
 uv+=vec2(.037,.014)*sin(st.yx*5.3+wp.y*.61)+.026*cos(st.yx*9.7+wp.x*.71);
 #endif
 vec3 tex=texture2D(albedo,uv).rgb;
 vec3 dp=texture2D(normMap,uv).rgb*2.-1.;
 vec3 orm=texture2D(surfaceData,uv).rgb;
 ao=mix(.69,1.01,orm.r);
 rough=clamp(orm.g,.186,.99);
 float exposure=.52;
 float upness=smoothstep(.03,.86,n.y);
 dp.xy*=.89;
 #ifdef BARK
 vec2 densityUV=wp.xz*.134+vec2(.072,-.036)*wp.y;
 vec3 ridges=texture2D(normMap,uv*3.1).xyz*2.-1.;
 dp.xy+=.33*ridges.xy;
 vec3 rainwash=texture2D(detail,densityUV*.55).rgb;
 float moss=smoothstep(.59,.8,n.y*.279+.182+rainwash.g*.61+texture2D(detail,uv*2.59).g*.22);
 vec3 live=texture2D(mossMap,uv*1.41+wp.yy*.18).rgb;
 #ifdef HEART
 float shadeWood=1.-smoothstep(13.,34.,wp.y);
 moss*=.62*shadeWood+.052;
 tex*=vec3(1.18,1.02,.89);
 tex*=.78+.36*rainwash.g;
 #endif
 tex=mix(tex*vec3(1.079,.947,.847),live*vec3(.81,.96,.71),moss);
 gloss=.08;
 #endif
 #ifdef STONE
 vec3 offsetStone=wp;
 if(wp.z< -467.)offsetStone+=vec3(1240.,0.,650.);
 // The three projections are sampled in world space. Use the face
 // slope only as a blending weight to avoid texture smearing.
 vec2 rockUV=abs(n.y)>.62?offsetStone.xz:abs(n.x)>.641?offsetStone.zy:offsetStone.xy;
 // Wet rock is darker underneath a thin specular skin. A chalk band
 // extends slightly above the moving waterline.
 bool gorge=wp.x< -961.&&wp.z< -478.;
 bool islet=length(wp.xz-vec2(-51.,26.))<43.;
 if(islet||gorge){
 float heightP=wp.y+(islet?4.63:9.);
 float stripe=texture2D(detail,wp.xz*.15+wp.y*.033).g;
 float hairline=texture2D(detail,rockUV*.441).r;
 float deep=1.-smoothstep(-.091,.518,heightP-.381*stripe);
 float soak=1.-smoothstep(.129,1.68,heightP-.733*stripe);
 float veilWater=texture2D(detail,vec2(.113*(wp.x+.481*wp.z),wp.y*.012)).g;
 float ribbon=smoothstep(.287,.706,veilWater+.131*hairline);
 float seeping=gorge?smoothstep(-594.,-707.,wp.z+.2*wp.y):1.-smoothstep(2.,12.,wp.z);
 float film=clamp(soak+seeping*(.13+.91*ribbon),0.,1.);
 float vein=wp.y+.17*wp.x-.046*wp.z+1.033*sin(wp.x*.27+wp.z*.123)+stripe*.72;
 float banding=sin(.783*vein+sin(.61*vein+stripe*.717));
 float breakline=pow(abs(cos(.43*vein+1.269*stripe)),14.);
 float boughMoss=smoothstep(.381,.639,n.y*.34+.2*stripe+hairline*.64+.171*seeping);
 vec3 mossTint=texture2D(mossMap,rockUV*.19+wp.y*.117).rgb;
 vec3 layerN=pow(abs(n),vec3(4.));
 layerN/=dot(layerN,vec3(1.))+.0001;
 vec3 flakes=texture2D(albedo,offsetStone.xy*.453).rgb*layerN.z+
 texture2D(albedo,offsetStone.xz*.371).rgb*layerN.y+texture2D(albedo,offsetStone.zy*.401).rgb*layerN.x;
 tex*=.596+flakes*.914;
 if(gorge)tex*=vec3(.867,.95,1.04);
 tex*=.931+.176*hairline+(gorge?.134:.054)*banding-.163*breakline;
 tex=mix(tex,mossTint*vec3(.684,.886,.613),boughMoss*(1.-.93*deep)*.89);
 tex*=vec3(1.)-vec3(.554,.479,.362)*film;
 tex+=vec3(.103,.104,.072)*(soak-deep)*hairline;
 gloss=mix(.116,.46,film);rough=mix(.91,.267,film*.877);
 dp+=texture2D(normMap,rockUV*.711).xyz*.386-.193;
 }
 #endif
 #ifdef GROUND
 tex=mix(tex,texture2D(detail,uv*.186).rgb,.19);
 #endif
 #ifdef TILE
 float soot=texture2D(detail,uv*.348).g;
 float growth=smoothstep(.483,.703,soot*.67+orm.b*.12+texture2D(detail,uv*3.12).r*.385)*upness;
 tex=mix(tex*1.06,texture2D(mossMap,uv*2.11).rgb,growth);
 rough=mix(.425,.87,growth);
 gloss=.17;
 #endif
 #if defined(TIMBER) || defined(PANEL)
 vec2 stainUV=(wp.xz+vec2(.41,-.57)*wp.y)*.41;
 vec3 lichen=texture2D(mossMap,stainUV).rgb;
 float abrasion=texture2D(detail,stainUV*.741).g;
 float damage=smoothstep(.446,.591,abrasion+orm.b*.19);
 float weather=smoothstep(.535,.703,abrasion+.109*upness+texture2D(detail,stainUV*2.1).g*.113);
 if(abs(wp.x)<8.31&&wp.z>12.12&&wp.z<51.1&&wp.y>6.67)weather*=.083;
 if(wp.y>86.6&&wp.y<93.2&&wp.z<-413.7&&wp.z>-458.&&abs(wp.x-710.)<7.7)weather*=.17+.54*smoothstep(4.9,7.62,abs(wp.x-710.));
 weather*=1.-.982*hutWeight;
 damage*=1.-.512*hutWeight;
 tex*=vec3(1.24,1.24,1.13);
 tex=mix(tex,mix(vec3(.411,.29,.204),vec3(.66,.521,.39),orm.r),damage*.42);
 tex=mix(tex,lichen*vec3(.715,.92,.624),weather*.864);
 col=mix(col,vec3(.84,.85,.63),weather*.73);
 #endif
 n=perturb(n,wp,uv,normalize(dp));
 col*=tex*1.75;
 #endif
 #ifdef WILD
 vec2 layer=wp.xz*.021+vec2(.032,-.043)*wp.y;
 float twig=texture2D(detail,layer).g;
 float leaf=texture2D(detail,layer*4.03).r;
 float lump=texture2D(detail,layer*.186).r;
 n=normalize(n+vec3(twig-.31,leaf-.32,lump-.35)*2.5);
 col*=.33+twig*.47+leaf*.47+lump*.28;
 col*=vec3(.87,1.,.91);
 #endif
 #ifdef WATER
 vec2 q=wp.xz;
 float cataract=1.-smoothstep(-614.,-548.,wp.z);
 vec2 flowBed=wp.xz+vec2(.071*sin(wp.x*3.),-clockT*(2.66+.422*cos(wp.x*.67)));
 vec2 wav=texture2D(detail,q*.062+vec2(.023,-.015)*clockT).rg+texture2D(detail,q*.127-clockT*.021).gr-vec2(.644);
 wav+=cataract*(texture2D(detail,flowBed*vec2(.13,.041)).gb-.327)*.914;
 n=normalize(vec3(wav.x*.74,1.,wav.y*.76));
 float skyglow=pow(1.-abs(dot(n,eye)),2.);
 col*=.76+.61*skyglow;
 float fres=pow(1.-abs(dot(n,eye)),3.);
 col=mix(col,vec3(.68,.89,.96),fres*.88+.25);
 gloss=.78;
 #endif
 #ifdef FALL
 float current=texture2D(detail,st*vec2(1.6,.17)+vec2(.0,-clockT*.405)).g;
 float wave=texture2D(detail,st*vec2(.47,.059)+vec2(.0,-clockT*.209)).g;
 col*=.42+current*.85+wave*1.36;
 #endif
 #ifdef CASCADE
 vec2 q=vec2(wp.x*.172+wp.z*.037,st.y*4.2-.57*clockT);
 float a=texture2D(detail,q*vec2(.93,.14)).g;
 float b=texture2D(detail,q*vec2(3.76,.64)+vec2(0.,.031*clockT)).g;
 float c=texture2D(detail,q*vec2(.23,.49)).g;
 float cascadeEdge=smoothstep(.0,.095,min(st.x,1.-st.x));
 float froth=clamp(.31+.55*a+.64*b+.39*c+.28*st.y,0.,1.41);
 if(b+c<.33+.16*(1.-cascadeEdge)+st.y*.056)discard;
 col*=vec3(.95,1.03,1.06)*froth;
 n=normalize(vec3(.52-a,.64+b,1.));
 #endif
 #ifdef BUD
 col*=.2+moon*.83;
 gl_FragColor=vec4(col,1.);return;
 #endif
 #ifdef SPIRIT
 float freq=sin(wp.y*5.6-clockT*1.7);
 float rim=pow(max(0.,1.-abs(dot(eye,n))),1.43);
 gl_FragColor=vec4(vec3(.24,1.,.85)*(.47+rim*1.6+.08*freq),.38+rim*.58);return;
 #endif
 #ifdef LIT
 gl_FragColor=vec4(col*(1.24+moon*.35),1.);return;
 #endif
 #if defined(LEAF) || defined(WILD)
 if(spring>.01){
 float flash=smoothstep(.28,.49,texture2D(detail,wp.xz*.085+wp.y*.18).r);
 col*=mix(vec3(1.),vec3(1.24,1.14,.91),spring);
 #ifdef CUT
 float blossom=1.-smoothstep(6.7,9.41,length((wp-vec3(-54.,5.69,30.))*vec3(1.,.96,1.)));
 float distanceFade=smoothstep(78.,141.,length(wp.xz));
 float scatter=smoothstep(.42,.64,texture2D(detail,wp.xz*.012).g)*distanceFade*.82;
 vec3 blush=mix(vec3(.79,.199,.34),vec3(1.24,.949,.844),flash);
 col=mix(col,blush,spring*max(scatter,blossom)*(.54+.446*flash));
 #endif
 }
 if(autumn>.001){
 float varTint=texture2D(detail,wp.xz*.064+wp.y*.041).g;
 vec3 warm=mix(vec3(.843,.317,.092),vec3(1.24,.916,.197),smoothstep(.134,.563,varTint+.097*sin(.19*wp.x+.17*wp.z)));
 float green=clamp((col.g-col.b)*6.,.0,1.);
 #if defined(LILY) || defined(WEED)
 green*=.217;
 #endif
 col=mix(col,warm*(col.g*.93+col.r*.26),autumn*green);
 }
 #endif
 float shelter=insideWood(wp);
 #if !defined(FALL) && !defined(CASCADE) && !defined(WATER) && !defined(PARD) && !defined(DEER) && !defined(SILK)
 if(frost>.001||wet>.001){
 if(wp.y> -4.62){
 vec2 pat=wp.xz*.157+wp.yz*.076;
 float variation=texture2D(detail,pat).g;
 float grain=texture2D(detail,pat*5.11).g;
 float weight=n.y;
 #if defined(LEAF) || defined(WILD)
 weight=.463+abs(n.y)*.51;
 #endif
 #ifdef LILY
 weight*=.79;
 #endif
 float veneer=smoothstep(.23,.54,weight*.71+.54*variation+.35*grain-.185);
 float openSky=skyExposure(wp);
 float snow=smoothstep(.0,.94,frost)*veneer*(1.-shelter)*openSky;
 float under=smoothstep(-.77,.38,weight)*mix(.55,1.,variation);
 soaked=under*wet*(1.-shelter)*(.128+.872*openSky);
 col=mix(col*(1.-soaked*.271),mix(vec3(.537,.622,.689),vec3(1.08,1.085,1.12),.57+variation*.54),snow);
 rough=mix(mix(rough,.217,soaked),.87,snow);metal*=1.-snow;
 gloss+=soaked*.16;
 }
 }
 #endif
 float nd=dot(n,sun);
 float diff=max(0.,nd);
 float nl=clamp(n.y*.5+.5,.0,1.);
 float sh=shadow(wp+normalize(N)*pixel*65.);
 float gobo=texture2D(detail, (wp.xz-sun.xz/sun.y*wp.y)*.014).g;
 float gaps=smoothstep(.21,.5,gobo);
 float open=smoothstep(.25,.47,texture2D(detail,(wp.xz-sun.xz/sun.y*wp.y)*.061).g);
 sh=max(sh,(.045+.49*gaps*open)*smoothstep(-.2,.65,n.y)*.86);
 sh*=.45+.85*gaps;
 // Local penumbra beneath the high canopy. The tiny leaves, stone lips and
 // animals cast centimetre-scale shadows in the opening at the trailhead.
 float edge=1.-smoothstep(12.15,15.17,length((wp-vec3(0.,2.,114.9))*vec3(1.,1.14,.93)));
 if(edge>.002){
 float vis=understorySky(wp+normalize(N)*.0084);
 vec2 top=wp.xz-sun.xz*wp.y/sun.y;
 vec2 sunPatch=vec2(top.x-1.72,top.y-112.);
 float gap=1.-smoothstep(4.6,8.3,length(sunPatch*vec2(.684,1.13)));
 float lit=smoothstep(.209,.422,texture2D(detail,top*.127).g);
 float closeShadow=vis*(.19+1.09*lit+.39*gap)*(.39+.586*gap);
 sh=mix(sh,closeShadow,edge);
 }
 float garden=(1.-smoothstep(10.,21.,length(wp.xz-vec2(-49.,33.))))*(1.-smoothstep(8.,14.,wp.y));
 sh*=1.-.31*garden;
 if(garden>.01)sh+=garden*.113*open;
 #ifdef LEAF
 diff=.26+.77*abs(nd);
 nl=.67+.30*n.y;
 gloss=.09;
 col*=mix(vec3(1.),vec3(1.33,1.14,.64),max(-nd,0.)*sh);
 #endif
 vec3 sky=mix(vec3(.24,.205,.21),vec3(.54,.65,.72),nl);
 sky*=mix(vec3(1.),vec3(.28,.45,.72),moon);
 vec3 ray=mix(vec3(1.42,1.29,1.01),vec3(.22,.41,.72),moon);
 // Microfacet specular with Smith visibility and Schlick Fresnel.
 ray*=mix(vec3(1.),vec3(1.091,.828,.619),autumn);
 ray*=1.-cloudCover*.83;
 float sunset=dusk*(1.-moon);
 sky*=1.-edge*.303;
 ray*=mix(vec3(1.),vec3(1.53,.753,.432),sunset);
 sky*=mix(vec3(1.),vec3(.832,.736,.923),sunset);
 float lowSun=1.-smoothstep(.4,2.67,abs(wp.y-.8));
 sky+=vec3(.17,.069,.034)*(dusk+.73*moon)*garden*(.58+.42*lowSun);
 ray+=vec3(.19,.093,.014)*garden*(1.-moon)*(1.-cloudCover);
 sky*=mix(vec3(1.),vec3(.861,.941,1.12),cloudCover);
 sky+=lightning*vec3(.53,.61,.781);
 sh*=1.-shelter;
 sky=mix(sky,vec3(.237,.189,.149)*(.48+.71*nl),shelter);
 // Outside the chambers, trace visibility against a second field of the
 // eaves, parent branches and 11 suspended homes. Use the geometric normal
 // to avoid shimmering as the fine normal map minifies in the distance.
 vec3 geom=normalize(N)*(gl_FrontFacing?1.:-1.);
 vec3 courtUV=(wp+geom*.393-vec3(-80.,-8.,-23.))/vec3(160.,88.,96.);
 float bnd=max(max(abs(courtUV.x-.5),abs(courtUV.y-.5)),abs(courtUV.z-.5));
 float yard=(1.-smoothstep(.459,.499,bnd))*(1.-shelter);
 vec2 irradiance=vec2(1.,0.);
 if(yard>.004){
 irradiance=texture(u_court,courtUV).rg;
 float ambient=smoothstep(.063,.759,irradiance.r);
 sky*=mix(vec3(1.),mix(vec3(.39,.32,.348),vec3(.982,1.024,1.066),ambient),yard);
 sh*=1.-yard*.39*(1.-ambient);
 }
 float noV=max(dot(n,eye),.01),noL=max(nd,0.);
 vec3 halfLight=normalize(eye+sun);
 float noH=max(dot(n,halfLight),.0),voH=max(dot(eye,halfLight),.0);
 float a2=pow(max(.19,rough),4.);
 float denom=noH*noH*(a2-1.)+1.;
 float distribution=a2/max(.00001,3.14159*denom*denom);
 float kSmith=(rough+1.)*(rough+1.)*.125;
 float vis=max(.001,4.*(noL*(1.-kSmith)+kSmith)*(noV*(1.-kSmith)+kSmith));
 vec3 f0=mix(vec3(.04),col,metal);
 vec3 fresnel=f0+(1.-f0)*pow(1.-voH,5.);
 vec3 specBRDF=distribution*noL*fresnel/vis;
 float spec=pow(noH,24.)*gloss;
 vec3 result=col*(sky*(.68+.32*ao)+ray*diff*sh*.98)*(1.-.34*metal)*ao;
 result+=ray*(sh*(.78*spec+.57*min(vec3(1.8),specBRDF))+.016*pow(max(0.,1.-abs(dot(n,eye))),3.));
 // The probe field encodes visible lamp irradiance, the dominant incoming
 // direction, a warm bounce and the visibility of the exterior openings.
 if(shelter>.001){
 vec3 axis=normalize(N)*(gl_FrontFacing?1.:-1.);
 vec3 pos=(wp+axis*.136-vec3(-9.,5.4,10.8))/vec3(18.,23.04,44.64);
 vec4 direct=texture(u_lamps,pos);
 vec4 fill=texture(u_rebound,pos);
 float energy=direct.a*direct.a*13.;
 vec3 flux=direct.rgb*2.-1.;
 float lit=clamp(.376*(1.-length(flux))+.87*max(0.,dot(n,flux)),0.,1.);
 float candle=.982+.023*sin(3.17*clockT+wp.z*1.5)+.019*cos(6.2*clockT+wp.x*2.);
 float key=energy*lit*candle;
 float ambient=fill.r*fill.r*1.37;
 float contact=smoothstep(.016,.83,fill.g);
 float ambientOcc=.33+.67*contact;
 float vent=.38*fill.b*fill.b;
 float openDoor=wp.y<10.9?50.64:wp.y<15.5?40.53:wp.y<20.6?36.78:24.79;
 float sill=smoothstep(openDoor-6.5,openDoor,wp.z)*(1.-smoothstep(1.,3.1,abs(wp.x)));
 float day=(.11+vent*1.22+sill*.61)*(.16+.84*fill.a)*(1.-moon*.87)*(1.-cloudCover*.44);
 vec3 sunRoom=vec3(.71,.92,1.12)*day;
 vec3 roomLamp=vec3(1.12,.64,.295)*key+vec3(1.,.49,.252)*ambient;
 vec3 faint=vec3(.119,.085,.063)*(.54+.74*nl);
 vec3 roomLit=(sunRoom+roomLamp+faint)*col*ao*ambientOcc;
 vec3 halfLamp=normalize(eye+normalize(flux+vec3(.001)));
 float sheen=pow(max(dot(n,halfLamp),.0),mix(162.,15.,rough))*gloss;
 roomLit+=vec3(1.09,.762,.423)*sheen*min(energy,2.9)*(.47+.82*metal);
 // The eye adjusts to the inside of the bole on the approach.
 float outside=smoothstep(10.8,25.,distance(cameraPosition,wp))*(1.-moon*.67)*step(600.,slice);
 result=mix(result,roomLit*(1.-.881*outside),shelter);
 }
 // Delicate lamps reflected from wood and lath. Preserve daylight in open bays.
 if(hutWeight>.001){
 vec3 texPoint=hutCoord+geom*vec3(.00573,.02444,.00382);
 vec4 beam=texture(u_lodges,texPoint);
 vec4 diffuseB=texture(u_lodges,texPoint+vec3(.5,0.,0.));
 float energy=beam.a*beam.a*13.;
 vec3 axisB=beam.rgb*2.-1.;
 float flicker=.98+.041*sin(5.4*clockT+wp.z*.74)+.016*cos(clockT*8.3+wp.x);
 float visibility=clamp(.27*(1.-length(axisB))+.922*max(.0,dot(n,axisB)),0.,1.);
 float warmth=energy*visibility*flicker;
 float contact=.37+.63*smoothstep(.052,.861,diffuseB.g);
 float ambient=diffuseB.r*diffuseB.r*1.37;
 float day=diffuseB.b*diffuseB.b*(1.-moon)*(.527-.37*cloudCover);
 vec3 specDir=normalize(eye+normalize(axisB+vec3(.001)));
 float sheen=pow(max(dot(n,specDir),.0),mix(132.,11.,rough))*gloss;
 vec3 lamplight=vec3(1.06,.627,.329)*warmth+vec3(1.,.524,.276)*ambient+vec3(.674,.884,1.05)*day;
 vec3 living=result*contact+col*lamplight*ao*contact;
 living+=vec3(1.23,.716,.364)*sheen*min(energy,1.95)*(.61+.47*metal);
 float distanceView=1.-.832*smoothstep(13.,54.,length(cameraPosition-wp))*(1.-.433*moon);
 result=mix(result,living,hutWeight*distanceView);
 }
 float brush=irradiance.g*irradiance.g*3.79;
 result+=col*vec3(1.201,.597,.243)*(.126+.297*moon)*min(1.37,brush)*yard*(.97+.032*sin(clockT*3.293+wp.x*3.62+wp.y));
 // Warm bounce below the curved arcades and the shaded red eave.
 if(wp.y>22.33&&wp.y<30.7&&abs(wp.x)<9.72&&wp.z>21.){
 vec3 gap=vec3(abs(wp.x)-3.82,wp.y-25.6,wp.z-26.);
 float porch=1.-smoothstep(.31,3.57,length(gap*vec3(.581,1.,.68)));
 result+=vec3(1.,.418,.213)*col*(.086+.081*moon)*porch*(1.-shelter);
 #if defined(TIMBER) || defined(PANEL) || defined(WEFT) || defined(SILK)
 float dye=smoothstep(23.1,24.,wp.y)*(1.-smoothstep(28.14,30.27,wp.y))*smoothstep(23.6,25.36,wp.z);
 result*=mix(vec3(1.),vec3(1.03,.87,.848),dye);
 #endif
 }
 // Local warm light spill and soot at the eaves, before atmospheric scattering.
 if(abs(wp.x)<76.&&abs(wp.x)>19.&&wp.z>-3.&&wp.z<23.&&wp.y>12.&&wp.y<43.){
 float glow=0.;
 for(int i=0;i<11;i++){
 vec3 dp=wp-porches[i];
 vec3 q=vec3(abs(dp.x)-2.04,dp.y,dp.z);
 float side=1./(1.+dot(q,q)*1.32);
 float broad=1./(1.+dot(dp,dp)*.36);
 glow+=max(.0,side*1.21+broad*.82-.037);
 }
 result+=col*vec3(1.33,.716,.31)*glow*(.083+moon*.19);
 }
 #ifdef WATER
 result+=vec3(.055,.146,.161)*(1.-moon*.7);
 if(wp.z< -625.){
 vec2 stream=q*vec2(.136,.037)-vec2(.046,.278)*clockT;
 float crest=texture2D(detail,stream+wav*.059).g;
 float froth=texture2D(detail,stream*2.11-vec2(.01,.071)*clockT).r;
 float falloff=smoothstep(.71,1.11,st.y);
 float boils=1.-smoothstep(.04,.47,st.y);
 float fall=smoothstep(.61,.897,crest+.37*froth+.373*boils+.162*falloff);
 result=mix(result*vec3(.617,.721,.886),vec3(.484,.688,.733)*(.867-.59*moon),fall*.814);
 }
 #endif
 #ifdef CASCADE
 result=mix(result,col*(.92-.38*moon),.7)+(.017+.072*st.y)*(1.-moon*.8);
 #endif
 #ifdef FALL
 result+=vec3(.19,.22,.23)*(1.-moon*.64);
 #endif
 // Secondary canopy filter, warm skylight on the south-facing overstory
 float corridor=1.-smoothstep(5.,16.,abs(wp.x));
 float face=smoothstep(100.,121.,wp.z)*(1.-smoothstep(1.5,7.,wp.y))*(1.-smoothstep(126.,152.,wp.z))*(1.-smoothstep(18.,33.,abs(wp.x)));
 result*=1.-face*(.218+.456*(1.-corridor));
 // Pools cast from three gaps in the overstory. Work perpendicular to
 // the sun to keep the light on the same geometry as the viewer moves.
 if((wp.z>5.&&wp.z<69.&&abs(wp.x)<71.&&wp.y<59.)&&shelter<.998){
 vec2 groundSun=wp.xz-sun.xz*wp.y/sun.y;
 vec2 west=groundSun-vec2(8.33,6.72);
 vec2 east=groundSun-vec2(69.419,-6.04);
 vec2 center=groundSun-vec2(2.56,39.14);
 float gapA=exp(-dot(west*vec2(.19,.14),west*vec2(.19,.14)));
 float gapB=exp(-dot(east*vec2(.154,.118),east*vec2(.154,.118)));
 float gapC=exp(-dot(center*vec2(.085,.16),center*vec2(.085,.16)));
 float rad=.91*gapA+1.29*gapB+.65*gapC;
 float leafMask=texture2D(detail,groundSun*.193+.18).g;
 float shafts=rad*(.083+1.158*smoothstep(.294,.461,leafMask))*(.38+1.262*gaps);
 float trans=.244+.781*diff;
 #ifdef LEAF
 trans=.214+.67*abs(nd);
 #endif
 float spill=(1.-moon)*(1.-cloudCover*.95)*(1.-shelter)*(1.-.644*yard*(1.-irradiance.r));
 result+=col*vec3(1.759,1.584,1.171)*shafts*trans*spill;
 }
 #ifdef SILK
 float street=smoothstep(28.,34.,wp.y)*(1.-smoothstep(45.,49.,wp.y));
 result+=col*(.516+.69*gaps)*street*(1.-moon)*(1.-cloudCover*.69);
 #endif
 #if defined(BRONZE) || defined(TIMBER) || defined(PANEL)
 if(wp.z>25.&&wp.z<29.5&&abs(wp.x)<4.3&&wp.y>24.1&&wp.y<28.61){
 float nimbus=1.-smoothstep(1.29,3.721,length((wp-vec3(0.,25.97,28.31))*vec3(.61,.82,2.06)));
 result+=col*vec3(.131,.027,.018)*nimbus*(1.-moon*.68);
 }
 #endif
 #if defined(LEAF)
 if(edge>0.){
 float underleaf=1.-smoothstep(.66,3.121,length((wp-vec3(-7.7,4.04,119.))*.92));
 float bough=1.-smoothstep(.5,2.78,length(wp-vec3(8.51,6.3,119.)));
 float rim=max(.19,abs(dot(n,sun)))*(.25+.62*open+.61*gaps);
 float S=1.19*underleaf+3.52*bough;
 result+=col*vec3(1.06,.986,.532)*rim*S*(1.-moon)*(1.-cloudCover*.93);
 }
 #endif
 #ifdef LILY
 for(int i=0;i<12;i++){
 vec4 visitor=hyla[i];
 vec3 toad=wp-visitor.xyz;
 float d=dot(toad,toad);
 if(d>.162||visitor.w<.01)continue;
 vec2 q=toad.xz/(.066*visitor.w);
 float diffY=abs(toad.y);
 float contact=exp(-.97*dot(q,q)-diffY*39.);
 vec2 padOffset=q+sun.xz*.761;
 float blocked=exp(-.846*dot(padOffset,padOffset)-diffY*12.);
 result*=1.-.788*contact-.357*blocked*(1.-cloudCover)*(1.-moon)*.73;
 }
 #endif
 #ifdef PETAL
 float transmitted=.35+.49*max(.0,dot(-n,sun));
 result+=col*vec3(.671,.563,.417)*transmitted*(1.-.72*cloudCover)*(1.-.91*moon);
 #endif
 #ifdef DEER
 #ifdef HERD
 vec3 fillHerd=mix(vec3(.211,.274,.314),vec3(.203,.416,.761),moon);
 float throat=smoothstep(1.137,1.38,local.y)*(1.-smoothstep(1.468,1.647,local.y))*(1.-smoothstep(.04,.119,abs(local.z)));
 result*=vec3(.814,.926,1.)*(.974+.17*seed);
 result+=vec3(.193,.131,.086)*throat*(.554+seed*.769);
 float napRim=pow(1.-clamp(abs(dot(eye,n)),.0,1.),2.5);
 result+=col*fillHerd+vec3(.434,.349,.239)*napRim*(1.-.54*moon)*(.34+.66*max(.0,n.y));
 #endif
 result+=col*vec3(1.26,1.141,.776)*(.081+.283*max(.0,dot(n,sun))+.075*nl)*(1.-moon)*(1.-cloudCover);
 #endif
 #ifdef VISITOR
 float wrapDay=(1.-.83*moon)*(1.-.713*cloudCover);
 result*=mix(1.,.844,shell);
 float scatterFace=pow(max(0.,dot(eye,-sun)),3.);
 result+=vec3(1.089,.636,.429)*flesh*wrapDay*(.247*scatterFace+.055);
 float selvedge=pow(max(0.,1.-abs(dot(n,eye))),3.);
 result+=col*vec3(.979,.862,.724)*wrapDay*(.142+.573*selvedge+.105*nl);
 #ifdef SYLVAN
 result+=col*vec3(1.04,.923,.717)*wrapDay*(.41*max(.0,dot(n,sun))+.196+smoothstep(2.08,2.27,wp.y)*(.471+.26*gaps));
 #endif
 #endif
 #ifdef WATCHER
 float row=pow(1.-max(0.,dot(n,eye)),2.);
 float glint=smoothstep(.72,.92,col.g);
 result+=col*(vec3(.369,.471,.52)*.31+vec3(.969,.889,.624)*(.42*row+.328*max(0.,dot(sun,n))))*(1.-moon*.82);
 result+=vec3(.84,.433,.213)*glint;
 #endif
 #ifdef PARD
 result*=vec3(.749,.822,.814);
 result+=col*vec3(.52,.641,.734)*(.138+.245*nl)*(1.-moon)*(.92-.733*cloudCover);
 #endif
 #ifdef GROUND
 vec2 hoof=wp.xz-vec2(7.802,113.);
 vec2 paw=wp.xz-vec2(9.041,116.5);
 vec2 staff=wp.xz-vec2(3.061,120.96);
 result*=1.-.58*exp(-dot(hoof,hoof)*2.5)-.67*exp(-dot(paw,paw)*2.4)-.73*exp(-dot(staff,staff)*8.7);
 #endif
 #ifdef CUT
 float high=smoothstep(45.,54.,wp.y)*(1.-smoothstep(77.,90.,wp.y))*(1.-smoothstep(51.1,63.6,length(wp.xz)));
 // Transmitted sunlight along the upper edge of each leaf. The crown
 // profile is in world space and follows the dipping branch tips.
 float rimHeight=wp.y+.35*(wp.z-13.)+.0047*wp.x*wp.x-.06*wp.x;
 float crownLayer=smoothstep(60.63,69.22,rimHeight)*(1.-smoothstep(72.58,82.46,wp.y));
 float leafSun=1.-smoothstep(-14.51,31.71,wp.x);
 float twinkle=smoothstep(.373,.684,a.g)*smoothstep(.29,.715,st.y)*(.73+gaps*.483);
 float overstory=high*(1.-moon)*(1.-.82*frost)*(1.-.83*cloudCover);
 result*=1.-.57*overstory*(1.-.581*crownLayer);
 float canopyMargin=1.-smoothstep(57.,62.,wp.y+wp.z*.28-.021*wp.x);
 result*=1.-.24*overstory*(1.-leafSun)*canopyMargin;
 result+=col*vec3(1.09,1.,.691)*overstory*(.028+.093*gaps+.219*twinkle+(1.73+2.37*twinkle)*(.138+leafSun)*crownLayer*(.35+gaps))*(.57+.56*nl);
 result+=vec3(.554,.594,.381)*overstory*leafSun*crownLayer*twinkle;
 if(wp.z>103.&&wp.z<142.&&abs(wp.x)<30.)result*=.716;
 float crownWest=smoothstep(42.,49.,wp.y)*(1.-smoothstep(62.,67.,wp.y))*(1.-smoothstep(34.,52.,abs(wp.x)))*smoothstep(6.,19.,wp.z);
 result*=mix(vec3(1.),vec3(.77,.843,.694),crownWest*overstory);
 
 float gold=(1.-smoothstep(3.1,6.21,length((wp-vec3(-20.5,8.4,62.1))*vec3(1.1,.77,1.))))*(1.-moon)*(1.-cloudCover)*(1.-frost);
 result+=col*vec3(1.63,1.43,.956)*gold*(.73+.44*nl);
 float highSky=smoothstep(82.,96.,wp.y)*exp(-abs(wp.z)*.031);
 result*=1.-.42*highSky;
 float waterLeaf=(1.-smoothstep(1.64,4.17,length(wp-vec3(-7.,3.1,119.))));
 result+=col*vec3(1.33,1.14,.652)*waterLeaf*(.229+.94*gaps)*(1.-moon)*(1.-.78*cloudCover);

 #endif
 #ifdef BARK
 result*=1.-.29*face;
 float backwood=smoothstep(49.,71.,wp.y)*(1.-smoothstep(115.,146.,wp.y))*(1.-smoothstep(9.,43.,wp.z));
 result*=mix(vec3(1.),vec3(.353,.443,.411),backwood*(1.-moon));
 float mother=(1.-smoothstep(12.,18.,abs(wp.x)))*smoothstep(18.,35.,wp.y)*(1.-smoothstep(55.,62.,wp.y));
 result*=mix(vec3(1.),vec3(.692,.71,.709),mother*(1.-moon));
 float eastEaves=smoothstep(2.,13.,wp.x)*(1.-smoothstep(19.,34.,wp.x))*smoothstep(16.,24.,wp.z)*(1.-smoothstep(44.,52.,wp.z));
 result*=mix(vec3(1.),vec3(.592,.657,.738),eastEaves*(1.-moon));
 
 float hardBank=(1.-smoothstep(1.58,4.91,abs(wp.y+4.63)))*(1.-smoothstep(25.,37.,length(wp.xz-vec2(-49.,27.))));
 result*=1.-.31*hardBank;
 #ifdef HEART
 result*=vec3(.768,.736,.752);
 #endif
 vec2 sunPoint=vec2(-12.-.311*(wp.y-36.),wp.y);
 float twistBark=(1.-smoothstep(.4,6.16,abs(wp.x-sunPoint.x)+1.83*sin(.41*wp.y)))*(1.-smoothstep(9.,23.,abs(wp.z-16.)))*smoothstep(7.,29.,wp.y)*(1.-smoothstep(39.,49.,wp.y));
 // Copper-coloured bounce under the sunlit crown and the pendant row.
 float upperArms=smoothstep(34.51,48.61,wp.y)*(1.-smoothstep(54.,62.43,wp.y))*(1.-smoothstep(29.,46.,abs(wp.x)))*smoothstep(5.741,16.14,wp.z)*(1.-smoothstep(26.8,36.5,wp.z));
 float underLeaf=(.24+.67*nl+.236*diff)*(.27+.85*gaps);
 result+=vec3(1.32,.752,.463)*col*upperArms*underLeaf*(.422+.274*moon)*(1.-cloudCover*.704);
 result+=col*vec3(1.29,1.57,1.71)*twistBark*(1.-shelter)*(.043+3.616*open*open)*(.291+.89*diff)*(1.-moon)*(1.-cloudCover);
 #endif
 // Absorption in the sheltered porch and the blue light below a living bough.
 float arcades=(1.-smoothstep(20.,29.,abs(wp.x)))*(1.-smoothstep(3.,7.,abs(wp.y-22.7)))*smoothstep(15.,21.,wp.z)*(1.-smoothstep(34.,41.,wp.z));
 float undercut=(1.-smoothstep(.41,1.35,abs(wp.y-22.39)))*(1.-smoothstep(25.1,30.,wp.z));
 result*=1.-arcades*undercut*.423*(1.-shelter);
 float fringe=smoothstep(15.,28.,abs(wp.x))*(1.-smoothstep(70.,83.,abs(wp.x)))*smoothstep(12.,20.,wp.y)*(1.-smoothstep(34.,45.,wp.y))*(1.-smoothstep(13.,28.,abs(wp.z-12.)));
 result*=mix(vec3(1.),vec3(.564,.583,.627),fringe*(1.-moon));
 #if defined(TIMBER) || defined(SOLID)
 float straw=1.-smoothstep(2.91,5.26,length((wp-vec3(-50.612,46.86,12.61))*vec3(.85,1.38,1.16)));
 result+=col*vec3(1.921,1.442,.658)*straw*(.283+.984*nl)*(1.-moon)*(1.-cloudCover);
 #endif
 // Traced radiance through the folds of the awnings, individual pottery
 // and the gate beams. Interpolate in world space so light stays on its lamp.
 if(regional&&wp.x>690.&&wp.x<730.&&wp.z>-501.&&wp.z<-401.){
 vec3 p=wp-vec3(710.,87.,-478.);
 vec3 uv=(wp+geom*.139-vec3(697.52,85.3,-469.02))/vec3(24.96,10.4,60.32);
 float boxRange=max(max(abs(uv.x-.5),abs(uv.y-.5)),abs(uv.z-.5));
 float w=1.-smoothstep(.403,.49,boxRange);
 float arch=1./(1.+.039*dot(p-vec3(0.,6.,17.),p-vec3(0.,6.,17.)));
 result+=col*vec3(1.29,.68,.29)*arch*(.62+.38*moon)*(1.-.69*w);
 if(w>.002){
 uv.x*=.5;
 vec4 direct=texture(u_trade,uv),fill=texture(u_trade,uv+vec3(.5,0.,0.));
 vec3 axis=2.*direct.rgb-1.;
 float exposure=direct.a*direct.a*13.;
 float diffused=.31*(1.-length(axis))+.89*max(0.,dot(n,axis));
 float flicker=.98+.03*sin(p.z+2.5*clockT)+.018*cos(5.2*clockT+8.*p.x);
 float bounced=fill.r*fill.r*1.22;
 float aoTrade=.42+.58*smoothstep(.07,.78,fill.g);
 float daylight=(1.-.91*moon)*(1.-cloudCover*.77);
 vec3 light=vec3(1.095,.569,.235)*(flicker*diffused*exposure*.93)
           +vec3(.951,.524,.247)*bounced+vec3(.173,.332,.446)*daylight*fill.b*fill.b;
 vec3 halfSpot=normalize(eye+normalize(axis+vec3(.001)));
 float shine=pow(max(.0,dot(n,halfSpot)),mix(124.,17.,rough))*gloss;
 vec3 lit=(result*(.757+.24*fill.g)+col*ao*light+col*vec3(.071,.044,.021))*aoTrade;
 lit+=vec3(1.,.653,.292)*shine*min(2.,exposure)*(.5+.68*metal);
 result=mix(result,lit,w);
 }
 }
 if(length(wp.xz-vec2(-195.,890.))<76.){
 result+=vec3(.018,.114,.124)*exp(-abs(wp.y-3.)*.172)*(.79+.35*sin(wp.x));
 }
 if(wp.y< -4.63&&(min(length((wp.xz-vec2(-51.,26.))/vec2(32.,39.5)),length((wp.xz-vec2(61.,-19.))/vec2(22.5,26.)))<1.14||(regional&&wp.y< -9.))){
 vec2 ca=(wp.xz+sun.xz*wp.y*.47)*.291;
 result*=vec3(.82,.95,.974)*(.97+.12*sin(wp.y*.41));
 float q=texture2D(detail,ca+clockT*vec2(.061,.034)).r;
 float p=texture2D(detail,ca.yx-clockT*vec2(.037,.081)).g;
 float rays=exp(-abs(p-q+.034*cos(wp.z))*.94*46.);
 result+=col*vec3(.32,.64,.62)*rays*(1.-moon*.76)*(1.-cloudCover*.79);
 result+=vec3(.023,.076,.061);
 #ifdef FISHLING
 float gleam=sin(11.*wp.x+4.*wp.y+clockT*3.6);
 vec3 halfVec=normalize(eye+sun);
 result=col*(.74+.32*nl)+result*.35+vec3(.44,.51,.66)*pow(max(dot(halfVec,n),0.),11.);
 result+=vec3(.16,.161,.167)*pow(max(.0,gleam),6.);
 #endif
 #ifdef FISH
 result=col*(.49+.44*nl)+result*.385+vec3(.106,.148,.173)*pow(1.-noV,4.);
 result*=.87+.28*open;
 #endif
 }
 // Light reflected through the high gap on the left grazes the terrace.
 if(wp.z>14.&&wp.z<65.&&wp.y<34.){
 float spill=1.-smoothstep(.5,8.4,abs(wp.x+14.2+.39*(wp.y-18.)-.43*sin(wp.z*.71)));
 float scatter=spill*smoothstep(1.8,19.,wp.y)*(1.-smoothstep(24.,36.,wp.y));
 result+=col*vec3(1.81,1.61,1.16)*scatter*open*(.31+.78*diff)*(1.-moon)*(1.-cloudCover);
 }
 if(wp.z>12.&&wp.y<27.5){
 float adapt=slice<49.?0.:smoothstep(5.4,18.4,distance(cameraPosition,wp));
 result*=1.-.746*adapt*shelter*(1.-moon*.78);
 }
 gl_FragColor=vec4(result,1.);
}`
const postVertex=`varying vec2 v; void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`
const screen=core+`
varying vec2 v;
uniform sampler2D colors,depth,shade,halo,detail,sprayFilm;
uniform bool wetFrame;
uniform mat4 invVP;
uniform vec2 texel;
uniform float nearZ,farZ,haze,density,strength;
float meters(float z){return nearZ*farZ/(farZ+z*(nearZ-farZ));}
float rand(vec2 a){return fract(52.982*fract(dot(a,vec2(.06711056,.00583715))));}
vec3 point(vec2 uv,float z){vec4 p=invVP*vec4(uv*2.-1.,z*2.-1.,1.);return p.xyz/p.w;}
float phash(vec2 p){vec3 h=fract(vec3(p.xyx)*.1031);h+=dot(h,h.yzx+33.33);return fract((h.x+h.y)*h.z);}
float field(vec2 p){
 vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(phash(i),phash(i+vec2(1.,0.)),f.x),mix(phash(i+vec2(0.,1.)),phash(i+1.),f.x),f.y);
}
float clouds(vec2 p){
 mat2 m=mat2(1.61,1.22,-1.22,1.61);
 float v=field(p)*.5;p=m*p+12.;v+=.25*field(p);p=m*p+9.;v+=.125*field(p);p=m*p+12.;v+=.0625*field(p);p=m*p+4.;v+=.03125*field(p);return v;
}
// The upper sea of clouds occupies a real slab. The staggered samples
// follow the viewing ray only up to the nearest branch or flying bird.
vec3 cloudShelf(vec3 col,vec3 dir,float limit,float blendSky){
 vec3 O=cameraPosition;
 float v=dir.y;
 float a=(9348.-O.y)/(v+.000017),b=(9808.-O.y)/(v+.000017);
 float first=max(0.,min(a,b)),last=min(limit,max(a,b));
 if(last<first||last-first<.1||first>12400.)return col;
 vec3 sky=mix(vec3(.172,.328,.564),vec3(.37,.564,.736),smoothstep(.0,4344.,first));
 vec3 light=mix(vec3(1.36,1.311,1.127),vec3(1.563,.817,.398),dusk);
 float dt=min(198.,(last-first)/27.);
 vec3 p=O+dir*(first+dt*(.048+.917*phash(floor(gl_FragCoord.xy))));
 vec3 integrated=vec3(0.);
 float transmit=1.,forward=pow(max(.0,dot(sun,dir)),7.);
 for(int i=0;i<27;i++){
 float level=(p.y-9348.)*.002173913;
 vec2 uv=p.xz*.00161+clockT*vec2(.008,.002);
 float mass=field(uv*.698)*.58+.278*field(uv*1.733+17.1);
 vec3 n=texture2D(detail,uv*.247+vec2(level*.071,.13*level)).rgb;
 float cum=mass+n.g*.179+.071*field(uv*7.+level*4.)+.08*cloudCover;
 float thick=smoothstep(.11,.236,level)*smoothstep(.131,.391,cum-level*.63);
 float dense=1.-exp(-thick*dt*.0164);
 float edge=1.-smoothstep(.197,.447,cum-level*.61);
 float glow=mix(.162,.781,smoothstep(.369,.943,level))+.213*edge+.217*forward;
 float shadow=field(.698*uv+vec2(-.264,.209)*(.912-level));
 vec3 scatter=mix(sky,light,clamp(glow-.217*shadow,0.,1.));
 scatter*=(.813+.282*n.r)*(1.-.366*cloudCover);
 integrated+=dense*transmit*scatter;
 transmit*=1.-dense;
 if(transmit<.016)break;
 p+=dt*dir;
 }
 integrated*=mix(vec3(1.),vec3(.064,.12,.232),moon);
 vec3 haze=mix(vec3(.648,.819,1.),vec3(.096,.139,.242),moon);
 vec3 result=col*transmit+integrated;
 result=mix(result,haze,(1.-transmit)*smoothstep(1626.,9401.,first)*.784);
 return mix(col,result,blendSky);
}
uniform mat4 reflectedVP;
uniform sampler2D reflection,refDepth;
uniform vec4 rings[6],impulse,knocks[5],plunges[11];
uniform float mirrorWeight;
const float pondLevel=-4.63;
float pondDistance(vec2 p){return min(length((p-vec2(-51.,26.))/vec2(32.,39.5)),length((p-vec2(61.,-19.))/vec2(22.5,26.)));}
vec2 ripple(vec2 pt,vec4 event){
 float age=clockT-event.z;
 vec2 dp=pt-event.xy;
 float d=length(dp);
 float r=(d-age*1.12)/event.w;
 if(age<0.||age>3.2||r>1.1||r<-1.34)return vec2(0.);
 return dp*(.083*sin(r*18.)/(d+.044))*smoothstep(.0,.166,d)*exp(-r*r*4.-age*.86);
}
vec2 impact(vec2 p,float t){
 vec2 id=floor(p),offset=vec2(phash(id),phash(id.yx+3.))*.72+.14;
 vec2 delta=fract(p)-offset;
 float d=length(delta),age=fract(t+phash(id+4.11));
 float w=d-.42*age;
 return delta/(d+.024)*.152*cos(101.*w)*exp(-w*w*114.)*(1.-age);
}
// A jet forms an irregular, aerated impact area. Outgoing rings spread
// across the reflected scene and the returning eddy carries foam sideways.
vec4 shocks(vec2 p){
 bool river=p.x<-700.&&p.y<-523.;
 bool east=p.x>34.&&p.x<89.&&p.y<6.&&p.y>-52.;
 bool local=east||(p.x<-37.&&p.x>-89.&&p.y<30.);
 if(!river&&!local)return vec4(0.);
 vec4 outflow=vec4(0.);
 for(int i=0;i<11;i++){
 if(river&&i<4||local&&(east?(i<2||i>3):i>1))continue;
 vec4 centre=plunges[i];
 float r=1.314+sqrt(centre.z)*.594;
 vec2 q=p-centre.xy;
 q.x-=clamp(q.x,-centre.z*.438,centre.z*.438);
 q.y*=.84;
 float d=length(q);
 if(d>r*4.71)continue;
 vec2 dr=q/(.116+d);
 float noise=field(p*.91+clockT*.394)+.45*field(p*2.71-dr*clockT*.62);
 float s=d/r+.34*(noise-.7);
 float ring=cos(d*3.9-5.61*clockT+noise*2.74)+.5*cos(d*7.47-7.73*clockT+noise*2.);
 float rolling=(1.-smoothstep(.11,4.67,s));
 float sheet=1.-smoothstep(.31,1.38,s);
 outflow.xy+=dr*.061*ring*rolling+sheet*(texture2D(detail,p*.278-clockT*vec2(.224,.091)).rg-.33)*.48;
 float foamW=(1.-smoothstep(.198,1.1,s))*.881+.316*rolling*smoothstep(.36,1.33,ring);
 outflow.z=max(outflow.z,foamW);
 outflow.w=max(outflow.w,rolling*rolling);
 }
 return outflow;
}
vec3 waveNormal(vec2 pt){
 vec2 u=pt*.12+clockT*vec2(.031,.025);
 vec2 m=texture2D(detail,u).rg+texture2D(detail,pt*.31-clockT*vec2(.079,.051)).gr;
 vec2 n=(m-vec2(.682,.716))*.073*wind;
 n.x+=.011*sin(pt.x*2.21+pt.y*.58+clockT*2.1)+.013*cos(pt.y*3.84-clockT*2.3);
 n.y+=.009*cos(pt.x*3.51+pt.y*.55+clockT*1.91)+.018*sin(pt.y*2.3-clockT*1.32);
 if(rain>.01)n+=rain*(impact(pt*1.25,clockT*1.47)+impact(pt*2.43,clockT*1.91));
 for(int i=0;i<6;i++)n+=ripple(pt,rings[i]);
 bool shallow=pt.x>-87.&&pt.x<-15.&&pt.y>-17.2&&pt.y<69.2;
 if(shallow)n+=(gridSample(pt).xy-.5019607843)*.572;
 for(int i=0;i<5;i++)n+=ripple(pt,knocks[i])*(shallow?.798:2.45);
 n+=shocks(pt).xy;
 return normalize(vec3(n.x,1.,n.y));
}
vec3 pondShade(vec3 p,vec3 dir,float pathLength,vec3 mist,float behind){
 vec3 normal=waveNormal(p.xz);
 vec4 rt=reflectedVP*vec4(p,1.);
 vec2 tex=rt.xy/rt.w*.5+.5;
 vec2 refractUV=v+normal.xz*.008*min(behind,1.);
 vec2 at=clamp(tex+normal.xz*vec2(.22,.136),.001,.999);
 vec3 reflectRay=reflect(dir,normal);
 vec3 sky=mix(vec3(.43,.728,.924),vec3(.896,.963,.977),.21+.57*cloudCover+.24*field(reflectRay.xz*6.+clockT*.08));
 sky=mix(sky,vec3(1.12,.635,.476)*(.59+.46*pow(max(dot(sun,reflectRay),0.),2.)),dusk);
 sky*=mix(vec3(1.),vec3(.16,.291,.472),moon);
 vec3 image=texture2D(reflection,at).rgb;
 float reflectZ=texture2D(refDepth,at).x;
 float edge=max(abs(tex.x-.5),abs(tex.y-.5));
 float limit=(1.-smoothstep(.45,.51,edge))*mirrorWeight*(1.-smoothstep(.2,3.,abs(datum-p.y)));
 float refFog=1.-exp(-.002*meters(reflectZ));
 if(reflectZ>.999999)image=sky;
 else image=mix(image,mist,refFog*.58);
 image=mix(sky,image,limit);
 float fresnel=.024+.976*pow(1.-clamp(-dot(normal,dir),0.,1.),4.73);
 vec3 bottom=texture2D(colors,refractUV).rgb;
 if(meters(texture2D(depth,refractUV).x)<pathLength*.56)bottom=texture2D(colors,v).rgb;
 vec3 medium=mix(vec3(.017,.123,.224),vec3(.038,.383,.383),.37+.56*field(p.xz*.13));
 medium*=vec3(1.,.956,1.)*(1.-cloudCover*.38)*(1.-moon*.78);
 vec3 transmittance=exp(-vec3(.411,.215,.157)*max(0.,behind));
 float sheen=smoothstep(.091,.436,field(p.xz*.077+normal.xz*.37));
 medium=mix(medium,vec3(.129,.339,.457)*(1.-moon*.77),sheen*.41);
 vec3 water=mix(medium,bottom*vec3(1.16,1.07,1.08),transmittance);
 float imageWeight=.121+.86*fresnel+.257*sheen*smoothstep(.54,3.,behind);
 vec3 result=mix(water,image*(1.-.193*cloudCover),min(.92,imageWeight));
 float cream=clouds(reflectRay.xz/(.259+abs(reflectRay.y))*1.97+clockT*vec2(.048,.025));
 float gap=field(p.xz*.064+normal.xz*.74);
 vec3 rays=mix(vec3(.745,.887,.965),vec3(1.29,.672,.386),autumn);
 result+=rays*pow(max(.0,cream-.281),1.6)*(.27+.32*fresnel)*smoothstep(.21,.81,gap)*(1.-cloudCover)*(1.-.89*moon);
 vec2 hc=p.xz*.76+clockT*vec2(.093,.067);
 vec3 highlights=texture2D(detail,hc+normal.xz*.31).rgb*.65+texture2D(detail,mat2(.87,.48,-.48,.87)*hc*.68-clockT*.12).ggr*.35;
 float dapple=smoothstep(.178,.44,field(p.xz*.094));
 float sparkles=pow(smoothstep(.414,.638,highlights.g+normal.z),3.)*dapple;
 float sparkle=sparkles*1.53+pow(max(0.,dot(reflectRay,sun)),243.)+pow(max(0.,dot(reflectRay,sun)),2452.)*2.;
 result+=vec3(.971,.89,.731)*sparkle*(1.-moon*.76)*(1.-cloudCover);
 result+=vec3(.74,.97,1.)*smoothstep(.113,.227,length(normal.xz))*.45;
 result+=vec3(.008,.026,.044);
 result+=vec3(.437,.136,.037)*dusk*(1.-moon)*(.34+sheen)*smoothstep(.57,5.,behind)*(.6+normal.x*2.);
 float shores=(1.-smoothstep(.184,1.32,behind))*smoothstep(.44,.991,frost);
 vec2 ice=p.xz*.363;
 float crystal=smoothstep(.25,.575,field(ice+.32*normal.xz)+.18*field(ice*11.1));
 result=mix(result,vec3(.682,.807,.883)*(.69+.31*crystal)*(1.-moon*.65),shores*.62*crystal);
 float fringe=smoothstep(.34,.55,highlights.g)*exp(-max(.0,behind)*2.1);
 result+=vec3(.43,.55,.52)*fringe*(1.-.73*moon);
 result*=1.-.38*exp(-max(.0,behind)*1.27);
 result*=.86+.131*field(p.xz*.14);
 vec4 eddy=shocks(p.xz);
 if(eddy.w>.001){
 float a=field(p.xz*.82+.411*normal.xz-clockT*vec2(.104,.196));
 float b=field(p.xz*3.62+.526*a+normal.xz*.98-clockT*.491);
 float c=field(p.xz*11.39+b+.919*normal.xz+.742*clockT);
 float lace=a*.57+b*.28+c*.15;
 float filigree=1.-smoothstep(.012,.061,abs(lace-.531));
 float scatter=smoothstep(.413,.81,lace+eddy.z-.261);
 float whiten=clamp(.704*scatter+eddy.w*(filigree*.723+.406*eddy.z+.008),0.,.966);
 vec3 crest=vec3(.864,1.055,1.187)*(.79+.56*c)*(1.-.44*cloudCover)*(1.-.868*moon);
 result=mix(result,crest,whiten)+vec3(.034,.123,.171)*eddy.w*(1.-moon*.74);
 }
 for(int i=0;i<5;i++){
 float age=clockT-knocks[i].z;
 if(age>.0&&age<3.11){
 float d=length(knocks[i].xy-p.xz);
 float r=(d-age*1.12)/knocks[i].w+.062*(field(p.xz*3.1)-.5);
 float s=exp(-34.*r*r)*(1.-smoothstep(.241,2.93,age));
 float light=.024+.133*max(0.,cos(22.*r));
 result+=vec3(.93,1.19,1.27)*s*light*(1.-moon*.77);
 }
 }
 return result;
}
vec3 grade(vec3 x){
 vec3 high=max(vec3(0.),x-.678);
 x=min(x,vec3(.678))+.36*(1.-exp(-high*2.98));
 return max(vec3(0.),(x-.205)*1.076+.197);
}
void main(){
 float z=texture2D(depth,v).r;
 float d=meters(z);
 vec3 world=point(v,z), dir=normalize(world-cameraPosition);
 float distanceEye=length(world-cameraPosition);
 float noise=rand(gl_FragCoord.xy);
 vec3 x=texture2D(colors,v).rgb;
 float nearBlur=smoothstep(.054,.143,nearZ)*smoothstep(117.38,129.51,cameraPosition.z)*(1.-smoothstep(132.,143.,cameraPosition.z))*(1.-smoothstep(4.1,8.1,cameraPosition.y))*(1.-smoothstep(7.,21.,abs(cameraPosition.x)));
 float focal=meters(texture2D(depth,vec2(.5)).x);
 float aperture=nearBlur*(1.-smoothstep(2.08,9.88,d))*smoothstep(4.2,13.2,focal-d);
 // Natural focus falloff when looking through the lilies at the pond bank.
 // The focus remains on the leaf when the frog leaves the frame.
 float padFocus=distance(cameraPosition,vec3(-52.875,-4.556,38.555));
 float macroAmount=1.-smoothstep(.77,1.61,padFocus);
 float planeDist=mix(focal,padFocus,macroAmount*.97);
 float bokeh=clamp((abs(1./max(.23,d)-1./max(.19,planeDist))-.317)*.71,0.,.661);
 aperture=max(aperture,bokeh*macroAmount);
 if(aperture>.011&&orbitSpan<1.){
 float radius=aperture*min(12.46,.0112/texel.y);
 vec2 axis=vec2(cos(noise*6.283),sin(noise*6.283));
 float norm=1.;
 for(int j=1;j<=23;j++){
 vec2 t=v+texel*radius*axis*sqrt(float(j)*.043478);
 float R=meters(texture2D(depth,t).r);
 float w=1.-.91*smoothstep(.21,2.05,R-d);
 w*=1.-macroAmount*.991*smoothstep(.091,.366,d-R);
 x+=texture2D(colors,t).rgb*w;norm+=w;
 axis=mat2(-.7374,-.6755,.6755,-.7374)*axis;
 }
 x/=norm;
 }
 float occlusion=0.;
 vec2 axis=vec2(cos(noise*6.283),sin(noise*6.283));
 float radius=clamp(.68/d,.002,.045);
 for(int i=0;i<10;i++){
 vec2 uv=v+axis*radius*(texel/texel.y)*(.1+.09*float(i));
 float dz=d-meters(texture2D(depth,uv).r);
 occlusion+=smoothstep(.001*d,.009*d,dz)*(1.-smoothstep(.035*d,.082*d,dz));
 axis=mat2(-.7374,-.6755,.6755,-.7374)*axis;
 }
 x*=1.-.059*occlusion;
 float powSun=pow(max(0.,dot(dir,sun)),6.);
 vec3 mist=mix(vec3(.412,.574,.669),vec3(.88,.93,.92),powSun);
 mist=mix(mist,vec3(.852,.563,.478)+powSun*vec3(.51,.204,.047),dusk);
 mist=mix(mist,vec3(.091,.177,.326)+powSun*.17,moon);
 float excess=max(0.,distanceEye-152.)*smoothstep(.002,.0035,density);
 float air=1.-exp(-density*pow(distanceEye,.966)-excess*.0094);
 float hollow=(1.-smoothstep(128.,235.,length(cameraPosition.xz)))*(1.-smoothstep(58.,126.,cameraPosition.y));
 float crownShade=1.-smoothstep(42.,94.,abs(world.x));
 float clearing=smoothstep(108.,158.,distanceEye)*crownShade*smoothstep(2.,17.,world.y)*(1.-smoothstep(48.,73.,world.y));
 float early=(1.-moon)*(1.-dusk)*(1.-cloudCover);
 vec3 airLight=mix(vec3(.211,.364,.514),vec3(.71,.86,1.086),clearing);
 mist=mix(mist,airLight,hollow*early);
 air*=1.-.151*hollow;
 // Moist air around the two falls is cooler than the axis of the
 // sunlit court. Integrate it behind the bridge and in front of the
 // distant trunks. Strength fades as the camera leaves the hollow.
 vec3 fogAxis=cameraPosition+dir*min(distanceEye,147.);
 float wing=smoothstep(29.,68.,abs(fogAxis.x));
 float valleyDepth=1.-smoothstep(19.,48.,fogAxis.y);
 float channel=smoothstep(56.,137.,distanceEye)*hollow*early;
 float vapor=channel*(.239*wing*(.78+.693*valleyDepth)+.048*valleyDepth);
 float veilSky=smoothstep(124.,174.,distanceEye)*wing;
 mist=mix(mist,mix(vec3(.188,.344,.427),vec3(.308,.507,.569),veilSky),wing*early*hollow*.866);
 air+=vapor*(1.-air);
 float floorFog=haze*exp(-abs(world.y+.87)*.138)*smoothstep(16.,78.,distanceEye);
 // Sunlit vapour collecting in the small hollow behind the approach,
 // and the bright column of air through the break to the west.
 vec3 W=cameraPosition+dir*clamp(dot(vec3(-1.27,1.27,73.51)-cameraPosition,dir),0.,distanceEye);
 vec2 hollowXZ=(W.xz-vec2(-1.27,73.51))*vec2(.052,.058);
 float footGlow=exp(-dot(hollowXZ,hollowXZ)-abs(W.y+.71)*.227);
 footGlow*=smoothstep(8.,51.,distanceEye)*early*hollow;
 mist=mix(mist,vec3(.998,.909,.773),min(.926,footGlow*1.02));
 x=mix(x,mist,min(.999,air+(floorFog+.251*footGlow)*(1.-air)));
 vec3 L=vec3(-19.,36.,-10.)-cameraPosition;
 float distL=clamp(dot(L,dir),0.,distanceEye);
 vec3 hor=(dir*distL-L)*vec3(.037,.054,.035);
 float liftAir=exp(-dot(hor,hor))*smoothstep(39.,124.,distL)*early*hollow;
 liftAir*=.138+.849*smoothstep(-8.,22.,distanceEye-dot(L,dir));
 x+=vec3(.63,.887,1.176)*liftAir*.549;
 x+=vec3(.126,.121,.086)*footGlow;
 vec3 east=vec3(34.88,31.77,-26.)-cameraPosition;
 float de=clamp(dot(east,dir),0.,distanceEye);
 vec3 eastHit=(dir*de-east)*vec3(.034,.041,.037);
 float reflectedAir=exp(-dot(eastHit,eastHit))*smoothstep(45.,129.,de)*early*hollow*smoothstep(115.,157.,distanceEye);
 x+=vec3(.458,.712,.977)*reflectedAir*.411;
 if(z>=.9999999){
 x=mix(mix(mix(vec3(.425,.603,.697),vec3(.86,.94,.94),smoothstep(-.05,.26,dir.y)),vec3(.274,.56,.776),smoothstep(-.09,.88,dir.y)),vec3(.046,.069,.15),moon);
 vec3 sunset=mix(vec3(.998,.511,.249),vec3(.234,.246,.563),smoothstep(.04,.72,dir.y));
 x=mix(x,sunset,dusk*(1.-moon));
 x+=vec3(1.,.85,.6)*powSun*(1.-moon*.8);
 if(dir.y>.004&&cameraPosition.y<3500.){
 vec2 cloudPos=(dir.xz/max(.06,dir.y+.08)+cameraPosition.xz*.00032)*1.8;
 float cloudsAt=clouds(cloudPos+clockT*vec2(.033,.009));
 float coverage=smoothstep(.361-.267*cloudCover,.694-.23*cloudCover,cloudsAt)*smoothstep(.0,.22,dir.y);
 vec3 overcast=mix(vec3(.99,.992,.971),vec3(.46,.554,.609),cloudCover);
 overcast=mix(overcast,vec3(1.08,.646,.515)*(.68+.58*cloudsAt),dusk);
 x=mix(x,overcast*(1.-moon*.86),coverage*(.85+.14*cloudCover));
 float solar=clamp(dot(dir,sun),0.,1.);
 x+=vec3(1.5,1.33,1.07)*(1.-moon)*(1.-coverage*.78)*(smoothstep(.99981,.99995,solar)+pow( solar,543.)*.323);
 }
 // In a closed valley, long lines of sight into the sky still pass through
 // the same suspended water as the last belt of trees.
 float farMoist=hollow*(1.-smoothstep(19.,225.,cameraPosition.y))*.659;
 x=mix(x,mix(vec3(.279,.476,.597),vec3(.476,.665,.776),smoothstep(.12,.68,dir.y))*(1.-moon*.911),farMoist);
 if(dir.y<0.06)x=mix(x,mist,(1.-smoothstep(-.07,.06,dir.y)));
 if(moon>.1){
 vec2 celestial=dir.xz/(1.02+dir.y);
 vec2 cell=celestial*360.;
 float star=smoothstep(.993,1.,rand(floor(cell)))*(1.-smoothstep(.016,.31,length(fract(cell)-.5)));
 float ring=abs(dot(dir,normalize(vec3(.58,.56,.23)))-.63);
 x+=moon*(vec3(.51,.68,1.)*(star+exp(-ring*90.)*.32+exp(-ring*1100.)*.6)+vec3(1.,.94,.78)*smoothstep(.9984,.9988,dot(dir,sun)));
 }
 }
 // Distinct rain-fed west pool and the lower river system. Evaluate the
 // surface before aerial perspective so hovering above and diving use one bed.
 float waterRay=(pondLevel-cameraPosition.y)/(dir.y+.0000001);
 bool lake=pondDistance(cameraPosition.xz)<1.14;
 bool sub=lake?cameraPosition.y<pondLevel:(regional&&cameraPosition.y< -9.);
 bool overPool=false;
 if(waterRay>0.&&waterRay<distanceEye&&waterRay<490.){
 vec3 intercept=cameraPosition+dir*waterRay;
 overPool=pondDistance(intercept.xz)<1.163;
 }
 float surface=pondLevel;
 if(!overPool&&regional&&!lake){
 surface=-9.;
 waterRay=(-9.-cameraPosition.y)/(dir.y+.0000001);
 }
 if(!sub&&waterRay>.0&&waterRay<distanceEye&&(overPool||surface< -6.)){
 vec3 p=cameraPosition+dir*waterRay;
 bool within=overPool||(abs(p.x)<2000.&&abs(p.z)<1250.&&pondDistance(p.xz)>1.37&&z<.9999999);
 if(within){
 vec3 pond;
 if(waterRay<526.)pond=pondShade(p,dir,waterRay,mist,distanceEye-waterRay);
 else pond=vec3(.091,.285,.328)*(1.-.75*moon);
 distanceEye=waterRay;world=p;
 x=mix(pond,mist,1.-exp(-waterRay*density*.81));
 }
 }
 if(sub){
 float metersInWater=waterRay>0.?min(waterRay,distanceEye):distanceEye;
 float lift=smoothstep(-.48,.81,dir.y);
 float depth0=surface-cameraPosition.y;
 vec3 sea=mix(vec3(.024,.129,.159),vec3(.112,.428,.446),.35+.56*lift);
 sea*=exp(-.044*depth0)*(1.-moon*.72)*(1.-.31*cloudCover);
 float rayEnd=min(27.,metersInWater);
 vec3 through=exp(-vec3(.167,.086,.062)*metersInWater);
 if(waterRay>.0&&waterRay<distanceEye){
 vec3 p=cameraPosition+dir*waterRay;
 vec3 n=waveNormal(p.xz);
 float nd=clamp(dot(n,dir),.0,1.);
 // The sky window above the water is bounded by total internal reflection.
 float snell=smoothstep(.648,.701,nd);
 vec3 refr=refract(dir,-n,1.333);
 vec2 throughUV=clamp(v+n.xz*.181+(v-.5)*(1.-max(.0,refr.y))*.153,.002,.998);
 vec3 beyond=texture2D(colors,throughUV).rgb;
 if(texture2D(depth,throughUV).x>=.9999999)beyond=vec3(.725,.939,1.)*(1.-moon*.75);
 beyond*=vec3(.619,.857,.964);
 vec4 tc=reflectedVP*vec4(p,1.);
 vec2 samp=tc.xy/tc.w*.5+.5;
 vec2 at=clamp(samp+n.xz*vec2(.31,.25),.001,.999);
 vec3 floorImage=texture2D(reflection,at).rgb;
 float floorD=meters(texture2D(refDepth,at).x);
 float nearImage=mirrorWeight*exp(-max(0.,floorD-waterRay*.87)*.064)*(1.-smoothstep(.431,.53,max(abs(samp.x-.5),abs(samp.y-.5))));
 vec3 interior=mix(sea*1.17,floorImage*vec3(.64,.92,.982),.93*nearImage);
 float flash=pow(max(.0,dot(sun,refr)),17.);
 x=mix(interior,beyond*(1.04+flash*.6)+vec3(.072,.217,.23),snell);
 x+=vec3(.051,.13,.118)*pow(1.-abs(.668-nd),31.)*(1.-cloudCover);
 x+=vec3(.061,.149,.173)*max(.0,1.+n.z*7.)*smoothstep(.069,.21,length(n.xz));
 }
 x=mix(sea,x,through);
 // Project broken sun caustics into suspended particles along the actual ray.
 float shafts=0.;
 vec3 lightUnder=normalize(vec3(sun.x*.716,1.,sun.z*.716));
 for(int i=0;i<9;i++){
 float s=(float(i)+noise)*rayEnd/9.;
 vec3 sampleP=cameraPosition+dir*s;
 vec2 uvL=(sampleP.xz+lightUnder.xz*(surface-sampleP.y))*.19;
 float caustic=field(uvL+clockT*.019)*.74+.26*field(uvL*4.+clockT*.041);
 shafts+=pow(max(.0,caustic-.29),2.1)*exp(-.079*s);
 }
 x+=vec3(.102,.268,.242)*shafts*min(2.,rayEnd*.23)*(.77+lift)*(1.-moon*.88)*(1.-.76*cloudCover);
 distanceEye=min(11.,metersInWater);
 }
 // March in the actual directional shadow volume. Jitter avoids slice banding.
 vec3 a=(sunVP*vec4(cameraPosition,1.)).xyz*.5+.5;
 float span=min(distanceEye,210.);
 vec3 dv=(sunVP*vec4(dir*span,0.)).xyz*.5/float(SAMPLES);
 a+=dv*noise;
 float light=0.;
 for(int i=0;i<SAMPLES;i++){
 if(max(abs(a.x-.5),abs(a.y-.5))<.499)light+=step(a.z,texture2D(shade,a.xy).r);
 a+=dv;
 }
 light*=span*.00051/float(SAMPLES);
 // Fine shafts cross the finite gaps between the tall trees.
 vec3 beamRay=vec3(.35,-1.,.17);
 vec2 slope=dir.xz-beamRay.xz*dir.y/beamRay.y;
 vec2 ro=cameraPosition.xz-beamRay.xz*cameraPosition.y/beamRay.y;
 float qd=max(.00001,dot(slope,slope));
 float rays=0.;
 for(int i=0;i<9;i++){
 float k=float(i);
 vec2 src=vec2(-23.+sin(k*2.741)*32.,56.+41.*sin(k*6.967));
 float along=clamp(dot(src-ro,slope)/qd,0.,min(168.,distanceEye));
 vec2 dr=ro+slope*along-src;
 float rr=dot(dr,dr)/(5.+k*2.);
 rays+=exp(-rr)*smoothstep(0.,11.,along)*smoothstep(0.,8.,distanceEye-along)*(1.-smoothstep(52.,90.,cameraPosition.y+dir.y*along));
 }
 x+=vec3(1.,.958,.83)*rays*.098*(1.-moon*.92)*strength*(1.-cloudCover);
 x+=vec3(1.,.956,.74)*light*(1.+powSun*2.)*(1.-moon*.83)*strength*(1.-cloudCover);
 float altitude=smoothstep(1750.,3950.,cameraPosition.y);
 if(distanceEye>164.&&cameraPosition.y>145.&&cameraPosition.y<3000.){
 float bands=clouds(world.xz*.0016+vec2(.006,.014)*clockT);
 float humidity=exp(-abs(world.y-102.)*.011)*smoothstep(175.,738.,distanceEye)*smoothstep(.16,.79,bands);
 x=mix(x,mix(vec3(.835,.887,.92),vec3(.148,.225,.315),moon),humidity*.44);
 }
 if(altitude>.0){
 if(z>.9999999){
 float gap=smoothstep(-.151,.686,dir.y);
 vec3 heavens=mix(vec3(.481,.669,.851),vec3(.031,.126,.361),gap);
 heavens=mix(heavens,vec3(1.046,.578,.322)*(.46+.54*(1.-gap)),dusk);
 vec2 top=dir.xz/(abs(dir.y)+.171)+cameraPosition.xz*.000224;
 float f=clouds(top*.85+clockT*.002);
 float whisp=smoothstep(.514,.821,f)*(1.-smoothstep(.14,.386,abs(dir.y)))*.49;
 heavens+=vec3(.88,.826,.754)*whisp;
 heavens+=vec3(1.,.82,.529)*(.269*powSun+.649*exp(-abs(dir.y)*8.11));
 heavens*=1.-.346*cloudCover;
 x=mix(x,heavens,altitude*(1.-moon));
 }
 if(cameraPosition.y>7240.)x=cloudShelf(x,dir,distanceEye,altitude);
 else if(dir.y<-.014){
 float dh=(cameraPosition.y-min(6970.,cameraPosition.y*.93))/(-dir.y);
 vec2 uvC=(cameraPosition.xz+dir.xz*dh)*.00036;
 float cloud=clouds(uvC*2.93+clockT*.004);
 float f=smoothstep(0.,.3,1.-dh/distanceEye)*(1.-smoothstep(-.29,-.01,dir.y));
 x=mix(x,mix(vec3(.62,.757,.834),vec3(.99,.985,.971),smoothstep(.28,.83,cloud))*(1.-moon*.76),altitude*f*(.49+.5*smoothstep(.21,.78,cloud)));
 }
 }
 // Low mist drifts along the river, thinning above the first boughs.
 if(veil>0.005||rain>.01||frost>.005){
 vec2 uv=world.xz*.013+vec2(.027,.013)*clockT;
 float mistTexture=.77+.21*field(uv)+.16*field(uv*2.7);
 float strata=exp(-abs(world.y-5.+4.*sin(world.z*.076+clockT*.14))*.062);
 float depthFog=1.-exp(-distanceEye*(veil*(.0023+.0122*strata)+rain*.00138+frost*.00165)*mistTexture);
 vec3 wetSky=mix(mix(vec3(.741,.802,.827),vec3(.314,.419,.516),rain),vec3(.671,.766,.876),frost);
 x=mix(x,wetSky*(1.-moon*.768),depthFog*.91);
 }
 if(wetFrame){
 vec4 over=texture2D(sprayFilm,v);
 x=x*(1.-over.a)+over.rgb;
 if(cameraPosition.x< -818.&&cameraPosition.z< -358.&&cameraPosition.y> -9.1){
 // Mie haze trapped in the hollow. Intersect the view ray with the
 // impact zones so the spray does not brighten the foreground bank.
 float amount=0.,rainbow=0.;
 for(int i=4;i<11;i++){
 vec4 p=plunges[i];
 vec3 origin=vec3(p.x,p.w+4.91,p.y+2.191);
 vec3 ray=dir*clamp(dot(origin-cameraPosition,dir),.0,distanceEye);
 vec3 q=cameraPosition+ray-origin;
 vec3 w=q/vec3(4.76+.583*p.z,8.11,10.697);
 w.x+=.14*sin(.41*clockT+q.y*.391+q.z*.143);
 w.y+=.19*cos(.77*clockT-.261*q.z+q.x*.481);
 float cloud=(.761+.421*field(.029*q.xz-.036*clockT)+.144*field(q.xy*.144+.071*clockT))*exp(-dot(w,w)*.861);
 amount+=cloud*smoothstep(.83,10.4,length(ray));
 }
 vec3 steam=mix(vec3(.444,.649,.761),vec3(.617,.79,.863),.5+.5*dir.y);
 x=mix(x,steam*(1.-moon*.856-.122*cloudCover),1.-exp(-amount*.694));
 }
 }
 x=mix(x,x*vec3(1.09,.989,.872),autumn);
 x=mix(x,x*vec3(.937,1.009,1.139)+vec3(.014,.038,.05),frost);
 x+=lightning*vec3(.74,.86,1.)*smoothstep(4.,136.,distanceEye);
 x+=texture2D(halo,v).rgb*(sub?.009:.46);
 x=grade(x);
 float greenLight=smoothstep(.02,.281,x.g-.48*(x.r+x.b));
 x*=mix(vec3(1.),vec3(.958,.902,1.064),greenLight*(1.-frost));
 x=mix(x,vec3(dot(x,vec3(.26,.62,.12))),(.129+.076*hollow*early)*(1.-moon));
 float sunGrade=hollow*early*smoothstep(37.,89.,distanceEye);
 x=mix(x,(x-.255)*1.168+.263,sunGrade);
 x=mix(x,x*vec3(.9,.985,1.12),.51*(1.-smoothstep(.09,.47,x.g)));
 x*=1.-.21*pow(length((v-.5)*1.35),2.35);
 gl_FragColor=vec4(x+(noise-.5)*.009,1.);
}`
const bloom=`varying vec2 v; uniform sampler2D src;uniform vec2 stepV; uniform float cutoff;
void main(){vec3 s=vec3(0.);for(int i=-6;i<=6;i++){
 vec3 c=texture2D(src,v+stepV*float(i)).rgb;
 s+=max(c-cutoff,vec3(0.))*exp(-float(i*i)/16.);
}gl_FragColor=vec4(s*.146,1.);}`
const glowV=core+`
attribute float size;varying vec3 c;uniform float height;
void main(){
 vec4 p=viewMatrix*modelMatrix*vec4(position,1.);
 p.z+=min(size*.22,-p.z*.12);
 gl_Position=projectionMatrix*p;
 if(position.y>slice){gl_Position=vec4(-3.,-3.,-3.,1.);c=vec3(0.);gl_PointSize=1.;return;}
 gl_PointSize=clamp(size*height*projectionMatrix[1][1]/(-2.*p.z),1.,280.);
 c=color*(.88+.12*sin(clockT*2.+position.x))*(1.+moon*.45);
 if(slice>49.&&abs(position.x)<4.2&&position.z<50.791&&position.z>12.6&&position.y>6.5&&position.y<27.)c*=1.-.934*smoothstep(3.7,24.,-p.z)*(1.-moon*.67);
}`
const glowF=core+`varying vec3 c;void main(){
 if(bake)discard;
 float d=length(gl_PointCoord-.5)*2.;
 gl_FragColor=vec4(c*(exp(-d*5.)+.3*exp(-d*d*11.))*(1.-smoothstep(.77,1.,d)),1.);
}`
export const origin=V(0,1.82,132),lens=2*Math.atan(273/795)*180/Math.PI,tilt=Math.atan(.244)
function entry(value){return {value}}
function vp(c){c.updateMatrixWorld();return new T.Matrix4().multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse)}
function target(w,h,hdr=false,depth=true){
 let t=new T.WebGLRenderTarget(w,h,{type:hdr?T.HalfFloatType:T.UnsignedByteType,depthBuffer:depth})
 if(depth)t.depthTexture=new T.DepthTexture(w,h,T.UnsignedIntType)
 return t
}
export async function createRenderer(canvas,world){
 const mobile=matchMedia('(pointer:coarse)').matches||innerWidth<760
 const renderer=new T.WebGLRenderer({canvas,alpha:false,powerPreference:'high-performance',antialias:false})
 renderer.info.autoReset=false
 const hdr=renderer.extensions.has('EXT_color_buffer_float')
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(lens,1,.14,2600)
 camera.layers.enable(1)
 const shadows=mobile?2048:4096,shadow=target(shadows,shadows)
 const sunCam=new T.OrthographicCamera(-111,111,111,-111,.1,615)
 const nearSize=mobile?1024:2048,closeShade=target(nearSize,nearSize)
 const nearCam=new T.OrthographicCamera(-16,16,16,-16,16.41,64)
 const rt=target(4,4,hdr),b1=target(4,4,hdr,false),b2=target(4,4,hdr,false)
 const lib={},mats={}
 const loader=new T.TextureLoader()
 async function decode([k,d]){
 if(k==='heartwood')return heartwood(d)
 if(k==='light'||k==='bounce'||k==='sky'||k==='passage'||k==='lodges'||k==='trade'){
 const input=from64(d.data||d)
 const out=await new Response(new Blob([input]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
 if(k==='passage'){lib.passage=new Uint32Array(out);return}
 const sky=k==='sky',size=d.dim||(sky?[320,176,192]:k==='lodges'?[128,30,192]:k==='trade'?[192,40,232]:[100,128,248])
 if(out.byteLength!==size[0]*size[1]*size[2]*(sky?2:4))throw new Error('Damaged irradiance field')
 const tex=new T.Data3DTexture(new Uint8Array(out),...size)
 tex.minFilter=tex.magFilter=T.LinearFilter;tex.format=sky?T.RGFormat:T.RGBAFormat
 tex.unpackAlignment=1;tex.needsUpdate=true;lib[k]=tex;return
 }
 if(['stag','pard','watcher','sylvan','seeker','guide','hyla'].includes(k))return animal(d,k)
 const raw=d instanceof Uint8Array
 const url=raw?URL.createObjectURL(new Blob([d],{type:'image/webp'})):'data:image/'+(k==='projection'?'jpeg':'webp')+';base64,'+d
 const map=await loader.loadAsync(url)
 if(raw)URL.revokeObjectURL(url)
 if(k!=='projection')map.wrapS=map.wrapT=T.RepeatWrapping
 map.anisotropy=mobile?2:4;lib[k]=map
 }
 await Promise.all(Object.entries(window.dataPack).map(decode))
 delete window.dataPack
 lib.leaves=clusterTexture(false);lib.spray=clusterTexture(true)
 const u={glimpse:entry(new T.Vector4(.037,.193,0,0)),hyla:entry(Array.from({length:12},()=>new T.Vector4(1e4,0,0,0))),surfaceGrid:entry(null),knocks:entry(Array.from({length:5},()=>new T.Vector4(800,800,-55,1))),plunges:entry(basins),rainDepth:entry(null),windDistance:entry(0),nearShade:entry(null),nearPixel:entry(1/nearSize),nearVP:entry(new T.Matrix4()),reflecting:entry(false),spring:entry(0),dusk:entry(0),regional:entry(world),datum:entry(-4.63),clipSide:entry(1),rings:entry(Array.from({length:6},()=>new T.Vector4(0,0,-5,1))),impulse:entry(new T.Vector4(0,0,-3,1)),cloudCover:entry(0),wet:entry(0),orbitSpan:entry(0),slice:entry(20000),clockT:entry(0),rain:entry(0),autumn:entry(0),frost:entry(0),wind:entry(1),veil:entry(0),lightning:entry(0),mossMap:entry(lib.ivy),
 u_lamps:entry(lib.light),u_rebound:entry(lib.bounce),u_court:entry(lib.sky),u_lodges:entry(lib.lodges),u_trade:entry(lib.trade||lib.lodges),huts:entry(lampRooms.map(q=>V(...q))),porches:entry(Array.from({length:11},()=>V(1000,-1000,0))),moon:entry(0),sunVP:entry(new T.Matrix4()),sun:entry(V(-.68,1,.49).normalize()),shade:entry(null),pixel:entry(1/shadows),bake:entry(false),height:entry(500),detail:entry(lib.rock)}
 if(window.refineLights){
 let lights={light:'u_lamps',bounce:'u_rebound',sky:'u_court',lodges:'u_lodges',trade:'u_trade'}
 window.refineLights(async block=>{
 for(let item of Object.entries(block)){
 let name=item[0],slot=u[lights[name]]
 const old=slot.value
 await decode(item)
 slot.value=lib[name]
 old.dispose()
 }
 })
 }
 function material(k){
 if(mats[k])return mats[k]
 let defines={},common={uniforms:u,vertexColors:true}
 if(k==='glow')return mats[k]=new T.ShaderMaterial({...common,vertexShader:glowV,fragmentShader:glowF,depthWrite:false,transparent:true,blending:T.AdditiveBlending})
 if(['leaves','spray','leaf','grass'].includes(k))defines.LEAF=1
 if(k==='leaves'||k==='spray'){defines.CUT=1;defines.WIND=k==='spray'?.056:.145}
 if(k==='grass'||k==='leaf')defines.WIND=.032
 for(let type of ['lily','petal','fish','weed','fishling','blossom'])if(k===type)defines[type.toUpperCase()]=1
 if(k==='lily'||k==='weed')defines.LEAF=1
 if(k==='blossom')defines.WIND=.045
 if(k==='pard'||k==='catFuzz'||k==='attendant')defines.PARD=1
 if(k==='deer'||k==='doeFuzz'||k==='herd')defines.DEER=1
 if(k==='herd'||k==='herdFuzz'){defines.HERD=1;defines.DEER=1}
 if(k==='herdFuzz')defines.COAT=1
 if(k==='watcher')defines.WATCHER=1
 if(['sylvan','seeker','guide'].includes(k)){
 defines.VISITOR=1
 if(k==='sylvan')defines.SYLVAN=1
 if(k==='guide')defines.GUIDE=1
 }
 if(k==='attendant')defines.ATTENDANT=1
 if(k==='catFuzz'||k==='doeFuzz')defines.COAT=1
 if(k==='canopy')defines.WILD=1
 if(k==='moonbud')defines.BUD=1
 if(k==='spirit')defines.SPIRIT=1
 if(k==='lit')defines.LIT=1
 if(k==='weft')defines.WEFT=1
 if(k==='inscription'){defines.GLYPH=1;lib.inscription??=lettering()}
 if(k==='water')defines.WATER=1
 if(k==='rock')defines.STONE=1
 if(k==='fall')defines.FALL=1
 if(k==='cascade')defines.CASCADE=1
 if(k==='ground')defines.GROUND=1
 if(k==='bark'||k==='heart')defines.BARK=1
 if(k==='heart')defines.HEART=1
 for(let type of ['timber','panel','tile','rope','bronze','silk','paper','lamp','ceramic'])if(k===type)defines[type.toUpperCase()]=1
 let key=k==='timber'?'wood':k==='heart'?'bark':k
 if(lib[key+'N'])defines.TEX=1
 let mat=new T.ShaderMaterial({...common,uniforms:{...u,albedo:entry(lib[key]||null),normMap:entry(lib[key+'N']||null),surfaceData:entry(lib[key+'M']||lib.groundM)},defines,vertexShader:vertex,fragmentShader:frag,side:T.DoubleSide})
 if(k==='spirit'){mat.transparent=true;mat.depthWrite=false;mat.blending=T.AdditiveBlending}
 mat.defaultAttributeValues={color:[1,1,1],uv:[0,0]};return mats[k]=mat
 }
 const airborne=target(4,4,hdr,false)
 const pu={...u,wetFrame:entry(false),sprayFilm:entry(airborne.texture),colors:entry(rt.texture),depth:entry(rt.depthTexture),texel:entry(new T.Vector2()),invVP:entry(new T.Matrix4()),projectionMix:entry(0),nearZ:entry(.14),farZ:entry(2600),haze:entry(.35),density:entry(.0037),strength:entry(1),halo:entry(b2.texture)}
 const quad=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({defines:{SAMPLES:mobile?8:18},vertexShader:postVertex,fragmentShader:screen,uniforms:pu,depthTest:false,depthWrite:false}))
 quad.frustumCulled=false
 const blur=new T.Mesh(quad.geometry,new T.ShaderMaterial({vertexShader:postVertex,fragmentShader:bloom,uniforms:{src:entry(null),stepV:entry(new T.Vector2()),cutoff:entry(.73)},depthTest:false,depthWrite:false}))
 blur.frustumCulled=false
 const shadowCenter=V(0,29,43)
 // Separate, vertical precipitation visibility. Only the rigid canopies and
 // stone surfaces block it. A wet leaf crown can drip through to lower levels.
 let shadowRadius=111,lastSun=0
 const rainSize=mobile?768:1536,wetDepth=target(rainSize,rainSize)
 function rainCover(){
 const skyCam=new T.OrthographicCamera(-99,99,99,-99,.1,68.1)
 skyCam.position.set(0,52,51)
 skyCam.up.set(0,0,-1);skyCam.lookAt(0,0,51)
 skyCam.updateProjectionMatrix()
 const hard=new Set(['tile','timber','panel','rock','weft','heart','ground','water','bronze'].map(m=>mats[m]).filter(Boolean))
 const hidden=[]
 scene.traverse(o=>{if((o.isMesh||o.isPoints)&&o.visible&&!hard.has(o.material)){hidden.push(o);o.visible=false}})
 renderer.setRenderTarget(wetDepth);renderer.render(scene,skyCam)
 for(let o of hidden)o.visible=true
 u.rainDepth.value=wetDepth.depthTexture
 }
 function bake(center=shadowCenter,r=111){
 shadowRadius=r;shadowCenter.copy(center);sunCam.position.copy(center).addScaledVector(u.sun.value,315);sunCam.lookAt(center)
 Object.assign(sunCam,{left:-r,right:r,top:r,bottom:-r});sunCam.updateProjectionMatrix()
 u.sunVP.value.copy(vp(sunCam));u.bake.value=true;u.shade.value=null
 renderer.setRenderTarget(shadow);renderer.render(scene,sunCam)
 u.shade.value=shadow.depthTexture
 const pin=V(0,2,114.9)
 if(!u.nearShade.value||nearCam.position.distanceTo(pin.clone().addScaledVector(u.sun.value,32))>.74&&shadowCenter.distanceTo(pin)<216){
 nearCam.position.copy(pin).addScaledVector(u.sun.value,32);nearCam.lookAt(pin)
 nearCam.updateProjectionMatrix();u.nearVP.value.copy(vp(nearCam));u.nearShade.value=null
 renderer.setRenderTarget(closeShade);renderer.render(scene,nearCam)
 u.nearShade.value=closeShade.depthTexture
 }
 if(!u.rainDepth.value)rainCover()
 u.bake.value=false
 }

 function resize(scale=1){
 let w=canvas.clientWidth,h=canvas.clientHeight
 let ratio=clamp(minDpr(w,h)*scale,.48,2)
 renderer.setSize(Math.round(w*ratio),Math.round(h*ratio),false)
 let x=canvas.width,y=canvas.height
 camera.aspect=w/h
 camera.updateProjectionMatrix()
 rt.setSize(x,y);b1.setSize(Math.ceil(x/4),Math.ceil(y/4));b2.setSize(b1.width,b1.height)
 u.height.value=y;pu.texel.value.set(1/x,1/y)
 }
 function minDpr(w,h){return Math.min(Math.max(devicePixelRatio,mobile?1.1:1.23),Math.sqrt((mobile?1300000:3250000)/(w*h)))}
 const mirror=target(4,4,hdr),secondary=new T.PerspectiveCamera(),tide=-4.63
 let lastReflect=-3,mirrorPose=V(0,9000,0),mirrorFwd=V()
 Object.assign(pu,{reflectedVP:entry(new T.Matrix4()),reflection:entry(mirror.texture),refDepth:entry(mirror.depthTexture),mirrorWeight:entry(0)})
 function reflectWorld(time){
 const eye=camera.position
 const forward=camera.getWorldDirection(V())
 let east=V(61,tide,-19).sub(eye),west=V(-51,tide,26).sub(eye)
 let delta=east.lengthSq()<west.lengthSq()?east:west
 let local=delta.length()<193||!world
 const surface=local?tide:-9,side=eye.y<surface?-1:1
 const flip=side!==u.clipSide.value||surface!==u.datum.value
 u.datum.value=surface;u.clipSide.value=side
 const wetland=world&&eye.y<105&&(Math.abs(eye.z-(339+126*Math.sin(eye.x*.0056-.47)+76*Math.cos(eye.x*.0024+1.2)+36*Math.sin(.013*eye.x)))<235||Math.abs(eye.x+1215)<259||Math.hypot(eye.x+1050,eye.z-368)<191)
 let enabled=local?delta.length()<317&&!(eye.z>89&&Math.abs(eye.x)<23&&eye.y<13)&&(east.dot(forward)>-24||west.dot(forward)>-29||delta.length()<55):wetland
 if(!enabled){pu.mirrorWeight.value=0;return}
 const moving=mirrorPose.distanceTo(eye)>.24||forward.dot(mirrorFwd)<.99987
 if(!flip&&pu.mirrorWeight.value>0&&time-lastReflect<(moving?(mobile?.064:local?.019:.049):(mobile?.16:.082)))return
 let frustum=new T.Frustum().setFromProjectionMatrix(vp(camera))
 if(local&&!frustum.intersectsBox(new T.Box3(V(-89,-6,-17),V(-13,-4,69)))&&!frustum.intersectsBox(new T.Box3(V(34,-6,-49),V(89,-4,11)))){pu.mirrorWeight.value=0;return}
 let factor=mobile?.356:.537
 let width=Math.round(Math.min(1366,rt.width*factor)),height=Math.round(width*rt.height/rt.width)
 if(mirror.width!==width||mirror.height!==height)mirror.setSize(width,height)
 secondary.copy(camera)
 secondary.layers.set(0);secondary.layers.enable(2)
 mirrorPose.copy(eye);mirrorFwd.copy(forward)
 secondary.position.y=2*surface-eye.y
 secondary.up.set(0,1,0).applyQuaternion(camera.quaternion);secondary.up.y*=-1
 forward.y*=-1
 secondary.lookAt(secondary.position.clone().add(forward))
 secondary.fov=Math.min(110,camera.fov*1.09)
 secondary.updateProjectionMatrix()
 pu.reflectedVP.value.copy(vp(secondary));u.reflecting.value=true
 renderer.setRenderTarget(mirror);renderer.render(scene,secondary)
 u.reflecting.value=false;lastReflect=time;pu.mirrorWeight.value=1
 }
 // All offscreen targets are empty after a driver reset. Retain CPU copies
 // of the leaf and lettering atlases, then rebuild every shadow before display.
 function resume(){
 for(let item of Object.values(lib))if(item?.isTexture)item.needsUpdate=true
 u.rainDepth.value=null;u.nearShade.value=null;u.shade.value=null
 lastSun=-3;lastReflect=-3;mirrorPose.set(0,9000,0)
 renderer.setRenderTarget(null)
 }
 function applicable(p){
 return Math.hypot(p.x,p.z,p.y-19)<372||world&&Math.hypot(p.x+1240,p.z+686,p.y-61)<739
 }
 function draw(time,night){
 renderer.info.reset()
 u.clockT.value=time;u.moon.value=night
 const solar=u.dusk.value*(1-night)
 u.sun.value.set(-.68-.21*solar,1.-.657*solar,.49-.86*solar).normalize()
 if(Math.abs(solar-lastSun)>.122||((solar<.01||solar>.99)&&Math.abs(solar-lastSun)>.018)){
 lastSun=solar<.01?0:solar>.99?1:solar
 bake(shadowCenter,shadowRadius)
 }
 reflectWorld(time)

 pu.invVP.value.copy(vp(camera)).invert()
 pu.nearZ.value=camera.near;pu.farZ.value=camera.far
 renderer.setRenderTarget(rt);renderer.render(scene,camera)
 const eye=camera.position
 pu.wetFrame.value=applicable(eye)||u.knocks.value.some(k=>time-k.z<1.06)
 if(pu.wetFrame.value){
 if(rt.width!==airborne.width||rt.height!==airborne.height)airborne.setSize(rt.width,rt.height)
 const layers=camera.layers.mask,alpha=renderer.getClearAlpha()
 renderer.setRenderTarget(airborne);renderer.setClearAlpha(0);camera.layers.set(2)
 renderer.render(scene,camera)
 renderer.setClearAlpha(alpha);camera.layers.mask=layers
 }
 const f=blur.material.uniforms
 f.src.value=rt.texture;f.stepV.value.set(1/b1.width,0);f.cutoff.value=.78
 renderer.setRenderTarget(b1);renderer.render(blur,camera)
 f.src.value=b1.texture;f.stepV.value.set(0,1/b1.height);f.cutoff.value=0
 renderer.setRenderTarget(b2);renderer.render(blur,camera)
 renderer.setRenderTarget(null);renderer.render(quad,camera)
 }
 // Depth-based picking reads a single packed pixel. No CPU raycasting through millions of leaves.
 const query=target(1,1,false,false),bytes=new Uint8Array(4)
 const pixelPick=new T.Mesh(quad.geometry,new T.ShaderMaterial({uniforms:{xy:entry(new T.Vector2()),buf:entry(rt.depthTexture)},vertexShader:postVertex,fragmentShader:`
 uniform sampler2D buf;uniform vec2 xy;
 void main(){ float d=texture2D(buf,xy).r;
 float h=floor(min(d*16777215.+.5,16777215.));
 gl_FragColor=vec4(floor(h/65536.),mod(floor(h/256.),256.),mod(h,256.),255.)/255.;}
 `,depthTest:false,depthWrite:false}))
 pixelPick.frustumCulled=false
 function pick(x,y){
 pixelPick.material.uniforms.xy.value.set(x,y)
 renderer.setRenderTarget(query);renderer.render(pixelPick,camera)
 renderer.readRenderTargetPixels(query,0,0,1,1,bytes);renderer.setRenderTarget(null)
 let d=(bytes[0]*65536+bytes[1]*256+bytes[2])/16777215
 return d>.999999?null:V(x*2-1,y*2-1,d*2-1).unproject(camera)
 }
 async function precompile(){
 const jobs=[renderer.compileAsync(quad,camera),renderer.compileAsync(blur,camera)]
 renderer.setRenderTarget(rt)
 jobs.push(renderer.compileAsync(scene,camera))
 renderer.setRenderTarget(null)
 await Promise.all(jobs)
 }
 return {resume,renderer,scene,camera,material,precompile,bake,resize,draw,pu,u,mobile,shadowCenter,hdr,pick,passage:lib.passage}
}
