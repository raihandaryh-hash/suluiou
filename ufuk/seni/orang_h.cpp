// Tokoh dipahat sebagai volume (medan jarak), diberi cahaya, lalu dilukis di cat_orang.py. Tanpa wajah; kepala terpisah dari badan (Raihan 30 Nov 2026).
#include <cmath>
#include <cstdio>
#include <cstdlib>
#include <vector>
#include <algorithm>
#include <cstring>
using namespace std;
struct V{float x,y,z;V(float a=0,float b=0,float c=0):x(a),y(b),z(c){}};
static inline V operator+(V a,V b){return V(a.x+b.x,a.y+b.y,a.z+b.z);} static inline V operator-(V a,V b){return V(a.x-b.x,a.y-b.y,a.z-b.z);} static inline V operator*(V a,float s){return V(a.x*s,a.y*s,a.z*s);} static inline V operator*(V a,V b){return V(a.x*b.x,a.y*b.y,a.z*b.z);}
static inline float dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;} static inline float len(V a){return sqrtf(dot(a,a));} static inline V norm(V a){return a*(1/(len(a)+1e-9f));} static inline V cross(V a,V b){return V(a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x);}
static inline float cl(float x,float a=0,float b=1){return x<a?a:x>b?b:x;} static inline float mixf(float a,float b,float t){return a+(b-a)*t;} static inline V mix(V a,V b,float t){return a*(1-t)+b*t;} static inline float ss(float a,float b,float x){x=cl((x-a)/(b-a));return x*x*(3-2*x);}
static inline float Hf(int x,int y,int z){unsigned h=x*374761393u+y*668265263u+z*1274126177u;h=(h^(h>>13))*1274126177u;h^=h>>16;return (h&0xffffff)/16777215.f;}
static float vn(float x,float y,float z){int i=floorf(x),j=floorf(y),k=floorf(z);x-=i;y-=j;z-=k;x=x*x*(3-2*x);y=y*y*(3-2*y);z=z*z*(3-2*z);
#define C(a,b,c) Hf(i+a,j+b,k+c)
 return mixf(mixf(mixf(C(0,0,0),C(1,0,0),x),mixf(C(0,1,0),C(1,1,0),x),y),mixf(mixf(C(0,0,1),C(1,0,1),x),mixf(C(0,1,1),C(1,1,1),x),y),z);}
