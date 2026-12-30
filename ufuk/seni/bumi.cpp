#include "lukis.cpp"
V LM(.93f,.85f,.715f),LA(.25f,.345f,.50f),KA(.80f,.885f,.945f),KB(.60f,.76f,.90f),WJ[3]={V(.44f,.61f,.80f),V(.57f,.72f,.87f),V(.70f,.82f,.92f)},WK(.86f,.925f,.96f),AD(.09f,.30f,.46f),AT(.22f,.52f,.60f);
// ---------- bumi ----------
const int TN=3000;const float TX0=-20,TZ0=2.2f,TS=.0145f; // 43,5 km
vector<float> T0;
static float ridge(float x,float z,int o){float s=0,a=.5,p=1;for(int i=0;i<o;i++){float n=1-fabsf(vn(x,3.3f,z)*2-1);n*=n;s+=a*n*p;p=cl(n*1.6f);x=x*2.07f+5;z=z*2.07f+11;a*=.5f;}return s;}
struct Pk{float x,z,h,kiri,kanan,dep,r;};
static float tinggi(float x,float z){float wx=x+(fbm(x*.9f,0,z*.9f,4)-.47f)*1.1f,wz=z+(fbm(x*.9f+40,0,z*.9f,4)-.47f)*1.1f;
 float ln=fbm(x*.16f+3,1,z*.16f+8,3);float h=-.16f+ .9f*(ln-.36f);
 // teluk danau di kiri tengah, lereng naik ke kanan
 h+=ss(1.5f,9,x)*.55f; h+=ss(10,24,z)*.35f*ss(-14,2,x); h-=.75f*expf(-powf((x+6.5f)/6.2f,2)-powf((z-11)/6.5f,2));
 h-=.55f*expf(-powf((x-.2f)/3.4f,2)-powf((z-5.5f)/3.0f,2));
 static const Pk P[]={{5.6f,12.4f,2.55f,2.5f,.62f,.95f,1},{7.0f,13.2f,3.35f,2.7f,.80f,.90f,1},{8.4f,13.9f,3.0f,2.2f,.70f,.95f,1},{4.2f,14.4f,2.15f,2.1f,.75f,.95f,1},{3.1f,9.3f,1.12f,2.4f,.30f,.62f,.6f},{10.4f,15.6f,2.6f,1.9f,.66f,.9f,1},{12.6f,17.4f,2.9f,1.8f,.7f,.95f,1},{15.4f,20,2.7f,1.5f,.7f,.9f,1},{1.6f,18.0f,1.75f,1.7f,.62f,.85f,1},{-1.6f,24,1.9f,1.3f,.60f,.75f,1},{-3.4f,25,1.55f,1.3f,.6f,.75f,1},{-7.6f,29,2.0f,1.2f,.55f,.7f,1},{-10.4f,31,1.6f,1.1f,.55f,.7f,1},{-15.5f,36,2.1f,1.0f,.5f,.7f,1},{18,27,3.0f,1.3f,.7f,.8f,1},{6.3f,6.9f,.80f,1.9f,.16f,.45f,.5f}};
 float m=-9;for(auto&p:P){float dx=wx-p.x,dz=wz-p.z;float al=sinf(dz*3.1f+p.x)*.10f+sinf(dx*7.f)*.0f;float v=p.h-(dx<0?-dx*p.kiri:dx*p.kanan)-fabsf(dz+dx*.25f)*p.dep;
   float tajam=ridge(x*.95f+p.x,z*.95f,6);v+=(tajam-.40f)*.98f*p.r*ss(.15f,1.5f,v+al);
   // menara tegak
   if(p.r>.9f){float c=worley(x*1.05f+p.x*3,0,z*1.05f);v+=.34f*ss(.62f,.10f,c)*ss(p.h*.35f,p.h*.8f,v);}
   m=max(m,v);}
 float k=.22f;float hh=cl(.5f+.5f*(m-h)/k);h=mixf(h,m,hh)+k*hh*(1-hh);
 h+=(fbm(x*2.4f,2,z*2.4f,4)-.47f)*.13f;return h;}
