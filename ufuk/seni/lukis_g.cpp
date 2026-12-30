// Pelat ufuk: awan volumetrik raksasa, puncak kapur, danau cermin. Proyeksi silinder. Keluaran: float32 mentah.
#include <cmath>
#include <cstdio>
#include <cstdlib>
#include <vector>
#include <random>
#include <algorithm>
#include <string>
#include <omp.h>
using namespace std;
struct V{float x,y,z;V(float a=0,float b=0,float c=0):x(a),y(b),z(c){}};
static inline V operator+(V a,V b){return V(a.x+b.x,a.y+b.y,a.z+b.z);} static inline V operator-(V a,V b){return V(a.x-b.x,a.y-b.y,a.z-b.z);}
static inline V operator*(V a,float s){return V(a.x*s,a.y*s,a.z*s);} static inline V operator*(V a,V b){return V(a.x*b.x,a.y*b.y,a.z*b.z);}
static inline float dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;} static inline V norm(V a){return a*(1/sqrtf(dot(a,a)));}
static inline V mix(V a,V b,float t){return a*(1-t)+b*t;} static inline float mixf(float a,float b,float t){return a+(b-a)*t;}
static inline float cl(float x,float a=0,float b=1){return x<a?a:x>b?b:x;} static inline float ss(float a,float b,float x){x=cl((x-a)/(b-a));return x*x*(3-2*x);}
static inline unsigned H(int x,int y,int z){unsigned h=x*374761393u+y*668265263u+z*2147483647u*3u+z*1274126177u;h=(h^(h>>13))*1274126177u;return h^(h>>16);}
static inline float Hf(int x,int y,int z){return (H(x,y,z)&0xffffff)/16777215.f;}
static float vn(float x,float y,float z){int i=floorf(x),j=floorf(y),k=floorf(z);x-=i;y-=j;z-=k;x=x*x*x*(x*(x*6-15)+10);y=y*y*y*(y*(y*6-15)+10);z=z*z*(3-2*z);
 #define C(a,b,c) Hf(i+a,j+b,k+c)
 float r=mixf(mixf(mixf(C(0,0,0),C(1,0,0),x),mixf(C(0,1,0),C(1,1,0),x),y),mixf(mixf(C(0,0,1),C(1,0,1),x),mixf(C(0,1,1),C(1,1,1),x),y),z);
 #undef C
 return r;}
static float worley(float x,float y,float z){int i=floorf(x),j=floorf(y),k=floorf(z);float m=9;for(int a=-1;a<2;a++)for(int b=-1;b<2;b++)for(int c=-1;c<2;c++){unsigned h=H(i+a,j+b,k+c);float px=i+a+(h&1023)/1023.f-x,py=j+b+((h>>10)&1023)/1023.f-y,pz=k+c+((h>>20)&1023)/1023.f-z;float d=px*px+py*py+pz*pz;if(d<m)m=d;}return sqrtf(m);}
static float fbm(float x,float y,float z,int o){float s=0,a=.5;for(int i=0;i<o;i++){s+=a*vn(x,y,z);x=x*2.03f+17.1f;y=y*2.03f+3.7f;z=z*2.03f+9.2f;a*=.5f;}return s;}
// ---------- awan ----------
const float X0=-88,Y0=0,Z0=16;const float VX=.2f;const int NX=780,NY=230,NZ=460;
vector<float> G,L;int LX,LY,LZ;
static inline float samp(const vector<float>&g,int nx,int ny,int nz,float v,V p,float out){float x=(p.x-X0)/v-.5f,y=(p.y-Y0)/v-.5f,z=(p.z-Z0)/v-.5f;int i=floorf(x),j=floorf(y),k=floorf(z);if(i<0||j<0||k<0||i>=nx-1||j>=ny-1||k>=nz-1)return out;x-=i;y-=j;z-=k;const float*q=&g[((size_t)k*ny+j)*nx+i];size_t a=nx,b=(size_t)nx*ny;
 return mixf(mixf(mixf(q[0],q[1],x),mixf(q[a],q[a+1],x),y),mixf(mixf(q[b],q[b+1],x),mixf(q[b+a],q[b+a+1],x),y),z);}
