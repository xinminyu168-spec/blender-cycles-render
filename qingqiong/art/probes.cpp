// Offline irradiance field of the carved sanctuary. Coordinate units in metres.
// zig c++ -O3 -ffast-math -nostdlib++ probes.cpp -o probes.exe
// probes.exe lamps.bin light.raw bounce.raw 9
// Gzip the last two outputs separately into assets/{light,bounce}.bin.gz.
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <stdint.h>
#ifdef _WIN32
#define WIN32_LEAN_AND_MEAN
#define NOMINMAX
#include <windows.h>
#else
#include <pthread.h>
#endif
struct V {
 float x,y,z;
 V operator+(V b) const{return {x+b.x,y+b.y,z+b.z};}
 V operator-(V b) const{return {x-b.x,y-b.y,z-b.z};}
 V operator*(float s) const{return {x*s,y*s,z*s};}
 V mul(V b)const{return {x*b.x,y*b.y,z*b.z};}
 float dot(V b)const{return x*b.x+y*b.y+z*b.z;}
 V cross(V b)const{return {y*b.z-z*b.y,z*b.x-x*b.z,x*b.y-y*b.x};}
 float operator[](int i)const{return i==0?x:i==1?y:z;}
 V norm()const{return *this*(1.f/sqrtf(dot(*this)+.00000001f));}
};
static inline float mn(float a,float b){return a<b?a:b;}
static inline float mx(float a,float b){return a>b?a:b;}
static inline float sat(float x){return mn(1,mx(0,x));}
static inline V minV(V a,V b){return {mn(a.x,b.x),mn(a.y,b.y),mn(a.z,b.z)};}
static inline V maxV(V a,V b){return {mx(a.x,b.x),mx(a.y,b.y),mx(a.z,b.z)};}
struct Face{V a,u,v,ctr;};
struct Light{V pos;float size;};
struct Node{V lo,hi;int from,n;};
struct Field{float energy;V shaft;float sky,ao,vis,bounce;};
struct Pixel{uint8_t x,y,z,a;};
#ifdef SKYLIGHT
// Exterior atlas: run the node exporter with "sky" after its output
// file and compile with -DSKYLIGHT. The output is a packed RG8 volume.
const V org={-80,-8,-23};
const float step=.5f;
const int W=320,H=176,D=192,N=W*H*D;
struct RG{uint8_t r,g;};
static RG* grove;
static uint8_t* nearSurface;
#elif defined(MARKET)
const V org={697.52f,85.3f,-469.02f};
const float step=.26f;
const int W=96,H=40,D=232,N=W*H*D;
#elif defined(LODGE)
V org;
const float step=.15f;
const int W=64,H=30,D=48,N=W*H*D;
#else
const V org={-9,5.4f,10.8f};
const float step=.18f;
const int W=100,H=128,D=248,N=W*H*D;
#endif
int nn=1,nt,nl,workers;
Face* tris; Light* lamps; Node* nodes;
static Field *vol;
static Pixel *direct,*indirect;
static const int Samples=42;
static V rays[Samples];
static int grid(int x,int y,int z){return x+W*(y+H*z);}
static int indexOf(V v){
 V d=(v-org)*(1.f/step);
 int x=(int)d.x,y=(int)d.y,z=(int)d.z;
 if(x<0||x>=W||y<0||y>=H||z<0||z>=D)return 0;
 return grid(x,y,z);
}
// A median fallback handles overlapping fittings and coplanar leaf triangles.
void split(int lo,int hi,int id,int depth){
 V l={1e10f,1e10f,1e10f},r=l*(-1),p=l,q=r;
 for(int i=lo;i<hi;i++){
 Face f=tris[i];V b=f.a+f.u,c=f.a+f.v;
 l=minV(l,minV(f.a,minV(b,c)));r=maxV(r,maxV(f.a,maxV(b,c)));
 p=minV(p,f.ctr);q=maxV(q,f.ctr);
 }
 nodes[id]={l,r,lo,hi-lo};
 if(hi-lo<=6||depth>=40)return;
 V d=q-p;int k=d.x>d.y?0:1;
 if(d.z>d[k])k=2;
 int mid=lo;
 float pivot=(p[k]+q[k])*.5f;
 for(int i=lo;i<hi;i++)if(tris[i].ctr[k]<pivot){
 Face t=tris[mid];tris[mid]=tris[i];tris[i]=t;mid++;
 }
 if(mid==lo||mid==hi)mid=(lo+hi)/2;
 int c=nn;nn+=2;nodes[id].from=c;nodes[id].n=0;
 split(lo,mid,c,depth+1);split(mid,hi,c+1,depth+1);
}
inline float slab(int id,V p,V inv,float t){
 Node a=nodes[id];
 V q=(a.lo-p).mul(inv),r=(a.hi-p).mul(inv);
 V l=minV(q,r),u=maxV(q,r);
 float low=mx(mx(l.x,l.y),mx(.0009f,l.z)),up=mn(mn(u.x,u.y),mn(t,u.z));
 return low<=up?low:1e20f;
}
float trace(V p,V d,float limit,bool early=false){
 int list[64];float bounds[64];
 int head=1;list[0]=0;bounds[0]=0;
 V inv={1.f/(d.x+1.e-15f),1.f/(d.y+1.e-15f),1.f/(d.z+1.e-15f)};
 while(head){
 int id=list[--head];if(bounds[head]>=limit)continue;
 const Node a=nodes[id];
 if(a.n==0){
 int x=a.from;float l=slab(x,p,inv,limit),r=slab(x+1,p,inv,limit);
 if(l<r){
 if(r<limit){list[head]=x+1;bounds[head++]=r;}
 if(l<limit){list[head]=x;bounds[head++]=l;}
 }else{
 if(l<limit){list[head]=x;bounds[head++]=l;}
 if(r<limit){list[head]=x+1;bounds[head++]=r;}
 }
 continue;
 }
 for(int i=a.from;i<a.from+a.n;i++){
 const Face& f=tris[i];
 V r=d.cross(f.v);float det=f.u.dot(r);
 if(fabsf(det)<1.e-10f)continue;
 float z=1.f/det;V s=p-f.a;
 float u=s.dot(r)*z;if(u<0||u>1)continue;
 V h=s.cross(f.u);float v=d.dot(h)*z;
 if(v<0||u+v>1)continue;
 float dist=f.v.dot(h)*z;
 if(dist<.001f||dist>=limit)continue;
 if(early)return dist;
 limit=dist;
 }
 }
 return limit;
}
bool active(V p){
#if defined(LODGE) || defined(MARKET)
 return true;
#endif
 float x=fabsf(p.x),y=p.y,z=p.z;
 if(y>6.23f&&y<10.68f&&x<6.28f&&z>38.02f&&z<52.3f)return true;
 if(y>11.58f&&y<16.08f&&x<5.18f&&z>30.68f&&z<41.9f)return true;
 if(y>15.17f&&y<19.85f&&x<5.11f&&z>25.46f&&z<38.11f)return true;
 if(y>23.09f&&y<27.9f&&x<8.85f&&z>12.08f&&z<26.21f)return true;
 if(fabsf(p.x-3.01f)<1.92f&&z>33.49f&&z<44.02f&&y>6.18f+(43.334f-z)*.5866f&&y<10.92f+(43.334f-z)*.5866f)return true;
 if(fabsf(p.x+2.821f)<1.92f&&z>29.37f&&z<37.59f&&y>11.46f+(36.92f-z)*.5341f&&y<16.18f+(36.92f-z)*.5341f)return true;
 return fabsf(p.x-2.936f)<1.92f&&z>18.54f&&z<33.47f&&y>15.14f+(32.76f-z)*.5869f&&y<19.81f+(32.76f-z)*.5869f;
}
void compute(V p,Field& f){
 // Integrate soft shadows of the actual candle flames and lanterns.
 float I=0; V L={};
 for(int j=0;j<nl;j++){
 Light a=lamps[j];
 V delta=a.pos-p;
 float d2=delta.dot(delta);
 if(d2>48.5f)continue;
 float flux=mn(2.98f,.219f+.415f*a.size*a.size);
 float d=sqrtf(d2+.00001f),w=flux*sat((6.91f-d)*.36f)/(.233f+d2);
 if(w<.014f)continue;
 int count=d<2.32f?7:d<4.1f?4:2;
 float radius=mn(.16f,a.size*.058f);
 int hits=0;
 for(int k=0;k<count;k++){
 V r=delta+rays[(k*13+j*5)%Samples]*radius;
 float l=sqrtf(r.dot(r)+1.e-7f);
 float stop=l-.039f;
 hits+=trace(p,r*(1.f/l),stop,true)>=stop;
 }
 float power=w*hits/count;
 I+=power;L=L+delta*(power/d);
 }
 f.energy=I;
 f.shaft=L*(1.f/(.037f+I));
}
void gather(V p,Field& f){
 // One diffuse bounce and proximity falloff from a spherical quadrature,
 // independent of the direction of the outdoor key light.
 float reflected=0,ao=0,sky=0,vis=0;
 for(int i=0;i<Samples;i++){
 V v=rays[i];
 float d=trace(p,v,6.31f);
 ao+=mn(1,d*2.45f);
 vis+=mn(1,d*.544f);
 if(d>6.29f){sky+=mx(.04f,.48f*v.y+.23f*v.z+.27f);continue;}
 const Field& q=vol[indexOf(p+v*mx(0,d-.129f))];
 float hemi=sat(.33f-.63f*v.dot(q.shaft));
 reflected+=mn(q.energy,4.f)*hemi*(.68f+.32f*sat(d*2.7f));
 }
 f.ao=ao/Samples; f.sky=sky/Samples; f.bounce=reflected/Samples; f.vis=vis/Samples;
}
inline uint8_t encode(float x,int n=63){return uint8_t(255.f*floorf(sat(x)*n+.5f)/n+.5f);}
#ifdef SKYLIGHT
static void initAtlas(){
 grove=(RG*)calloc(N,sizeof(RG));
 nearSurface=(uint8_t*)calloc(N,1);
 int activeCells=0;
 for(int k=0;k<N;k++)grove[k].r=255;
 for(int i=0;i<nt;i++){
 const Face& t=tris[i];
 V a=(t.a-org)*(1.f/step),b=a+t.u*(1.f/step),c=a+t.v*(1.f/step);
 V p=minV(a,minV(b,c))-V{2.56f,2.56f,2.56f};
 V q=maxV(a,maxV(b,c))+V{2.56f,2.56f,2.56f};
 int x0=int(mx(p.x,0)),x1=int(mn(q.x,W-1));
 int y0=int(mx(p.y,0)),y1=int(mn(q.y,H-1));
 int z0=int(mx(p.z,0)),z1=int(mn(q.z,D-1));
 for(int z=z0;z<=z1;z++)for(int y=y0;y<=y1;y++){
 int k=grid(x0,y,z);
 for(int x=x0;x<=x1;x++,k++)nearSurface[k]=1;
 }
 }
 for(int k=0;k<N;k++)activeCells+=nearSurface[k]!=0;
 printf("sky probes %d\n",activeCells);fflush(stdout);
}
static RG exterior(V p){
 // Sky contribution and mean free path, weighted towards the upper hemisphere.
 float visibility=0,ws=0;
 for(int i=0;i<Samples;i++){
 V v=rays[i];
 float w=.37f+.86f*mx(0,v.y)+.23f*mx(0,v.z);
 float d=trace(p,v,14.3f);
 visibility+=w*(.43f*sat(d*.563f)+.27f*sat(d*.161f)+.30f*sat(d*.07f));
 ws+=w;
 }
 float light=0;
 if(p.y>3.4f&&p.y<64.f&&p.z<73.f)for(int i=0;i<nl;i++){
 Light a=lamps[i];
 V q=a.pos-p;
 float d2=q.dot(q);
 if(d2>32.f)continue;
 float d=sqrtf(d2+1.e-6f);
 float f=mn(2.18f,.741f*a.size*a.size+.131f)*sat((5.634f-d)*.582f)/(.273f+d2);
 if(f<.013f)continue;
 float stop=mx(.01f,d-mn(.244f,a.size*.16f+.051f));
 if(trace(p,q*(1.f/d),stop,true)>=stop)light+=f;
 }
 return RG{encode(visibility/ws,47),encode(sqrtf(light*.264f),63)};
}
#endif
static int pass;
#ifdef _WIN32
static DWORD WINAPI worker(LPVOID id){
#else
static void* worker(void* id){
#endif
 for(int z=(int)(intptr_t)id;z<D;z+=workers)
 for(int y=0;y<H;y++)for(int x=0;x<W;x++){
 V p=org+V{x+.5f,y+.5f,z+.5f}*step;
#ifdef SKYLIGHT
 int n=grid(x,y,z);
 if(nearSurface[n])grove[n]=exterior(p);
#else
 if(!active(p))continue;
 const int k=grid(x,y,z);
 Field& a=vol[k];
 if(pass==0){compute(p,a);continue;}
 gather(p,a);
 indirect[k]={encode(sqrtf(a.bounce*.73f)),encode(a.ao,47),encode(sqrtf(a.sky*2.6f),47),encode(a.vis,47)};
#endif
 }
 return 0;
}
void run(int n){
 pass=n;
#ifdef _WIN32
 HANDLE pool[24];
 for(int k=0;k<workers;k++)pool[k]=CreateThread(nullptr,0,worker,(LPVOID)(intptr_t)k,0,nullptr);
 WaitForMultipleObjects(workers,pool,TRUE,INFINITE);
 for(int k=0;k<workers;k++)CloseHandle(pool[k]);
#else
 pthread_t pool[24];
 for(int k=0;k<workers;k++)pthread_create(&pool[k],nullptr,worker,(void*)(intptr_t)k);
 for(int k=0;k<workers;k++)pthread_join(pool[k],nullptr);
#endif
}
int main(int argc,char **argv){
 if(argc<4)return 1;
#ifdef LODGE
 if(argc<8)return 1;
 org=V{(float)atof(argv[5])-4.8f,(float)atof(argv[6])-.57f,(float)atof(argv[7])-3.6f};
#endif
 workers=argc>4?atoi(argv[4]):6;if(workers<1||workers>24)workers=6;
 FILE *in=fopen(argv[1],"rb");if(!in)return 2;
 if(fread(&nt,4,1,in)!=1||fread(&nl,4,1,in)!=1||nt>4000000||nt<1||nl>6000||nl<1)return 3;
 lamps=(Light*)malloc(sizeof(Light)*nl);tris=(Face*)malloc(sizeof(Face)*nt);nodes=(Node*)malloc(sizeof(Node)*(nt*2+2));
 for(int i=0;i<nt;i++){
 V v[3];if(fread(v,12,3,in)!=3)return 4;
 tris[i]={v[0],v[1]-v[0],v[2]-v[0],(v[0]+v[1]+v[2])*(1.f/3)};
 }
 if(fread(lamps,sizeof(Light),nl,in)!=(size_t)nl)return 5;
 fclose(in);
#ifdef SKYLIGHT
 initAtlas();
#else
 vol=(Field*)calloc(N,sizeof(Field));direct=(Pixel*)calloc(N,sizeof(Pixel));indirect=(Pixel*)calloc(N,sizeof(Pixel));
#endif
 for(int i=0;i<Samples;i++){
 float t=.14f+i*2.39996323f,y=(i+.49f)*2.f/Samples-1.f,r=sqrtf(1-y*y);
 rays[i]={r*cosf(t),y,r*sinf(t)};
 }
 split(0,nt,0,0);printf("%d triangles, %d BVH nodes, %d lights\n",nt,nn,nl);fflush(stdout);
#ifdef SKYLIGHT
 run(1);
 FILE *out=fopen(argv[2],"wb");if(!out)return 6;
 if(fwrite(grove,sizeof(RG),N,out)!=N)return 7;
 fclose(out);
#else
 for(int p=0;p<2;p++){
 run(p);
 FILE *out=fopen(argv[2+p],"wb");if(!out)return 6;
 if(p==0){
 for(int k=0;k<N;k++)if(vol[k].energy>.0001f){
 Field& a=vol[k];V t=a.shaft*.5f+V{.5f,.5f,.5f};
 direct[k]={encode(t.x,31),encode(t.y,31),encode(t.z,31),encode(sqrtf(a.energy/13.f),95)};
 }
 }
 if(fwrite(p==0?direct:indirect,sizeof(Pixel),N,out)!=N)return 7;
 fclose(out);printf("pass %d OK\n",p+1);fflush(stdout);
 }
#endif
}
