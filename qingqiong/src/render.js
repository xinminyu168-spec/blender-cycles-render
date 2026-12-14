import {T,V,clamp,mix,ss,animal,heartwood} from './mesh.js'
import {clusterTexture} from './leaf.js'
const core=`
uniform bool reflecting,regional;
uniform float datum,clipSide;
uniform float slice,orbitSpan,cloudCover,wet,spring,dusk;
uniform float clockT,moon,rain,autumn,frost,veil,wind,lightning;
varying vec2 woUV,repeatV;
#if defined(DEER) || defined(PARD) || defined(FISH)
varying vec3 local;
#endif
uniform mat4 sunVP;
uniform vec3 sun;
uniform bool bake;
`
const vertex=core+`
varying vec3 wp,N,C;
varying vec2 st;
void main(){
 vec4 v=vec4(position,1.);
 #if defined(DEER) || defined(PARD) || defined(FISH)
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
 #ifdef DEER
 float calm=sin(clockT*1.26)+.34*sin(clockT*.57);
 float neck=smoothstep(1.09,1.54,v.y)*(1.-smoothstep(-.56,-.27,v.x));
 float gaze=sin(clockT*.583)*.167+.072*cos(clockT*.873);
 float nod=.035*calm+.347*smoothstep(.843,.997,cos(clockT*.35));
 vec3 rel=v.xyz-vec3(-.54,1.26,0.);
 rel.xy=mat2(cos(nod),sin(nod),-sin(nod),cos(nod))*rel.xy;
 rel.xz=mat2(cos(gaze),sin(gaze),-sin(gaze),cos(gaze))*rel.xz;
 v.xyz=mix(v.xyz,rel+vec3(-.54,1.26,0.),neck);
 v.z*=1.+.042*sin(clockT*2.49)*smoothstep(.46,1.05,v.y);
 if(v.x>.53&&v.y>.9)v.z+=.59*(v.x-.53)*sin(clockT*2.23);
 #endif
 #ifdef PARD
 float cat=smoothstep(.48,.71,v.x);
 v.z+=cat*.213*sin(clockT*1.81+1.61*v.x);
 v.y+=cat*.071*cos(clockT*1.37+1.12*v.x);
 v.z*=1.+.057*sin(clockT*2.17)*smoothstep(.37,.78,v.y);
 float inspect=(1.-smoothstep(-.73,-.44,v.x))*smoothstep(.45,.683,v.y);
 v.z+=.084*cos(clockT*.834)*inspect;
 v.y+=.029*sin(clockT*.693)*inspect;
 #endif
 #ifdef FISH
 float flick=clockT*(4.75+1.52*cos(instanceMatrix[3].y))+.31*instanceMatrix[3].x;
 float curve=sin(flick+v.z*7.61);
 v.x+=curve*(.019+.253*pow(clamp(.44-v.z,.0,1.),2.8));
 v.z+=.033*sin(flick+v.x*11.)*max(.0,.3-v.z);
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
   N=normalize(im*(normal/vec3(dot(im[0],im[0]),dot(im[1],im[1]),dot(im[2],im[2]))));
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
float insideWood(vec3 p){
 if(abs(p.x)>8.92||p.y>27.55||p.y<6.44||p.z<11.7||p.z>54.38)return 0.;
 vec3 l=p.y<10.44?vec3(50.64,5.68,6.84):p.y<15.49?vec3(40.53,4.48,12.21):p.y<20.1?vec3(36.78,4.5,15.81):vec3(24.79,8.06,23.76);
 float hall=(1.-smoothstep(l.x-1.,l.x+1.74,p.z))*(1.-smoothstep(l.y-.11,l.y+.29,abs(p.x)))*(1.-smoothstep(3.28,3.61,p.y-l.z))*smoothstep(-.39,.04,p.y-l.z);
 vec3 s=p.y<12.4?vec3(3.01,43.334,34.18):p.y<16.1?vec3(-2.821,36.92,30.18):vec3(2.936,32.76,19.213);
 float stair=(1.-smoothstep(1.,1.24,abs(p.x-s.x)))*smoothstep(s.z-.75,s.z,p.z)*(1.-smoothstep(s.y,s.y+.39,p.z));
 float incline=p.y<12.4?6.84:p.y<16.1?12.21:15.81;
 float rise=p.y<12.4?5.37:p.y<16.1?3.6:7.95;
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
 if(!gl_FrontFacing)n=-n;
 vec3 eye=normalize(cameraPosition-wp);
 float gloss=.055;
 float rough=.82,ao=1.,metal=0.,soaked=0.;
 vec3 reflected=vec3(0.);
 float coatings=0.;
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
 gloss=.231;rough=.31;
 #endif
 #ifdef PAPER
 float motes=texture2D(detail,wp.xy*1.37+wp.zz).r;
 float k=sin(floor(wp.x*1.16)*3.+wp.z+clockT*.49);
 // Oiled paper over latticed windows. Shadow of activity behind the screen.
 vec2 f=vec2(st.x-.54+.197*sin(clockT*.51+floor(wp.x/4.)),st.y-.084);
 float g=1.-smoothstep(.007,.048,dot(f-vec2(0.,.334),f-vec2(0.,.334)));
 g+=.88*(1.-smoothstep(.086,.291,length(f*vec2(1.,.57))))*(1.-smoothstep(.14,.3,f.y));
 col*=vec3(1.,.89,.71)*(.61+.49*motes+.055*k-.36*g*(.5+.5*sin(1.5+floor(wp.x/5.))))*(.96+.49*moon);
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
 float fibers=fract(52.982*fract(dot(floor(local.xy*vec2(520.,930.)+local.z*270.),vec2(.06711,.005837))));
 vec2 uv0=local.xy+vec2(.24,-.33)*local.z;
 vec2 pattern=uv0*vec2(8.4,9.7);
 pattern+=.19*sin(pattern.yx*2.4)+.067*sin(pattern.xy*6.)+.06*fibers;
 vec2 cell=floor(pattern);
 float variation=fract(36.5*sin(dot(cell,vec2(44.1,96.51))));
 float radius=length(fract(pattern)-.5);
 #ifdef PARD
 if(local.x>-.575&&local.x<.624&&local.y>.26){
 vec3 fur=mix(vec3(.93,.841,.69),vec3(.716,.542,.32),smoothstep(.446,.65,local.y));
 float spot=smoothstep(.256,.286,radius)*(1.-smoothstep(.373,.41,radius));
 if(local.y<.48||variation>.83)spot=1.-smoothstep(.135,.186,radius);
 col=mix(fur*(.78+.22*smoothstep(.22,.39,radius)),vec3(.12,.09,.066),spot);
 }
 #else
 if(local.x>-.52&&local.x<.58&&local.y>.75&&local.y<1.255){
 vec3 fur=mix(vec3(.935,.82,.66),vec3(.645,.349,.147),smoothstep(.754,.94,local.y));
 fur*=.78+.22*(1.-smoothstep(.97,1.24,local.y));
 float spot=(1.-smoothstep(.085,.153+.07*variation,radius))*smoothstep(.83,.91,local.y);
 col=mix(fur,vec3(.95,.846,.616),spot);
 }
 #endif
 col*=.86+fibers*.2;
 gloss=.024;
 #endif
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
 vec2 wav=texture2D(detail,q*.062+vec2(.023,-.015)*clockT).rg+texture2D(detail,q*.127-clockT*.021).gr-vec2(.644);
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
 float edge=smoothstep(.0,.095,min(st.x,1.-st.x));
 float froth=clamp(.31+.55*a+.64*b+.39*c+.28*st.y,0.,1.41);
 if(b+c<.33+.16*(1.-edge)+st.y*.056)discard;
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
 float snow=smoothstep(.0,.94,frost)*veneer*(1.-shelter);
 float under=smoothstep(-.77,.38,weight)*mix(.55,1.,variation);
 soaked=under*wet*(1.-shelter);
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
 ray*=mix(vec3(1.),vec3(1.53,.753,.432),sunset);
 sky*=mix(vec3(1.),vec3(.832,.736,.923),sunset);
 float lowSun=1.-smoothstep(.4,2.67,abs(wp.y-.8));
 sky+=vec3(.17,.069,.034)*(dusk+.73*moon)*garden*(.58+.42*lowSun);
 ray+=vec3(.19,.093,.014)*garden*(1.-moon)*(1.-cloudCover);
 sky*=mix(vec3(1.),vec3(.861,.941,1.12),cloudCover);
 sky+=lightning*vec3(.53,.61,.781);
 sh*=1.-shelter;
 sky=mix(sky,vec3(.237,.189,.149)*(.48+.71*nl),shelter);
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
 // Lantern light at each of the four altars, including the sheltered beams.
 if(abs(wp.x)<8.52&&wp.z>11.&&wp.z<55.25&&wp.y>6.27&&wp.y<27.39){
 vec2 k=wp.y<10.83?vec2(6.84,38.62):wp.y<15.46?vec2(12.21,31.25):wp.y<21.12?vec2(15.81,26.16):vec2(23.76,12.71);
 vec3 m=vec3(abs(wp.x),wp.y-k.x,wp.z-k.y);
 vec3 L=m-vec3(2.219,1.134,1.12);
 vec3 q=m-vec3(.91,1.263,1.04);
 vec3 lantern=m-vec3(0.,2.48,3.144);
 float radiance=1.19/(1.+dot(L,L)*1.87)+1.43/(1.+dot(q,q)*2.72)+1.03/(1.+dot(lantern,lantern)*1.44);
 vec3 rows=vec3(m.x-.14,m.y-2.3,mod(m.z+1.46,4.61)-2.3);
 vec3 rail=vec3(m.x-2.96,m.y-1.43,mod(m.z+1.7,3.76)-1.88);
 float nearby=.89/(1.+.62*dot(rows,rows))+.81/(1.+1.36*dot(rail,rail));
 radiance+=shelter*nearby;
 result+=col*vec3(1.12,.647,.362)*radiance*(.72+.43*moon)*(.98+.033*sin(4.61*clockT+wp.x));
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
 result+=col*vec3(1.33,.716,.31)*glow*(.373+moon*.471);
 }
 #ifdef WATER
 result+=vec3(.055,.146,.161)*(1.-moon*.7);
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
 result*=1.-face*(.24+.34*(1.-corridor));
 #ifdef GROUND
 vec2 hoof=wp.xz-vec2(7.06,113.);
 vec2 paw=wp.xz-vec2(9.25,116.5);
 vec2 staff=wp.xz-vec2(5.28,112.33);
 result*=1.-.58*exp(-dot(hoof,hoof)*2.5)-.67*exp(-dot(paw,paw)*2.4)-.73*exp(-dot(staff,staff)*8.7);
 #endif
 #ifdef CUT
 float high=smoothstep(47.,62.,wp.y)*(1.-smoothstep(106.,165.,wp.y))*(1.-smoothstep(58.,78.,length(wp.xz)));
 float rimHeight=wp.y+.255*wp.z+.0063*wp.x*wp.x;
 float crownLayer=smoothstep(63.,80.,rimHeight)*(1.-smoothstep(81.,94.,wp.y))*(1.-smoothstep(44.,55.,abs(wp.x)));
 float leafSun=1.-smoothstep(-26.,33.,wp.x);
 result+=col*vec3(1.,.95,.69)*high*(.18+.54*gaps+1.42*leafSun*crownLayer*(.37+gaps))*(.57+.58*nl)*(1.-moon)*(1.-.75*frost)*(1.-.78*cloudCover);
 if(wp.z>103.&&wp.z<142.&&abs(wp.x)<30.)result*=.675;
 float gold=(1.-smoothstep(3.1,6.21,length((wp-vec3(-20.5,8.4,62.1))*vec3(1.1,.77,1.))))*(1.-moon)*(1.-cloudCover)*(1.-frost);
 result+=col*vec3(1.63,1.43,.956)*gold*(.73+.44*nl);
 float highSky=smoothstep(82.,96.,wp.y)*exp(-abs(wp.z)*.031);
 result*=1.-.42*highSky;
 float waterLeaf=(1.-smoothstep(1.64,4.17,length(wp-vec3(-7.,3.1,119.))));
 result+=col*vec3(1.33,1.14,.652)*waterLeaf*(.229+.94*gaps)*(1.-moon)*(1.-.78*cloudCover);

 #endif
 #ifdef BARK
 result*=1.-.24*face;
 float hardBank=(1.-smoothstep(1.58,4.91,abs(wp.y+4.63)))*(1.-smoothstep(25.,37.,length(wp.xz-vec2(-49.,27.))));
 result*=1.-.31*hardBank;
 #ifdef HEART
 result*=vec3(.768,.736,.752);
 #endif
 vec2 sunPoint=vec2(-12.-.311*(wp.y-36.),wp.y);
 float twistBark=(1.-smoothstep(.4,6.16,abs(wp.x-sunPoint.x)+1.83*sin(.41*wp.y)))*(1.-smoothstep(9.,23.,abs(wp.z-16.)))*smoothstep(7.,29.,wp.y)*(1.-smoothstep(39.,49.,wp.y));
 result+=col*vec3(1.33,1.22,1.14)*twistBark*(.08+2.61*open)*(.396+.714*diff)*(1.-moon)*(1.-cloudCover);
 #endif
 // Warm practical lighting in the lantern bazaar. Pool the light from rows of stalls.
 if(wp.x>675.&&wp.x<745.&&wp.z>-518.&&wp.z<-404.){
 vec3 p=wp-vec3(710.,87.,-478.);
 vec3 q=vec3(abs(p.x)-2.85,p.y-2.02,mod(p.z-25.95+2.78,5.56)-2.78);
 float lantern=(.96+.041*sin(4.*clockT+p.z))*(1.-smoothstep(17.,24.,abs(p.z-42.)))/(1.+.34*dot(q,q));
 float arch=1./(1.+.027*dot(p-vec3(0.,6.,17.),p-vec3(0.,6.,17.)));
 result+=col*vec3(1.29,.68,.29)*(lantern*1.29+arch*1.04)*(.58+.42*moon);
 }
 if(length(wp.xz-vec2(-195.,890.))<76.){
 result+=vec3(.018,.114,.124)*exp(-abs(wp.y-3.)*.172)*(.79+.35*sin(wp.x));
 }
 if(wp.y< -4.63&&(length((wp.xz-vec2(-51.,26.))/vec2(32.,39.5))<1.11||(regional&&wp.y< -9.))){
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
uniform sampler2D colors,depth,shade,halo,detail;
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
uniform mat4 reflectedVP;
uniform sampler2D reflection,refDepth;
uniform vec4 rings[6],impulse;
uniform float mirrorWeight;
const float pondLevel=-4.63;
float pondDistance(vec2 p){return length((p-vec2(-51.,26.))/vec2(32.,39.5));}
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
vec3 waveNormal(vec2 pt){
 vec2 u=pt*.12+clockT*vec2(.031,.025);
 vec2 m=texture2D(detail,u).rg+texture2D(detail,pt*.31-clockT*vec2(.079,.051)).gr;
 vec2 n=(m-vec2(.682,.716))*.107*wind;
 n.x+=.011*sin(pt.x*2.21+pt.y*.58+clockT*2.1)+.013*cos(pt.y*3.84-clockT*2.3);
 n.y+=.009*cos(pt.x*3.51+pt.y*.55+clockT*1.91)+.018*sin(pt.y*2.3-clockT*1.32);
 if(rain>.01)n+=rain*(impact(pt*1.25,clockT*1.47)+impact(pt*2.43,clockT*1.91));
 for(int i=0;i<6;i++)n+=ripple(pt,rings[i]);
 n+=ripple(pt,impulse)*3.;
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
 float fresnel=.052+.948*pow(1.-clamp(-dot(normal,dir),0.,1.),4.24);
 vec3 bottom=texture2D(colors,refractUV).rgb;
 if(meters(texture2D(depth,refractUV).x)<pathLength*.56)bottom=texture2D(colors,v).rgb;
 vec3 medium=mix(vec3(.017,.123,.224),vec3(.038,.383,.383),.37+.56*field(p.xz*.13));
 medium*=vec3(1.,.956,1.)*(1.-cloudCover*.38)*(1.-moon*.78);
 vec3 transmittance=exp(-vec3(.411,.215,.157)*max(0.,behind));
 float sheen=smoothstep(.091,.436,field(p.xz*.077+normal.xz*.37));
 medium=mix(medium,vec3(.129,.339,.457)*(1.-moon*.77),sheen*.41);
 vec3 water=mix(medium,bottom*vec3(1.16,1.07,1.08),transmittance);
 float imageWeight=.17+.759*fresnel+.21*sheen*smoothstep(.54,3.,behind);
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
 result+=vec3(.94,1.,1.)*smoothstep(.13,.246,length(normal.xz))*.73;
 result+=vec3(.008,.026,.044);
 result+=vec3(.437,.136,.037)*dusk*(1.-moon)*(.34+sheen)*smoothstep(.57,5.,behind)*(.6+normal.x*2.);
 float shores=(1.-smoothstep(.184,1.32,behind))*smoothstep(.44,.991,frost);
 vec2 ice=p.xz*.363;
 float crystal=smoothstep(.25,.575,field(ice+.32*normal.xz)+.18*field(ice*11.1));
 result=mix(result,vec3(.682,.807,.883)*(.69+.31*crystal)*(1.-moon*.65),shores*.62*crystal);
 float fringe=smoothstep(.34,.55,highlights.g)*exp(-max(.0,behind)*2.1);
 result+=vec3(.43,.55,.52)*fringe*(1.-.73*moon);
 result*=1.-.38*exp(-max(.0,behind)*1.27);
 result*=.83+.15*field(p.xz*.14);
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
 float air=1.-exp(-density*pow(distanceEye,.966)-excess*.009);
 float floorFog=haze*exp(-abs(world.y+1.)*.091)*smoothstep(24.,100.,distanceEye);
 x=mix(x,mist,min(.999,air+floorFog*(1.-air)));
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
 x+=vec3(1.,.958,.83)*rays*.129*(1.-moon*.92)*strength*(1.-cloudCover);
 x+=vec3(1.,.956,.74)*light*(1.+powSun*2.)*(1.-moon*.83)*strength*(1.-cloudCover);
 float altitude=smoothstep(1750.,3950.,cameraPosition.y);
 if(distanceEye>164.&&cameraPosition.y>145.&&cameraPosition.y<3000.){
 float bands=clouds(world.xz*.0016+vec2(.006,.014)*clockT);
 float humidity=exp(-abs(world.y-102.)*.011)*smoothstep(175.,738.,distanceEye)*smoothstep(.16,.79,bands);
 x=mix(x,mix(vec3(.835,.887,.92),vec3(.148,.225,.315),moon),humidity*.44);
 }
 if(altitude>0.&&z>.9999999){
 vec2 top=dir.xz/(abs(dir.y)+.051)*.99+cameraPosition.xz*.0003;
 float f=clouds(top*1.88+clockT*.004);
 float w=smoothstep(.367,.72,f)*.93;
 vec3 cum=mix(vec3(.54,.68,.82),vec3(1.12,1.07,.96),smoothstep(.341,.73,f));
 x=mix(x,cum*(1.-.79*moon),w*altitude);
 x+=vec3(.6,.54,.41)*exp(-abs(dir.y)*9.1)*altitude*(1.-moon);
 }
 if(altitude>0.&&dir.y<-.001){
 float dh=(cameraPosition.y-min(9240.,cameraPosition.y*.93))/(-dir.y);
 vec2 uvC=(cameraPosition.xz+dir.xz*dh)*.00036;
 float cloud=clouds(uvC*2.93+clockT*.004);
 float f=smoothstep(0.,.3,1.-dh/distanceEye)*(1.-smoothstep(-.29,-.01,dir.y));
 x=mix(x,mix(vec3(.62,.757,.834),vec3(.99,.985,.971),smoothstep(.28,.83,cloud))*(1.-moon*.76),altitude*f*(.49+.5*smoothstep(.21,.78,cloud)));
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
 x=mix(x,x*vec3(1.09,.989,.872),autumn);
 x=mix(x,x*vec3(.937,1.009,1.139)+vec3(.014,.038,.05),frost);
 x+=lightning*vec3(.74,.86,1.)*smoothstep(4.,136.,distanceEye);
 x+=texture2D(halo,v).rgb*(sub?.009:.46);
 x=grade(x);
 float greenLight=smoothstep(.02,.281,x.g-.48*(x.r+x.b));
 x*=mix(vec3(1.),vec3(.958,.902,1.064),greenLight*(1.-frost));
 x=mix(x,vec3(dot(x,vec3(.26,.62,.12))),.129*(1.-moon));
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
 const rt=target(4,4,hdr),b1=target(4,4,hdr,false),b2=target(4,4,hdr,false)
 const lib={},mats={}
 const loader=new T.TextureLoader()
 await Promise.all(Object.entries(window.dataPack).map(async ([k,d])=>{
 if(k==='heartwood')return heartwood(d)
 if(k==='stag'||k==='pard')return animal(d,k)
 const map=await loader.loadAsync('data:image/'+(k==='projection'?'jpeg':'webp')+';base64,'+d)
 if(k!=='projection')map.wrapS=map.wrapT=T.RepeatWrapping
 map.anisotropy=mobile?2:4;lib[k]=map
 }))
 delete window.dataPack
 lib.leaves=clusterTexture(false);lib.spray=clusterTexture(true)
 const u={reflecting:entry(false),spring:entry(0),dusk:entry(0),regional:entry(world),datum:entry(-4.63),clipSide:entry(1),rings:entry(Array.from({length:6},()=>new T.Vector4(0,0,-5,1))),impulse:entry(new T.Vector4(0,0,-3,1)),cloudCover:entry(0),wet:entry(0),orbitSpan:entry(0),slice:entry(20000),clockT:entry(0),rain:entry(0),autumn:entry(0),frost:entry(0),wind:entry(1),veil:entry(0),lightning:entry(0),mossMap:entry(lib.ivy),
 porches:entry(Array.from({length:11},()=>V(1000,-1000,0))),moon:entry(0),sunVP:entry(new T.Matrix4()),sun:entry(V(-.68,1,.49).normalize()),shade:entry(null),pixel:entry(1/shadows),bake:entry(false),height:entry(500),detail:entry(lib.rock)}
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
 if(k==='pard')defines.PARD=1
 if(k==='deer')defines.DEER=1
 if(k==='canopy')defines.WILD=1
 if(k==='moonbud')defines.BUD=1
 if(k==='spirit')defines.SPIRIT=1
 if(k==='lit')defines.LIT=1
 if(k==='weft')defines.WEFT=1
 if(k==='water')defines.WATER=1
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
 const pu={...u,colors:entry(rt.texture),depth:entry(rt.depthTexture),texel:entry(new T.Vector2()),invVP:entry(new T.Matrix4()),projectionMix:entry(0),nearZ:entry(.14),farZ:entry(2600),haze:entry(.35),density:entry(.0037),strength:entry(1),halo:entry(b2.texture)}
 const quad=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({defines:{SAMPLES:mobile?8:18},vertexShader:postVertex,fragmentShader:screen,uniforms:pu,depthTest:false,depthWrite:false}))
 quad.frustumCulled=false
 const blur=new T.Mesh(quad.geometry,new T.ShaderMaterial({vertexShader:postVertex,fragmentShader:bloom,uniforms:{src:entry(null),stepV:entry(new T.Vector2()),cutoff:entry(.73)},depthTest:false,depthWrite:false}))
 blur.frustumCulled=false
 const shadowCenter=V(0,29,43)
 let shadowRadius=111,lastSun=0
 function bake(center=shadowCenter,r=111){
 shadowRadius=r;shadowCenter.copy(center);sunCam.position.copy(center).addScaledVector(u.sun.value,315);sunCam.lookAt(center)
 Object.assign(sunCam,{left:-r,right:r,top:r,bottom:-r});sunCam.updateProjectionMatrix()
 u.sunVP.value.copy(vp(sunCam));u.bake.value=true;u.shade.value=null
 renderer.setRenderTarget(shadow);renderer.render(scene,sunCam)
 u.shade.value=shadow.depthTexture;u.bake.value=false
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
 let delta=V(-51,tide,26).sub(eye)
 let local=delta.length()<193||!world
 const surface=local?tide:-9,side=eye.y<surface?-1:1
 const flip=side!==u.clipSide.value||surface!==u.datum.value
 u.datum.value=surface;u.clipSide.value=side
 const wetland=world&&eye.y<105&&(Math.abs(eye.z-(339+126*Math.sin(eye.x*.0056-.47)+76*Math.cos(eye.x*.0024+1.2)+36*Math.sin(.013*eye.x)))<235||Math.abs(eye.x+1215)<259||Math.hypot(eye.x+1050,eye.z-368)<191)
 let enabled=local?delta.length()<317&&!(eye.z>89&&Math.abs(eye.x)<23&&eye.y<13)&&(delta.dot(forward)>-29||delta.length()<55):wetland
 if(!enabled){pu.mirrorWeight.value=0;return}
 const moving=mirrorPose.distanceTo(eye)>.24||forward.dot(mirrorFwd)<.99987
 if(!flip&&pu.mirrorWeight.value>0&&time-lastReflect<(moving?(mobile?.064:local?.019:.049):(mobile?.16:.082)))return
 let frustum=new T.Frustum().setFromProjectionMatrix(vp(camera))
 if(local&&!frustum.intersectsBox(new T.Box3(V(-89,-6,-17),V(-13,-4,69)))){pu.mirrorWeight.value=0;return}
 let factor=mobile?.356:.537
 let width=Math.round(Math.min(1366,rt.width*factor)),height=Math.round(width*rt.height/rt.width)
 if(mirror.width!==width||mirror.height!==height)mirror.setSize(width,height)
 secondary.copy(camera)
 secondary.layers.set(0)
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
 return {renderer,scene,camera,material,bake,resize,draw,pu,u,mobile,shadowCenter,hdr,pick}
}