static inline float T(float x,float z){float a=(x-TX0)/TS,b=(z-TZ0)/TS;if(a<0||b<0||a>=TN-1||b>=TN-1)return -.3f;int i=a,j=b;a-=i;b-=j;const float*q=&T0[(size_t)j*TN+i];return mixf(mixf(q[0],q[1],a),mixf(q[TN],q[TN+1],a),b);}
void erosi(int tetes){mt19937 rg(5);uniform_real_distribution<float>U(0,1);int N=TN;
 for(int n=0;n<tetes;n++){float x=U(rg)*(N-3)+1,y=U(rg)*(N-3)+1,dx=0,dy=0,v=1,w=1,s=0;for(int l=0;l<70;l++){int i=x,j=y;float u=x-i,q=y-j;float*p=&T0[(size_t)j*N+i];float a=p[0],b=p[1],c=p[N],d=p[N+1];float gx=(b-a)*(1-q)+(d-c)*q,gy=(c-a)*(1-u)+(d-b)*u,h=a*(1-u)*(1-q)+b*u*(1-q)+c*(1-u)*q+d*u*q;if(h<-.02f)break;dx=dx*.08f-gx*.92f;dy=dy*.08f-gy*.92f;float ln=sqrtf(dx*dx+dy*dy);if(ln<1e-9f)break;dx/=ln;dy/=ln;x+=dx;y+=dy;if(x<1||y<1||x>=N-2||y>=N-2)break;int i2=x,j2=y;float u2=x-i2,q2=y-j2;float*p2=&T0[(size_t)j2*N+i2];float h2=p2[0]*(1-u2)*(1-q2)+p2[1]*u2*(1-q2)+p2[N]*(1-u2)*q2+p2[N+1]*u2*q2;float dh=h2-h;float kap=max(-dh,.0002f)*v*w*7.f;
   if(s>kap||dh>0){float k=dh>0?min(dh,s):(s-kap)*.3f;s-=k;p[0]+=k*(1-u)*(1-q);p[1]+=k*u*(1-q);p[N]+=k*(1-u)*q;p[N+1]+=k*u*q;}
   else{float k=min((kap-s)*.28f,-dh)*.8f;s+=k;p[0]-=k*(1-u)*(1-q);p[1]-=k*u*(1-q);p[N]-=k*(1-u)*q;p[N+1]-=k*u*q;}
   v=sqrtf(max(0.f,v*v-dh*18));w*=.985f;}}}
void buatBumi(){T0.resize((size_t)TN*TN);
 #pragma omp parallel for schedule(dynamic,8)
 for(int j=0;j<TN;j++)for(int i=0;i<TN;i++)T0[(size_t)j*TN+i]=tinggi(TX0+i*TS,TZ0+j*TS);erosi(1500000);}