static inline float sm(float a,float b,float k){float h=max(k-fabsf(a-b),0.f)/k;return min(a,b)-h*h*k*.25f;}
static inline float rc(V p,V a,V b,float r1,float r2){V pa=p-a,ba=b-a;float h=cl(dot(pa,ba)/(dot(ba,ba)+1e-9f));return len(pa-ba*h)-mixf(r1,r2,h);}
static inline float el(V p,V c,V r){p=p-c;V q(p.x/r.x,p.y/r.y,p.z/r.z),w(p.x/(r.x*r.x),p.y/(r.y*r.y),p.z/(r.z*r.z));float a=len(q);return a*(a-1)/(len(w)+1e-6f);}
static inline float kotak(V p,V c,V b,float r){p=p-c;V q(fabsf(p.x)-b.x+r,fabsf(p.y)-b.y+r,fabsf(p.z)-b.z+r);V m(max(q.x,0.f),max(q.y,0.f),max(q.z,0.f));return len(m)+min(max(q.x,max(q.y,q.z)),0.f)-r;}
enum Jenis{EROH,KAMU,PENJAGA,LAKI,ANAK,IBU,SUAMI};
struct Pose{float t=0;bool gerak=false;int alat=0;/*0 tidak ada 1 cangkul 2 pahat 3 ulur 4 tongkat*/float ayun=0;bool duduk=false,jongkok=false;};
struct Tk{Jenis j;V baju,kain,kepala,kulit;int corak;bool caping;float tg;Pose p;
 V pg,dd,kpl,hL,hR,lL,lR,kL,kR,sL,sR,eL,eR,tL,tR,alA,alB,alC,ld;float lean,b;
 void rangka(){float t=p.t;float s=p.gerak?1:0;bool rok=j==EROH||j==PENJAGA||j==IBU;float amp=(rok?.27f:.50f)*s;b=s*fabsf(cosf(t))*.022f;float tur=p.jongkok?.42f:p.duduk?.58f:0;
  lean=(p.gerak?.07f:.0f);if(p.alat==1||p.alat==2)lean=mixf(-.10f,.62f,p.ayun);if(p.jongkok)lean=.35f;pg=V(0,.90f+b-tur,p.alat?-.05f:0);if(p.alat==1||p.alat==2)pg.y-=.05f*p.ayun;
  auto put=[&](V q){float c=cosf(lean),n=sinf(lean);V d=q-V(0,.90f,0);return V(d.x,d.y*c-d.z*n,d.y*n+d.z*c)+pg;};
  dd=put(V(0,1.30f,0));kpl=put(V(0,1.575f,.018f));sL=put(V(-.138f,1.352f,-.012f));sR=put(V(.138f,1.352f,-.012f));
  auto kk=[&](int sd,V&h,V&l,V&k){float f=t+(sd>0?0:M_PI);h=pg+V(sd*.085f,-.02f,0);float a=amp*sinf(f),bk=s*(rok?.55f:.95f)*max(0.f,sinf(f+2.0f))+.05f;if(p.alat==1||p.alat==2){a=sd>0?-.30f:.38f;bk=sd>0?.12f:.30f;}
   if(p.duduk){l=h+V(sd*.16f,-.02f,.34f);k=l+V(-sd*.24f,-.10f,-.10f);return;}if(p.jongkok){l=h+V(sd*.06f,.10f,.36f);k=V(sd*.10f,.06f,.12f);return;}
   l=h+V(sd*.01f,-cosf(a),sinf(a))*.42f;float c=a-bk;k=l+V(0,-cosf(c),sinf(c))*.40f;};
  kk(-1,hL,lL,kL);kk(1,hR,lR,kR);float ml=min(kL.y,kR.y);if(!p.duduk&&!p.jongkok){float d=ml-.065f;pg.y-=d;for(V*q:{&dd,&kpl,&hL,&hR,&lL,&lR,&kL,&kR,&sL,&sR})q->y-=d;}
  auto ln=[&](int sd,V S,V&E,V&T){float f=t+(sd>0?M_PI:0);float a=.10f+s*.42f*sinf(f),e=.28f+s*.22f;float keluar=.16f;if(p.alat==1||p.alat==2){a=mixf(2.75f,.95f,p.ayun)+lean*.0f;e=mixf(.75f,.18f,p.ayun);keluar=-.10f;}if(p.alat==3&&sd>0){a=1.25f;e=.25f;keluar=.05f;}if(p.alat==4&&sd>0){a=.75f;e=.85f;keluar=.30f;}if(p.duduk){a=.35f;e=.9f;keluar=.10f;}if(p.jongkok){a=.9f;e=.7f;}
   E=S+norm(V(sd*keluar,-cosf(a),sinf(a)))*.275f;T=E+norm(V(-sd*(p.alat==1||p.alat==2?.32f:.04f),-cosf(a+e),sinf(a+e)))*.25f;};ln(-1,sL,eL,tL);ln(1,sR,eR,tR);
  if(p.alat==1||p.alat==2){V m=(tL+tR)*.5f;float a=mixf(2.75f,.95f,p.ayun)+mixf(.95f,.55f,p.ayun);ld=V(0,-cosf(a),sinf(a));float L=p.alat==1?.74f:.50f;alA=m-ld*.30f;alB=m+ld*L;alC=norm(cross(ld,V(1,0,0)))*-1;}
  if(p.alat==4){alA=V(tR.x+.02f,.02f,tR.z+.03f);alB=V(tR.x+.02f,1.98f,tR.z+.03f);}}
 float lipat(V q,float n,float a,float ph){float an=atan2f(q.x,q.z);return a*(sinf(an*n+ph+2.2f*vn(q.x*3,q.y*2.2f,q.z*3+ph))+.5f*sinf(an*(n*1.9f)+ph*2+q.y*5));}
 // jarak dan bahan. 1 kulit 2 rambut/kepala 3 baju 4 kain 5 selendang 6 kayu 7 besi 8 tas 9 celana 10 caping 11 lampu 12 sepatu 13 jenggot
 float d(V p0,int&m){V P=p0*(1/tg);float r=9;auto u=[&](float x,int k){if(x<r){r=x;m=k;}};V up=norm(kpl-dd),fw=norm(V(0,-sinf(lean),cosf(lean)));bool kc=j==ANAK;float hs=kc?1.22f:1.f;
  // kepala, dengan jarak dari badan
  V hc=kpl+up*(kc?.03f:0);V hp=P-hc;V hl(hp.x,dot(hp,up),dot(hp,fw));float hd=el(hl,V(0,0,.0f),V(.093f,.122f,.108f)*hs);u(hd,1);
  if(j==EROH||j==IBU){float k=el(hl,V(0,.022f,-.022f),V(.112f,.130f,.122f));k=max(k,-el(hl,V(0,-.018f,.115f),V(.080f,.108f,.075f)));k=sm(k,el(hl,V(0,-.030f,-.125f),V(.052f,.050f,.045f)),.04f);k+=.0014f*sinf(hl.y*70+hl.z*30+hl.x*18);k=max(k,-hl.y-.112f);u(k,2);}
  else if(j==PENJAGA){float k=max(el(hl,V(0,.095f,-.006f),V(.112f,.095f,.120f)),-(hl.y-.045f));k=max(k,hl.y-.165f);u(k,2);float g=el(hl,V(0,-.095f,.055f),V(.075f,.095f,.060f));g+=.004f*sinf(hl.x*160+hl.y*30);u(g,13);}
  else{float k=el(hl,V(0,.022f,-.020f),V(.107f,.130f,.120f)*hs);k=max(k,-el(hl,V(.012f,-.045f,.125f),V(.088f,.125f,.092f)*hs));if(kc){k=sm(k,rc(hl,V(-.07f,-.03f,-.10f),V(-.10f,-.20f,-.10f),.038f,.018f),.03f);k=sm(k,rc(hl,V(.07f,-.03f,-.10f),V(.10f,-.20f,-.10f),.038f,.018f),.03f);}k+=.005f*sinf(atan2f(hl.x,hl.y+.05f)*15+hl.z*26);u(k,2);}
  if(caping){float R=sqrtf(hl.x*hl.x+hl.z*hl.z*1.02f);float y=hl.y-(.215f-R*.50f-.18f*R*R);float k=max(max(y*.86f,-(y+.020f)*.86f),R-.285f);u(k-.004f,10);}
  // leher tidak ada; kerah
  bool rok=j==EROH||j==PENJAGA||j==IBU||j==SUAMI||kc;V bw=(kL+kR)*.5f;
  // badan
  if(j!=KAMU){float kb=(j==EROH||j==IBU)?.150f:.158f;float t=rc(P*V(1,1,1.0f),pg+V(0,(j==EROH||j==IBU)?-.02f:.02f,0),dd,(j==EROH||j==IBU)?.158f:.150f,kb*.86f);t=sm(t,rc(P,sL+up*-.022f,sR+up*-.022f,.052f,.052f),.13f);
    if(j==EROH||j==IBU)t=sm(t,rc(P,pg+V(0,.00f,0),pg+V(0,-.12f,0),.150f,.176f),.06f);if(j==PENJAGA)t=sm(t,rc(P,pg+V(0,.04f,0),pg+V(0,-.20f,.0f),.155f,.185f),.06f);if(kc)t=sm(t,rc(P,pg+V(0,.05f,0),pg+V(0,-.30f,0),.14f,.21f),.08f);
    float hem=pg.y-((j==PENJAGA)?.27f:kc?.40f:.17f);t=max(t,hem-P.y+.004f*sinf(P.x*40));float pj=(j==LAKI||j==SUAMI)?.0f:1.f;float s1=sm(rc(P,sL,eL,.056f,.050f),pj>0?rc(P,eL,mix(eL,tL,.72f),.050f,.052f):9,.03f),s2=sm(rc(P,sR,eR,.056f,.050f),pj>0?rc(P,eR,mix(eR,tR,.72f),.050f,.052f):9,.03f);t=sm(t,min(s1,s2),.045f);t+=lipat(P-dd,6,.0030f,1.3f)*ss(.0f,-.25f,P.y-dd.y+.08f);u(t,3);}
  u(min(rc(P,eL,tL,.040f,.031f),rc(P,eR,tR,.040f,.031f)),1);u(min(el(P,tL,V(.036f,.042f,.036f)),el(P,tR,V(.036f,.042f,.036f))),1);
  // bawah
  if(rok&&!kc){float w=j==SUAMI?.10f:.0f;float k=sm(rc(P,pg+V(-.03f,-.06f,0),kL+V(0,.03f,0),.160f,.098f+w*.4f),rc(P,pg+V(.03f,-.06f,0),kR+V(0,.03f,0),.160f,.098f+w*.4f),.26f);if(!p.duduk)k=sm(k,rc(P,pg+V(0,-.06f,0),bw+V(0,.05f,0),.16f,.125f),.14f);if(p.duduk){k=sm(k,rc(P,lL,lR,.115f,.115f),.16f);}else k=max(k,min(kL.y,kR.y)+.055f-P.y);k+=lipat(P-pg,7,.0065f,.6f+p.t*.3f)*ss(0,-.5f,P.y-pg.y);u(k,4);}
  else if(j==LAKI){float k=min(sm(rc(P,hL,lL,.098f,.076f),rc(P,lL,mix(lL,kL,.45f),.076f,.074f),.03f),sm(rc(P,hR,lR,.098f,.076f),rc(P,lR,mix(lR,kR,.45f),.076f,.074f),.03f));k+=.0018f*sinf(P.y*55+P.z*20);u(k,9);}
  else if(j==KAMU){float k=min(sm(rc(P,hL,lL,.092f,.070f),rc(P,lL,kL,.068f,.050f),.03f),sm(rc(P,hR,lR,.092f,.070f),rc(P,lR,kR,.068f,.050f),.03f));k+=.0018f*sinf(P.y*50+P.z*20);u(k,9);}
  if(j!=KAMU)u(min(rc(P,lL,kL,.052f,.034f),rc(P,lR,kR,.052f,.034f)),1);
  {int mk=j==KAMU?12:1;float q=j==KAMU?.055f:.040f;u(min(el(P,kL+V(0,-.022f,.050f),V(q,.044f,.112f)),el(P,kR+V(0,-.022f,.050f),V(q,.044f,.112f))),mk);if(j==KAMU)u(min(rc(P,kL,kL+V(0,.10f,0),.052f,.056f),rc(P,kR,kR+V(0,.10f,0),.052f,.056f)),12);}
  // khas
  if(j==EROH||j==IBU){V A=sL+up*.02f,Bz=pg+V(.15f,-.02f,0);V dr=norm(Bz-A);V nr=norm(cross(dr,V(0,0,1)));float bd=rc(P,pg+V(0,-.02f,0),dd,.158f,.129f);bd=sm(bd,rc(P,sL+up*-.022f,sR+up*-.022f,.052f,.052f),.13f);bd=sm(bd,rc(P,pg,pg+V(0,-.12f,0),.150f,.176f),.06f);float k=max(bd-.013f,fabsf(dot(P-A,nr))-.036f);k=max(k,pg.y-.10f-P.y);u(k,5);}
  if(j==PENJAGA){u(rc(P,alA,alB,.017f,.015f),6);V L=alB+V(0,-.18f,.10f);u(rc(P,alB+V(0,-.04f,0),alB+V(0,-.02f,.12f),.010f,.010f),6);u(max(el(P,L,V(.066f,.090f,.066f)),fabsf(P.y-L.y)-.074f),11);u(kotak(P,L+V(0,.082f,0),V(.062f,.013f,.062f),.006f),7);u(kotak(P,L+V(0,-.082f,0),V(.062f,.013f,.062f),.006f),7);}
  if(j==KAMU){float an=atan2f(P.x,P.z);float y=(dd.y+.10f-P.y)/.74f;float yy=cl(y);float g=p.gerak?1.f:.0f;V c=mix(dd+up*.08f,V(0,pg.y-.32f,-.05f*g-.02f+.03f*sinf(p.t)*g),yy);float R=mixf(.075f,.335f,powf(yy,.62f));R*=1+.10f*yy*sinf(an*2+p.t*.5f)*g;float q=sqrtf((P.x-c.x)*(P.x-c.x)+(P.z-c.z)*(P.z-c.z)*1.10f)-R;q+=(sinf(an*7+1.2f*sinf(P.y*4+p.t)+.7f)*.022f+sinf(an*13+2)*.007f)*ss(.10f,.95f,yy);q=max(q*.72f,(dd.y+.10f-.74f+.030f*sinf(an*3+p.t))-P.y);q=max(q,P.y-dd.y-.105f);u(q,3);
    V n=dd+up*.115f;float s=rc(P,n+V(-.045f,0,.03f),n+V(.045f,.0f,.03f),.064f,.064f);s=sm(s,rc(P,n+V(-.045f,.0f,-.045f),n+V(.045f,0,-.045f),.064f,.064f),.05f);s+=.006f*sinf(P.y*75+an*3);V a=n+V(.06f,-.01f,-.07f);float tl=9;for(int i=0;i<7;i++){float h=(i+1)/7.f;float am=g>0?1.f:.35f;V e=n+V(.06f+h*(.10f+.16f*am),-.02f-h*h*(g>0?.10f:.46f)+.05f*h*sinf(p.t*1.f-h*4.2f)*am+.02f*sinf(h*9),-.07f-h*(g>0?.52f:.10f));tl=sm(tl,rc((P)*V(1,1,1),a,e,.036f+.012f*h,.036f+.012f*h),.02f);a=e;}s=sm(s,tl,.03f);u(s,5);
    V bp=dd+V(0,-.18f,-.235f)-fw*.02f;V pp=P-bp;u(kotak(pp,V(),V(.135f,.175f,.085f),.055f)+.002f*sinf(pp.x*60),8);u(kotak(pp,V(0,-.055f,-.080f),V(.095f,.075f,.035f),.03f),8);u(rc(pp,V(-.145f,.205f,-.01f),V(.145f,.205f,-.01f),.052f,.052f)+.003f*sinf(pp.x*40),14);u(min(kotak(pp,V(-.07f,.10f,-.09f),V(.011f,.11f,.012f),.005f),kotak(pp,V(.07f,.10f,-.09f),V(.011f,.11f,.012f),.005f)),12);}
  if(p.alat==1||p.alat==2){u(rc(P,alA,alB,.016f,.019f),6);if(p.alat==1){V q=P-alB;float a=dot(q,ld),h=dot(q,alC),x=q.x;V l(x,a,h);float k=kotak(l,V(0,.0f+.06f*0,.115f),V(.082f,.016f,.125f),.008f);k=min(k,rc(l,V(0,-.03f,0),V(0,.03f,0),.036f,.036f));u(k,7);}else{V q=P-alB;V l(q.x,dot(q,ld),dot(q,alC));u(rc(l,V(0,0,-.13f),V(0,-.035f,.24f),.028f,.008f),7);}}
  return r*tg*.8f;}
 V warna(int m,V p0){V P=p0*(1/tg);switch(m){case 1:return kulit;case 2:return kepala*(.9f+.2f*vn(P.x*20,P.y*20,P.z*20));case 3:{V c=baju*(.93f+.14f*vn(P.x*9,P.y*9,P.z*9));if(j==EROH||j==IBU){float an=atan2f(P.x,P.z)*7;float u=an-floorf(an+.5f),v=P.y*13+floorf(an+.5f)*.5f;v=v-floorf(v)-.5f;if(u*u*1.6f+v*v<.028f)c=mix(c,V(1,.95f,.82f),.55f);}if(j==KAMU){float y=P.y-(pg.y-.32f);if(y<.085f&&y>.055f)c=V(.92f,.84f,.62f);}return c;}
  case 4:{float an=atan2f(P.x-pg.x,P.z-pg.z);if(corak==1){float u=an*3.2f+P.y*0,v=P.y*11;float a=(u+v)*.9f,b=(u-v)*.9f;a-=floorf(a)+.5f;b-=floorf(b)+.5f;float q=sqrtf(a*a+b*b);V c=kain;if(q<.17f)c=mix(kain,V(.93f,.78f,.52f),.85f);else if(q>.30f&&q<.36f)c=mix(kain,V(.85f,.62f,.38f),.7f);if(fabsf(a)>.47f||fabsf(b)>.47f)c=kain*.62f;return c;}float u=an*4.5f,v=P.y*11;u-=floorf(u);v-=floorf(v);V c=kain;if(u<.18f)c=mix(c,V(.93f,.88f,.78f),.45f);if(v<.18f)c=mix(c,V(.93f,.88f,.78f),.45f);if(fabsf(u-.55f)<.05f||fabsf(v-.55f)<.05f)c=c*.6f;return c;}
  case 5:return j==KAMU?V(.98f,.90f,.70f):V(.86f,.60f,.26f);case 6:return V(.60f,.42f,.25f);case 7:return V(.50f,.55f,.62f);case 8:return V(.68f,.44f,.25f);case 9:return j==KAMU?V(.24f,.27f,.36f):kain;case 10:{V q=P-kpl;float R=sqrtf(q.x*q.x+q.z*q.z),an=atan2f(q.x,q.z);float w=sinf(R*150)*.5f+sinf(an*46)*.5f;return V(.90f,.76f,.48f)*(.88f+.13f*w);}case 11:return V(1.9f,1.45f,.75f);case 12:return V(.38f,.24f,.16f);case 13:return V(.95f,.95f,.93f);case 14:return V(.90f,.86f,.76f);}return V(1,0,1);}
};
int utama(int c,char**v){// daftar sel: nama keluaran
 const int CW=300,CH=330,S=2;FILE*f=fopen(v[1],"r");vector<Tk>T;vector<float>A;char ln[256];while(fgets(ln,256,f)){int j,al,cor,cap,gr,dk;float a,t,ay,b1,b2,b3,k1,k2,k3,h1,h2,h3,q1,q2,q3,tg;if(sscanf(ln,"%d %f %d %f %d %f %d %f %f %f %f %f %f %f %f %f %f %f %f %d %d %f",&j,&a,&gr,&t,&al,&ay,&dk,&b1,&b2,&b3,&k1,&k2,&k3,&h1,&h2,&h3,&q1,&q2,&q3,&cor,&cap,&tg)!=22)continue;Tk x;x.j=(Jenis)j;x.baju=V(b1,b2,b3);x.kain=V(k1,k2,k3);x.kepala=V(h1,h2,h3);x.kulit=V(q1,q2,q3);x.corak=cor;x.caping=cap;x.tg=tg;x.p.t=t;x.p.gerak=gr;x.p.alat=al;x.p.ayun=ay;x.p.duduk=dk==1;x.p.jongkok=dk==2;x.rangka();T.push_back(x);A.push_back(a);}fclose(f);
 int K=atoi(v[3]),B=(T.size()+K-1)/K,W=K*CW*S,Hh=B*CH*S;vector<float>o((size_t)W*Hh*8);
 #pragma omp parallel for schedule(dynamic,1)
 for(int n=0;n<(int)T.size();n++){Tk&k=T[n];float a=A[n];V F(sinf(a)*.995f,.10f,cosf(a)*.995f);V D=norm(F)*-1,Rr=norm(cross(V(0,1,0),F)),U=cross(norm(F),Rr);V sun=norm(Rr*-.62f+U*.62f+norm(F)*.52f),rim=norm(Rr*.7f+U*.35f+norm(F)*-.6f);float px=2.36f/(CH*S);
  for(int y=0;y<CH*S;y++)for(int x=0;x<CW*S;x++){V O=Rr*((x+.5f-CW*S*.5f)*px)+U*((CH*S-y-.5f)*px-.045f)+norm(F)*3;float t=1.2f;int m=0;bool h=false;for(int i=0;i<110&&t<5;i++){V p=O+D*t;float d=k.d(p,m);if(d<.0012f){h=true;break;}t+=d;}
   if(!h)continue;V p=O+D*t;int q;float e=.0022f;V N=norm(V(k.d(p+V(e),q)-k.d(p-V(e),q),k.d(p+V(0,e),q)-k.d(p-V(0,e),q),k.d(p+V(0,0,e),q)-k.d(p-V(0,0,e),q)));float nl=max(0.f,dot(N,sun)),sh=1;if(nl>0)for(float s=.02f;s<.9f;){float d=k.d(p+N*.006f+sun*s,q);if(d<.0008f){sh=0;break;}sh=min(sh,9*d/s);s+=cl(d,.012f,.08f);}float ao=0;for(int i=1;i<=4;i++){float hh=.022f*i*i*.6f+.01f;ao+=(hh-k.d(p+N*hh,q)*1.25f)/(1<<i)*2.6f;}ao=cl(1-ao*3.2f,.25f,1);
   V al=k.warna(m,p);{V P=p*(1/k.tg);if(m==3||m==4||m==9||m==5||m==2){float pj=m==4||k.j==KAMU&&m==3?1.f:0.f;float an=atan2f(P.x-k.pg.x,P.z-k.pg.z);float q=pj>0?vn(an*5.2f+m,P.y*1.3f,3.f+k.p.t*.25f):vn(P.x*15+P.y*7,P.y*11-P.x*5,P.z*13+m);float q2=pj>0?vn(an*12+9,P.y*2.1f,k.p.t*.25f):vn(P.x*28-P.y*12,P.y*20,P.z*28);float g1=ss(.56f,.44f,fabsf(q-.5f)*3.4f+.18f)*.30f*(pj>0?ss(.02f,.5f,k.pg.y+.18f-P.y):1.f),g2=ss(.60f,.72f,q2)*.13f;al=mix(al,al*V(.50f,.52f,.70f),g1);al=mix(al,V(1,.98f,.92f),g2*.7f);}}float up=.5f+.5f*N.y;V L=V(1.10f,1.03f,.90f)*(ss(.0f,.50f,nl)*.50f*sh)+mix(V(.52f,.52f,.58f),V(.62f,.70f,.84f),up)*(.30f+ao*.62f);L=L+V(.55f,.72f,.95f)*(powf(max(0.f,1-dot(N,norm(F))),2.6f)*max(0.f,dot(N,rim)+.2f)*.30f);V C2=m==11?al:al*L;if(m==11)C2=al*(.8f+.4f*max(0.f,dot(N,norm(F))));
   int gx=(n%K)*CW*S+x,gy=(n/K)*CH*S+y;float*r=&o[((size_t)gy*W+gx)*8];r[0]=C2.x;r[1]=C2.y;r[2]=C2.z;r[3]=1;r[4]=dot(N,Rr);r[5]=dot(N,U);r[6]=t;r[7]=m;}}
 FILE*g=fopen(v[2],"wb");int ch=8;fwrite(&W,4,1,g);fwrite(&Hh,4,1,g);fwrite(&ch,4,1,g);fwrite(o.data(),4,o.size(),g);fclose(g);}