V SUN;int MODE=0;V CL(1.0f,.90f,.755f),AB(.30f,.46f,.66f),AA(.42f,.60f,.82f),BB(.62f,.58f,.50f),HZ(.80f,.885f,.94f);
struct Sp{V p;float r;};
void buatAwan(){G.assign((size_t)NX*NY*NZ,1.25f);mt19937 rg(97);uniform_real_distribution<float>U(0,1);vector<Sp>S;
 auto dir=[&](bool atas){while(1){V d(U(rg)*2-1,U(rg)*2-1,U(rg)*2-1);float l=dot(d,d);if(l<1&&l>.05){d=norm(d);if(atas&&d.y<-.25f)continue;return d;}}};
 // dinding awan: menjulang di kanan, menyapu turun ke ufuk kiri
 auto tubuh=[&](float x,float z,float h,float lebar,int n){for(int i=0;i<n;i++){float t=pow(U(rg),.8f);float w=lebar*(1-.55f*t*t)*(.78f+.42f*sinf(t*7+x*1.7f));float a=U(rg)*6.283f,q=sqrtf(U(rg))*w;float r=lebar*mixf(.44f,.36f,t)*(.55f+.8f*U(rg));S.push_back({V(x+cosf(a)*q+t*t*h*.10f*sinf(x*.9f),1.6f+r*.55f+t*(h-r),z+sinf(a)*q*.8f),r});}};
 tubuh(-13,44,46,12,110);tubuh(-3,47,40,10.5,85);tubuh(-24,45,35,10,75);tubuh(7,50,30,9,62);tubuh(-35,50,26,9,55);tubuh(15,54,20,7.5,46);tubuh(-9,35,14,6.5,40);tubuh(23,58,13,6,34);tubuh(-26,35,10,5.5,32);
 for(int i=0;i<24;i++){float t=i/23.f;float x=mixf(26,62,t),z=mixf(60,96,t),h=mixf(11,3.0,powf(t,.6f))*(.75f+.5f*U(rg));tubuh(x,z,h,mixf(5,3.4,t),16);}
 for(int i=0;i<18;i++)tubuh(-55+U(rg)*100,40+U(rg)*12,2.5f+1.4f*U(rg),1.5f+U(rg),6);
 size_t n0=S.size();for(size_t i=0;i<n0;i++){int m=9+U(rg)*5;for(int k=0;k<m;k++){V d=dir(true);float r=S[i].r*(.26f+.24f*U(rg));S.push_back({S[i].p+d*(S[i].r*.93f),r});}}
 size_t n1=S.size();for(size_t i=n0;i<n1;i++){int m=7;for(int k=0;k<m;k++){V d=dir(true);float r=S[i].r*(.28f+.24f*U(rg));if(r<.22f)continue;S.push_back({S[i].p+d*(S[i].r*.92f),r});}}
 fprintf(stderr,"bola %zu\n",S.size());
 #pragma omp parallel for schedule(dynamic,4)
 for(int k=0;k<NZ;k++){float z=Z0+(k+.5f)*VX;for(auto&s:S){float dz=fabsf(z-s.p.z);float R=s.r+1.2f;if(dz>R)continue;int j0=max(0,(int)((s.p.y-R-Y0)/VX)),j1=min(NY-1,(int)((s.p.y+R-Y0)/VX)),i0=max(0,(int)((s.p.x-R-X0)/VX)),i1=min(NX-1,(int)((s.p.x+R-X0)/VX));for(int j=j0;j<=j1;j++){float y=Y0+(j+.5f)*VX,dy=y-s.p.y;float*q=&G[((size_t)k*NY+j)*NX];for(int i=i0;i<=i1;i++){float x=X0+(i+.5f)*VX,dx=x-s.p.x;float d=sqrtf(dx*dx+dy*dy+dz*dz)-s.r;if(d<q[i])q[i]=d;}}}
  for(int j=0;j<NY;j++){float y=Y0+(j+.5f)*VX;float*q=&G[((size_t)k*NY+j)*NX];for(int i=0;i<NX;i++){float d=q[i];if(d<1.3f&&d>-1.6f){float x=X0+(i+.5f)*VX;float w1=worley(x*.42f,y*.42f,z*.42f),w2=worley(x*.95f+7,y*.95f,z*.95f);d+=(w1-.45f)*.95f+(w2-.45f)*.42f;}float dasar=1.5f+.5f*fbm((X0+i*VX)*.12f,0,z*.12f,3);d=max(d,(dasar-y)*1.1f);q[i]=d;}}}
}
static inline float rapat(V p,int det){float d=samp(G,NX,NY,NZ,VX,p,6);if(d>.7f)return 0;if(det){float f=1.9f;V q=p+V(fbm(p.x*.9f,p.y*.9f,p.z*.9f,2),fbm(p.y,p.z+5,p.x,2),0)*.5f;d+=(worley(q.x*f,q.y*f,q.z*f)-.42f)*.30f;if(det>1){d+=(worley(q.x*4.3f,q.y*4.3f,q.z*4.3f)-.42f)*.13f;d+=(worley(q.x*9.1f,q.y*9.1f,q.z*9.1f)-.42f)*.06f;}}return cl(-d/.16f);}
void buatCahaya(){LX=NX/2;LY=NY/2;LZ=NZ/2;L.assign((size_t)LX*LY*LZ,0);float v=VX*2;
 #pragma omp parallel for schedule(dynamic,2)
 for(int k=0;k<LZ;k++)for(int j=0;j<LY;j++)for(int i=0;i<LX;i++){V p(X0+(i+.5f)*v,Y0+(j+.5f)*v,Z0+(k+.5f)*v);float t=0,st=.22f,s=.15f;for(int n=0;n<26;n++){V q=p+SUN*s;float d=samp(G,NX,NY,NZ,VX,q,6);t+=cl(-d/.2f)*st;s+=st;st*=1.16f;}L[((size_t)k*LY+j)*LX+i]=t;}}