static V nrm(float x,float z,float e){return norm(V(T(x-e,z)-T(x+e,z),2*e,T(x,z-e)-T(x,z+e)));}
static bool kena(V o,V d,float&t,float tm){for(t=max(.02f,(TZ0-o.z)/max(d.z,.05f));t<tm;){V p=o+d*t;if(p.y>4.6f&&d.y>0)return false;float h=p.y-T(p.x,p.z);if(h<.00025f*t){return true;}t+=max(h*.17f,.00035f*t+.0004f);}return false;}
static float bayang(V p){float r=1,t=.03f;for(int i=0;i<90&&t<9;i++){V q=p+SUN*t;float h=q.y-T(q.x,q.z);if(h<.0005f)return 0;r=min(r,14*h/t);if(q.y>4.8f)break;t+=cl(h*.5f,.012f,.4f);}return r;}
struct K{V c;float a,d;V n;float bahan;float alb;};// bahan 0 kosong 1 batu 2 rumput 3 air 4 kerikil
static V warnaBumi(V p,float t,V&n,float&bahan){float e=max(.012f,t*.0011f);n=nrm(p.x,p.z,e);V nb=nrm(p.x,p.z,.07f);float f=fbm(p.x*3,p.y*3,p.z*3,4),f2=fbm(p.x*11,p.y*11,p.z*11,3);
 float batu=ss(.76f,.60f,nb.y+(f-.47f)*.42f);float tinggiB=ss(1.7f,2.5f,p.y+(f-.47f)*1.2f);batu=max(batu,tinggiB);
 float ker=ss(.93f,.80f,nb.y)*ss(.5f,1.1f,p.y+(f-.47f))*.0f+ss(.50f,.62f,f)*ss(.86f,.74f,nb.y)*ss(.35f,.7f,p.y);
 float lap=.5f+.5f*sinf(p.y*46+f*9+p.x*4);V bt=mix(V(.70f,.70f,.71f),V(.86f,.835f,.79f),cl(.25f+f*.9f+.18f*lap-.05f));bt=mix(bt,V(.55f,.56f,.60f),ss(.62f,.75f,f2)*.55f);
 V rm=mix(V(.36f,.47f,.17f),V(.60f,.64f,.27f),cl(f*1.5f-.25f));rm=mix(rm,V(.22f,.35f,.19f),ss(.52f,.62f,fbm(p.x*1.7f+9,0,p.z*1.7f,4))*.75f);
 V c=mix(rm,V(.80f,.775f,.72f),ker*.8f);c=mix(c,bt,batu);float pas=ss(.035f,.0f,p.y);c=mix(c,V(.80f,.77f,.66f),pas*.8f);bahan=batu>.5f?1:ker>.5f?4:2;return c;}
static V sinari(V p,V d,float t,V&n,float&bahan){V al=warnaBumi(p,t,n,bahan);float nl=max(0.f,dot(n,SUN));float sh=nl>0?bayang(p+n*.01f):0;float ao=cl(.35f+.65f*n.y+.2f)*(.72f+.28f*ss(0,.25f,T(p.x,p.z)-.25f*(T(p.x+.12f,p.z)+T(p.x-.12f,p.z)+T(p.x,p.z+.12f)+T(p.x,p.z-.12f))+.12f));
 V e=LM*(nl*sh)+LA*(ao*(.62f+.38f*n.y))+V(.20f,.20f,.15f)*max(0.f,.4f-.4f*n.y)+V(.12f,.11f,.09f);return al*e;}
static V kabut(V c,float t,V d){float a=1-expf(-powf(max(0.f,t-3)*.034f,1.15f));V k=mix(KA,KB,cl(.6f-t*.02f));return mix(c,k,a);}
static float jajar(float a,int k){float x=a*(3.2f+k*1.4f)+k*13;float r=ridge(x,k*5.f,5);float b=.45f+.55f*fbm(a*2.1f+k*7,k,3,3);return (.006f+(.052f-.011f*k)*powf(r,1.35f)*b)*(1.15f-.35f*k*.5f);}
static bool jauh(V d,V&c){float a=atan2f(d.x,d.z);float e=d.y/sqrtf(d.x*d.x+d.z*d.z);bool ok=false;for(int k=2;k>=0;k--){float h=jajar(a,k)*1.25f;if(e<h&&e>-.02f){V n0=WJ[k];float g=jajar(a+.004f,k)*1.25f-h;float br=cl(.5f+g*60)*.10f;V x=n0+V(1,.97f,.9f)*br;c=mix(WK,x,ss(-.002f,h*.9f,e)*.85f+.1f);ok=true;}}return ok;}
static V dunia(V o,V d,float jit,float&t,V&n,float&bahan){if(d.y<.45f&&kena(o,d,t,46)){V p=o+d*t;if(p.y>-.0f){V c=sinari(p,d,t,n,bahan);return kabut(c,t,d);}}
 V jc;if(d.y<.09f&&jauh(d,jc)){t=70;bahan=5;n=V(0,0,-1);return jc;}bahan=0;t=999;n=V();V k;float A,j=0;awan(o,d,jit,k,A,j);return langit(d)*(1-A)+k;}
