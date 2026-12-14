import {T,V,clamp,mix,ss,animal} from './mesh.js'
import {clusterTexture} from './leaf.js'
const core=`
uniform bool reflecting;
uniform float slice,orbitSpan,cloudCover,wet;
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
 #ifdef WEED
 v.x+=.21*sin(clockT*1.49+v.y+instanceMatrix[3].z)*uv.y*uv.y;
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
uniform vec3 porches[8];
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
void main(){
 if(reflecting&&wp.y<-4.62)discard;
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
 col=pigment*(.86+.14*scaleGrid);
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
 gl_FragColor=vec4(col*(1.+.32*moon),1.);return;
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
 if(autumn>.001){
 float varTint=texture2D(detail,wp.xz*.064+wp.y*.041).g;
 vec3 warm=mix(vec3(.843,.317,.092),vec3(1.24,.916,.197),smoothstep(.134,.563,varTint+.097*sin(.19*wp.x+.17*wp.z)));
 float green=clamp((col.g-col.b)*6.,.0,1.);
 col=mix(col,warm*(col.g*.93+col.r*.26),autumn*green);
 }
 #endif
 #if !defined(FALL) && !defined(CASCADE) && !defined(WATER) && !defined(PARD) && !defined(DEER) && !defined(SILK)
 if(frost>.001||wet>.001){
 if(wp.y> -4.62){
 vec2 pat=wp.xz*.157+wp.yz*.076;
 float variation=texture2D(detail,pat).g;
 float grain=texture2D(detail,pat*5.11).g;
 float weight=n.y;
 #if defined(LEAF) || defined(WILD)
 weight=.57+abs(n.y)*.51;
 #endif
 float veneer=smoothstep(.23,.54,weight*.71+.54*variation+.35*grain-.185);
 float snow=smoothstep(.0,.94,frost)*veneer;
 float under=smoothstep(-.77,.38,weight)*mix(.55,1.,variation);
 soaked=under*wet;
 col=mix(col*(1.-soaked*.271),mix(vec3(.537,.622,.689),vec3(1.08,1.085,1.12),.57+variation*.54),snow);
 rough=mix(mix(rough,.217,soaked),.87,snow);metal*=1.-snow;
 gloss+=soaked*.16;
 }
 }
 #endif
 float nd=dot(n,sun);
 float diff=max(0.,nd);
 float nl=clamp(n.y*.5+.5,.0,1.);
 float sh=shadow(wp+normalize(N)*pixel*85.);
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
 sky*=mix(vec3(1.),vec3(.861,.941,1.12),cloudCover);
 sky+=lightning*vec3(.53,.61,.781);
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
 // Local warm light spill and soot at the eaves, before atmospheric scattering.
 if(abs(wp.x)<76.&&abs(wp.x)>19.&&wp.z>-3.&&wp.z<23.&&wp.y>5.&&wp.y<35.){
 float glow=0.;
 for(int i=0;i<8;i++){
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
 if(wp.z>103.&&wp.z<142.&&abs(wp.x)<30.)result*=.59;
 #endif
 #ifdef BARK
 result*=1.-.24*face;
 float hardBank=(1.-smoothstep(1.58,4.91,abs(wp.y+4.63)))*(1.-smoothstep(25.,37.,length(wp.xz-vec2(-49.,27.))));
 result*=1.-.31*hardBank;
 vec2 sunPoint=vec2(-12.-.311*(wp.y-36.),wp.y);
 float twistBark=(1.-smoothstep(2.,9.,abs(wp.x-sunPoint.x)+2.8*sin(.41*wp.y)))*(1.-smoothstep(11.,31.,abs(wp.z-8.)))*smoothstep(6.,34.,wp.y)*(1.-smoothstep(37.,53.,wp.y));
 result+=col*vec3(1.14,1.06,.91)*twistBark*(.31+1.47*open)*(.52+.5*diff)*(1.-moon)*(1.-cloudCover);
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
 if(wp.y< -4.63&&length((wp.xz-vec2(-51.,26.))/vec2(32.,39.5))<1.11){
 vec2 ca=wp.xz*.347+wp.y*.14;
 float q=texture2D(detail,ca+clockT*vec2(.061,.034)).r;
 float p=texture2D(detail,ca.yx-clockT*vec2(.037,.081)).g;
 float rays=exp(-abs(p-q+.034*cos(wp.z))*.94*46.);
 result+=col*vec3(.25,.58,.51)*rays*(1.-moon*.76);
 result+=vec3(.023,.076,.061);
 #ifdef FISH
 result=col*.87+result*.31;
 #endif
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
 sky*=mix(vec3(1.),vec3(.16,.291,.472),moon);
 vec3 image=texture2D(reflection,at).rgb;
 float reflectZ=texture2D(refDepth,at).x;
 float edge=max(abs(tex.x-.5),abs(tex.y-.5));
 float limit=(1.-smoothstep(.45,.51,edge))*mirrorWeight;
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
 vec3 water=mix(medium,bottom*vec3(1.13,1.08,1.11),transmittance);
 vec3 result=mix(water,image*(1.-.193*cloudCover),.226+.676*fresnel);
 vec2 hc=p.xz*.76+clockT*vec2(.093,.067);
 vec3 highlights=texture2D(detail,hc+normal.xz*.31).rgb*.65+texture2D(detail,mat2(.87,.48,-.48,.87)*hc*.68-clockT*.12).ggr*.35;
 float dapple=smoothstep(.178,.44,field(p.xz*.094));
 float sparkles=pow(smoothstep(.414,.638,highlights.g+normal.z),3.)*dapple;
 float sparkle=sparkles*.83+pow(max(0.,dot(reflectRay,sun)),243.)+pow(max(0.,dot(reflectRay,sun)),2452.)*2.;
 result+=vec3(.971,.89,.731)*sparkle*(1.-moon*.76)*(1.-cloudCover);
 result+=vec3(.94,1.,1.)*smoothstep(.13,.246,length(normal.xz))*.73;
 result+=vec3(.008,.026,.044);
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
 x*=1.-.046*occlusion;
 float powSun=pow(max(0.,dot(dir,sun)),6.);
 vec3 mist=mix(vec3(.44,.625,.769),vec3(.88,.93,.92),powSun);
 mist=mix(mist,vec3(.091,.177,.326)+powSun*.17,moon);
 float excess=max(0.,distanceEye-152.)*smoothstep(.002,.0035,density);
 float air=1.-exp(-density*pow(distanceEye,.966)-excess*.009);
 float floorFog=haze*exp(-abs(world.y+1.)*.091)*smoothstep(24.,100.,distanceEye);
 x=mix(x,mist,min(.999,air+floorFog*(1.-air)));
 if(z>=.9999999){
 x=mix(mix(mix(vec3(.425,.603,.697),vec3(.86,.94,.94),smoothstep(-.05,.26,dir.y)),vec3(.274,.56,.776),smoothstep(-.09,.88,dir.y)),vec3(.046,.069,.15),moon);
 x+=vec3(1.,.85,.6)*powSun*(1.-moon*.8);
 if(dir.y>.004&&cameraPosition.y<3500.){
 vec2 cloudPos=(dir.xz/max(.06,dir.y+.08)+cameraPosition.xz*.00032)*1.8;
 float cloudsAt=clouds(cloudPos+clockT*vec2(.033,.009));
 float coverage=smoothstep(.361-.267*cloudCover,.694-.23*cloudCover,cloudsAt)*smoothstep(.0,.22,dir.y);
 vec3 overcast=mix(vec3(.99,.992,.971),vec3(.46,.554,.609),cloudCover);
 x=mix(x,overcast*(1.-moon*.86),coverage*(.85+.14*cloudCover));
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
 // Composite the moving surface between the viewer and the actual river bed.
 float waterRay=(pondLevel-cameraPosition.y)/(dir.y+.0000001);
 bool sub=cameraPosition.y<pondLevel&&pondDistance(cameraPosition.xz)<1.12;
 if(waterRay>.0&&waterRay<distanceEye&&waterRay<490.){
 vec3 intercept=cameraPosition+dir*waterRay;
 if(pondDistance(intercept.xz)<1.161&&!sub){
 vec3 pond=pondShade(intercept,dir,waterRay,mist,distanceEye-waterRay);
 distanceEye=waterRay;world=intercept;
 x=mix(pond,mist,1.-exp(-waterRay*density));
 }
 }
 if(sub){
 float metersInWater=waterRay>0.?min(waterRay,distanceEye):distanceEye;
 vec3 blue=mix(vec3(.022,.244,.278),vec3(.116,.491,.46),clamp(.6+.46*dir.y,.0,1.))*(1.-moon*.76);
 if(waterRay>.0&&waterRay<distanceEye){
 vec3 p=cameraPosition+dir*waterRay;
 vec3 n=waveNormal(p.xz);
 float snell=smoothstep(.633,.712,dot(n,dir));
 vec3 behind=texture2D(colors,v+n.xz*.088).rgb;
 if(z>.999999)behind=vec3(.89,.96,1.);
 x=mix(blue*1.53,behind,snell*.84);
 }
 x=mix(x,blue,1.-exp(-metersInWater*.105));
 vec2 lane=cameraPosition.xz+dir.xz*4.+clockT*.109;
 x+=vec3(.114,.235,.197)*pow(field(lane*.57),3.)*smoothstep(-.324,.814,dir.y);
 distanceEye=min(11.,distanceEye);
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
 x+=vec3(1.,.958,.79)*rays*.099*(1.-moon*.92)*strength*(1.-cloudCover);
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
 x+=texture2D(halo,v).rgb*.46;
 x=grade(x);
 x=mix(x,vec3(dot(x,vec3(.26,.62,.12))),.077*(1.-moon));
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
 gl_PointSize=clamp(size*height*projectionMatrix[1][1]/(-2.*p.z),1.,280.);
 c=color*(.88+.12*sin(clockT*2.+position.x))*(1.+moon*.45);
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
 if(k==='stag'||k==='pard')return animal(d,k)
 const map=await loader.loadAsync('data:image/'+(k==='projection'?'jpeg':'webp')+';base64,'+d)
 if(k!=='projection')map.wrapS=map.wrapT=T.RepeatWrapping
 map.anisotropy=mobile?2:4;lib[k]=map
 }))
 delete window.dataPack
 lib.leaves=clusterTexture(false);lib.spray=clusterTexture(true)
 const u={reflecting:entry(false),rings:entry(Array.from({length:6},()=>new T.Vector4(0,0,-5,1))),impulse:entry(new T.Vector4(0,0,-3,1)),cloudCover:entry(0),wet:entry(0),orbitSpan:entry(0),slice:entry(20000),clockT:entry(0),rain:entry(0),autumn:entry(0),frost:entry(0),wind:entry(1),veil:entry(0),lightning:entry(0),mossMap:entry(lib.ivy),
 porches:entry([[-26.51,14.39,9.37],[-38.64,16.49,13.95],[-51.86,20.96,15.91],[-68.76,28.93,12.81],[25.18,13.46,5.74],[37.44,13.71,10.67],[50.65,19.6,12.76],[69.5,28.47,9.78]].map(a=>V(...a))),moon:entry(0),sunVP:entry(new T.Matrix4()),sun:entry(V(-.68,1,.49).normalize()),shade:entry(null),pixel:entry(1/shadows),bake:entry(false),height:entry(500),detail:entry(lib.rock)}
 function material(k){
 if(mats[k])return mats[k]
 let defines={},common={uniforms:u,vertexColors:true}
 if(k==='glow')return mats[k]=new T.ShaderMaterial({...common,vertexShader:glowV,fragmentShader:glowF,depthWrite:false,transparent:true,blending:T.AdditiveBlending})
 if(['leaves','spray','leaf','grass'].includes(k))defines.LEAF=1
 if(k==='leaves'||k==='spray'){defines.CUT=1;defines.WIND=k==='spray'?.056:.145}
 if(k==='grass'||k==='leaf')defines.WIND=.032
 for(let type of ['lily','petal','fish','weed'])if(k===type)defines[type.toUpperCase()]=1
 if(k==='lily'||k==='weed')defines.LEAF=1
 if(k==='pard')defines.PARD=1
 if(k==='deer')defines.DEER=1
 if(k==='canopy')defines.WILD=1
 if(k==='moonbud')defines.BUD=1
 if(k==='spirit')defines.SPIRIT=1
 if(k==='lit')defines.LIT=1
 if(k==='water')defines.WATER=1
 if(k==='fall')defines.FALL=1
 if(k==='cascade')defines.CASCADE=1
 if(k==='ground')defines.GROUND=1
 if(k==='bark')defines.BARK=1
 for(let type of ['timber','panel','tile','rope','bronze','silk','paper','lamp','ceramic'])if(k===type)defines[type.toUpperCase()]=1
 let key=k==='timber'?'wood':k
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
 function bake(center=shadowCenter,r=111){
 shadowCenter.copy(center);sunCam.position.copy(center).addScaledVector(u.sun.value,315);sunCam.lookAt(center)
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
 let enabled=eye.y>tide&&delta.length()<317&&!(eye.z>89&&Math.abs(eye.x)<23&&eye.y<13)&&(delta.dot(forward)>-29||delta.length()<55)
 if(!enabled){pu.mirrorWeight.value=0;return}
 const moving=mirrorPose.distanceTo(eye)>.24||forward.dot(mirrorFwd)<.99987
 if(!moving&&time-lastReflect<(mobile?.16:.086)&&pu.mirrorWeight.value>0)return
 let frustum=new T.Frustum().setFromProjectionMatrix(vp(camera))
 if(!frustum.intersectsBox(new T.Box3(V(-89,-6,-17),V(-13,-4,69)))){pu.mirrorWeight.value=0;return}
 let factor=mobile?.356:.518
 let width=Math.round(Math.min(1366,rt.width*factor)),height=Math.round(width*rt.height/rt.width)
 if(mirror.width!==width||mirror.height!==height)mirror.setSize(width,height)
 secondary.copy(camera)
 secondary.layers.set(0)
 mirrorPose.copy(eye);mirrorFwd.copy(forward)
 secondary.position.y=2*tide-eye.y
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