static inline float hg(float c,float g){return (1-g*g)/powf(1+g*g-2*g*c,1.5f)*.0796f;}
V langit(V d){float h=max(d.y,0.f);if(MODE==1){float a=atan2f(d.x,d.z);float dk=cl(.5f-.5f*sinf(a*1.1f+.2f));float t=powf(h,.6f);V c=mix(mix(V(1.0f,.80f,.58f),V(1.0f,.68f,.40f),dk),V(.93f,.70f,.66f),ss(0,.24f,t));c=mix(c,V(.52f,.60f,.78f),ss(.18f,.55f,t));c=mix(c,V(.12f,.23f,.47f),ss(.45f,1.0f,t));float m=max(0.f,dot(d,SUN));return c+V(1,.62f,.28f)*(.22f*powf(m,14)+.55f*powf(m,160)+3.f*powf(m,9000));}float t=powf(h,.52f);V bawah(.90f,.945f,.965f),tengah(.52f,.70f,.86f),atas(.115f,.30f,.60f);V c=t<.45f?mix(bawah,tengah,ss(0,.45f,t)):mix(tengah,atas,ss(.40f,1.02f,t));float m=max(0.f,dot(d,SUN));c=c+V(1,.93f,.8f)*(.10f*powf(m,6)+.10f*powf(m,40));return c;}
// kembalikan warna (premultiplied) dan alfa
void awan(V o,V d,float jit,V&c,float&A,float&jarak){float t0=(Z0-o.z)/max(d.z,1e-4f);float t1=(Z0+NZ*VX-o.z)/max(d.z,1e-4f);if(d.z<.02f){c=V();A=0;return;}if(d.y>1e-4f)t1=min(t1,(NY*VX-.3f-o.y)/d.y);float T=1;V S;float t=max(t0,0.f)+jit*.25f;float mu=dot(d,SUN);float dj=0;
 while(t<t1&&T>.012f){V p=o+d*t;float s0=samp(G,NX,NY,NZ,VX,p,6);if(s0>.75f){t+=max(.12f,(s0-.6f)*.8f);continue;}float r=rapat(p,2);float st=.085f;if(r>0){float sig=r*4.2f;float od=samp(L,LX,LY,LZ,VX*2,p,0);
   // detail bayang sendiri
   float ds=0;for(int n=1;n<=3;n++)ds+=rapat(p+SUN*(n*.16f),1)*.16f;float tau=(od*1.0f+ds*1.6f)*1.55f;
   float L1=0,a=1,b=1,g=.55f;for(int n=0;n<4;n++){L1+=a*expf(-b*tau)*(hg(mu,g)+.035f);a*=.62f;b*=.30f;g*=.5f;}
   float pw=1-.55f*expf(-(od+ds)*5.f);
   float hh=cl((p.y-1.5f)/22);float ao=cl(.42f+.58f*ss(-1.6f,.1f,s0));
   V am=mix(AB,AA,hh)*(.50f*ao*ao+.04f)+BB*(.10f*(1-hh));
   V li=CL*(L1*pw*5.4f);V e=li+am;float dT=expf(-sig*st);S=S+e*(T*(1-dT));dj+=t*T*(1-dT);T*=dT;}t+=st*(T<.4f?1.5f:1.f);}
 A=1-T;if(A<.004f){A=0;c=V();return;}jarak=dj/A;float hz=1-expf(-max(0.f,jarak-38)*.0098f*(1.25f-cl(d.y*2.6f)));c=mix(S,HZ*A,cl(hz));}