int main(int c,char**v){int W=atoi(v[1]);int SPP=c>2?atoi(v[2]):1;const char*out=c>3?v[3]:"/tmp/pelat.raw";float a0=c>4?atof(v[4]):-50,a1=c>5?atof(v[5]):50,v0=c>6?atof(v[6]):-.32f,v1=c>7?atof(v[7]):1.12f;int Hh=W*(v1-v0)/((a1-a0)*M_PI/180);
 SUN=norm(V(-.80,.50,-.30));if(getenv("FAJAR")){MODE=1;SUN=norm(V(-.86f,.085f,.62f));CL=V(1.35f,.74f,.42f)*1.25f;AB=V(.44f,.42f,.58f);AA=V(.36f,.46f,.72f);BB=V(.95f,.6f,.42f);HZ=V(.98f,.76f,.60f);LM=V(1.15f,.66f,.38f);LA=V(.30f,.32f,.50f);KA=V(.97f,.76f,.62f);KB=V(.70f,.66f,.78f);WJ[0]=V(.42f,.44f,.64f);WJ[1]=V(.62f,.56f,.70f);WJ[2]=V(.84f,.66f,.68f);WK=V(1.0f,.80f,.62f);AD=V(.12f,.20f,.38f);AT=V(.24f,.36f,.50f);}buatBumi();fprintf(stderr,"bumi\n");buatAwan();buatCahaya();fprintf(stderr,"gambar %dx%d\n",W,Hh);vector<float>o((size_t)W*Hh*9);V O(0,.62f,0);
 #pragma omp parallel for schedule(dynamic,2)
 for(int y=0;y<Hh;y++)for(int x=0;x<W;x++){V C,N;float jr=0,bh=0,al=0;for(int s=0;s<SPP;s++){float jx=SPP>1?Hf(x,y,s*7+1):.5f,jy=SPP>1?Hf(x,y,s*7+2):.5f;float a=(a0+(a1-a0)*(x+jx)/W)*M_PI/180,t=v1-(v1-v0)*(y+jy)/Hh;V d=norm(V(sinf(a),t,cosf(a)));float ji=Hf(x,y,s*7+3);
   float tt,ba;V n;V w=dunia(O,d,ji,tt,n,ba);
   if(d.y<-.002f){float ta=-O.y/d.y;V p=O+d*ta;bool air=ta<tt;if(air){float g=1/(1+ta*.13f);float r1=fbm(p.x*2.2f,0,p.z*9.f,3)-.44f,r2=fbm(p.x*.5f+30,0,p.z*1.6f,3)-.44f;V nn=norm(V((r1*.010f+r2*.006f),1,(r1*.050f+r2*.022f)*g+ (Hf(x,y,s*7+4)-.5f)*.010f));V rd=d-nn*(2*dot(d,nn));if(rd.y<.002f)rd.y=.002f;rd=norm(rd);float t2,b2;V n2;V rf=dunia(p+V(0,.002f,0),rd,ji,t2,n2,b2);float fr=.10f+.90f*powf(1-cl(-d.y),4.2f);V dalam=mix(AD,AT,ss(-.02f,-.22f,-T(p.x,p.z))*0+ss(-.14f,-.01f,T(p.x,p.z)));w=mix(dalam,rf*V(.93f,.97f,1.0f),fr);w=kabut(w,ta*.7f,d);ba=3;tt=ta;n=V(0,1,0);}}
   C=C+w;N=N+n;jr+=min(tt,200.f);bh=max(bh,ba);al+=ba>0;}
  float q=1.f/SPP;float*r=&o[((size_t)y*W+x)*9];r[0]=C.x*q;r[1]=C.y*q;r[2]=C.z*q;r[3]=al*q;r[4]=jr*q;r[5]=bh;r[6]=N.x*q;r[7]=N.y*q;r[8]=N.z*q;}
 FILE*f=fopen(out,"wb");int ch=9;fwrite(&W,4,1,f);fwrite(&Hh,4,1,f);fwrite(&ch,4,1,f);fwrite(o.data(),4,o.size(),f);fclose(f);}
