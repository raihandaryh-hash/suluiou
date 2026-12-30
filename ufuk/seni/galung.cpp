#include "lukis_g.cpp"
V LM(.93f,.85f,.715f),LA(.25f,.345f,.50f),KA(.80f,.885f,.945f),KB(.60f,.76f,.90f),WJ[3]={V(.44f,.61f,.80f),V(.57f,.72f,.87f),V(.70f,.82f,.92f)},WK(.86f,.925f,.96f),AD(.09f,.30f,.46f),AT(.22f,.52f,.60f);
// ---------- bumi ----------
const int TN=3000;const float TX0=-20,TZ0=.9f,TS=.0145f; // 43,5 km
vector<float> T0;
static float ridge(float x,float z,int o){float s=0,a=.5,p=1;for(int i=0;i<o;i++){float n=1-fabsf(vn(x,3.3f,z)*2-1);n*=n;s+=a*n*p;p=cl(n*1.6f);x=x*2.07f+5;z=z*2.07f+11;a*=.5f;}return s;}
static float gunung(float x,float z,float cx,float cz,float H,float R,float kw,bool buka){float dx=x-cx,dz=z-cz;float r=sqrtf(dx*dx+dz*dz),an=atan2f(dx,-dz);// an=0 menghadap kamera
 float al=ridge(an*3.1f+cx+20,r*.22f,4);float g=ridge(an*7.3f+cx,r*.35f+3,4);float v=H*expf(-powf(r/R,1.0f))*(1+.0f);v+=(al-.42f)*.62f*ss(.2f,1.6f,r)*expf(-r/4.2f)*H*.30f+(g-.4f)*.20f*ss(.3f,1.2f,r)*expf(-r/3.6f)*H*.36f;
 if(kw>0){float b=buka?ss(.95f,.42f,fabsf(an+.18f)):0;float dl=H*.40f+r*.02f;float tp=kw*(1+.22f*(fbm(an*2+5,cx,1,3)-.47f)*2);float m=ss(tp*1.18f,tp*.72f,r);v=mixf(v,min(v,dl+.10f*fbm(x*3,0,z*3,3)),m);v=mixf(v,min(v,H*.40f*expf(-max(0.f,r-kw*.6f)/2.6f)+(g-.4f)*.10f),b*ss(6.5f,3.5f,r));v+=.16f*(ridge(an*2.4f+9,1,4)-.4f)*ss(tp*.6f,tp,r)*ss(tp*1.9f,tp,r)*(1-b);}
 return v;}
static float tinggi(float x,float z){float wx=x+(fbm(x*.7f,0,z*.7f,4)-.47f)*.7f,wz=z+(fbm(x*.7f+40,0,z*.7f,4)-.47f)*.7f;
 float h=.02f+.10f*ss(8,17,z)+.05f*(fbm(x*.3f,1,z*.3f,3)-.4f);
 h=max(h,gunung(wx,wz,4.4f,15.6f,4.3f,3.3f,1.45f,true));h=max(h,gunung(wx,wz,-10.5f,27,3.0f,3.6f,0,false));h=max(h,gunung(wx,wz,-15.5f,30,2.6f,3.4f,.5f,false));h=max(h,gunung(wx,wz,16.5f,27,2.7f,3.8f,.6f,false));
 // sepuluh ribu bukit: gundukan longsoran di dataran
 for(int o=0;o<3;o++){float s=o==0?.95f:o==1?1.7f:2.9f;float px=wx*s+o*7,pz=wz*s+o*3;int i=floorf(px),j=floorf(pz);float bd=0;for(int a=-1;a<2;a++)for(int b=-1;b<2;b++){unsigned q=H(i+a,j+b,77+o);if((q&255)>(o==0?120:150))continue;float cx=i+a+((q>>8)&255)/255.f,cz=j+b+((q>>16)&255)/255.f;float rr=.26f+.20f*((q>>24)&255)/255.f;float d=sqrtf((px-cx)*(px-cx)+(pz-cz)*(pz-cz))/rr;bd=max(bd,(1-ss(0,1,d))*rr/s);}h+=bd*(o==0?.62f:.62f)*ss(15,9,z)*(.45f+.55f*ss(3,5,z));}
 float ht=ss(.16f,.30f,h);h+=(fbm(x*5,2,z*5,4)-.47f)*(.035f+.05f*ht)+(worley(x*17,1,z*17)-.45f)*-.020f*ht;return h;}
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
static V warnaBumi(V p,float t,V&n,float&bahan){float e=max(.012f,t*.0011f);n=nrm(p.x,p.z,e);V nb=nrm(p.x,p.z,.05f);float f=fbm(p.x*3,p.y*3,p.z*3,4),f2=fbm(p.x*13,p.y*13,p.z*13,3);
 // petak sawah
 float ca=cosf(.4f),sa=sinf(.4f);float u=(p.x*ca+p.z*sa)*7+fbm(p.x*1.3f,0,p.z*1.3f,2)*5,v=(-p.x*sa+p.z*ca)*4.6f+fbm(p.x*1.1f+8,0,p.z*1.1f,2)*5;int iu=floorf(u),iv=floorf(v);unsigned q=H(iu,iv,5);float tepi=min(min(u-iu,1-(u-iu))/7,min(v-iv,1-(v-iv))/4.6f);
 static const V W[6]={V(.44f,.58f,.20f),V(.60f,.68f,.26f),V(.74f,.70f,.34f),V(.33f,.50f,.20f),V(.52f,.62f,.24f),V(.62f,.72f,.76f)};V sw=W[(q>>5)%6]*(.92f+.16f*((q>>12)&255)/255.f);sw=mix(sw,V(.22f,.34f,.16f),ss(.010f,.003f,tepi)*.7f);
 V ht=mix(V(.13f,.25f,.13f),V(.34f,.46f,.19f),cl(f*1.7f-.35f+(f2-.47f)*1.1f));float hh=p.y;float lereng=ss(.97f,.86f,nb.y);float hutan=cl(max(lereng,ss(.20f,.42f,hh))+ss(.56f,.63f,f)*.9f);
 V c=mix(sw,ht,hutan);float ab=ss(1.15f,1.9f,hh+(f-.47f)*1.1f);V batu=mix(V(.42f,.38f,.35f),V(.68f,.62f,.55f),cl(f2*1.5f-.3f));float curam=ss(.80f,.58f,nb.y);c=mix(c,V(.40f,.44f,.26f),ab*.55f);c=mix(c,batu,cl(curam*ss(.7f,1.3f,hh)+ab*ss(.52f,.66f,f)*.6f));bahan=curam*ss(.7f,1.3f,hh)>.5f?1:2;return c;}
static V sinari(V p,V d,float t,V&n,float&bahan){V al=warnaBumi(p,t,n,bahan);float nl=max(0.f,dot(n,SUN));float sh=nl>0?bayang(p+n*.01f):0;float ao=cl(.35f+.65f*n.y+.2f)*(.72f+.28f*ss(0,.25f,T(p.x,p.z)-.25f*(T(p.x+.12f,p.z)+T(p.x-.12f,p.z)+T(p.x,p.z+.12f)+T(p.x,p.z-.12f))+.12f));
 V e=LM*(nl*sh)+LA*(ao*(.62f+.38f*n.y))+V(.20f,.20f,.15f)*max(0.f,.4f-.4f*n.y)+V(.12f,.11f,.09f);return al*e;}
static V kabut(V c,float t,V d){float a=1-expf(-powf(max(0.f,t-3)*.036f,1.15f));V k=mix(KA,KB,cl(.6f-t*.02f));return mix(c,k,a);}
static float jajar(float a,int k){float x=a*(3.2f+k*1.4f)+k*13;float r=ridge(x,k*5.f,5);float b=.45f+.55f*fbm(a*2.1f+k*7,k,3,3);return (.006f+(.052f-.011f*k)*powf(r,1.35f)*b)*(1.15f-.35f*k*.5f);}
static bool jauh(V d,V&c){float a=atan2f(d.x,d.z);float e=d.y/sqrtf(d.x*d.x+d.z*d.z);bool ok=false;for(int k=2;k>=0;k--){float h=jajar(a,k)*1.25f;if(e<h&&e>-.02f){V n0=WJ[k];float g=jajar(a+.004f,k)*1.25f-h;float br=cl(.5f+g*60)*.10f;V x=n0+V(1,.97f,.9f)*br;c=mix(WK,x,ss(-.002f,h*.9f,e)*.85f+.1f);ok=true;}}return ok;}
static V dunia(V o,V d,float jit,float&t,V&n,float&bahan){if(d.y<.45f&&kena(o,d,t,46)){V p=o+d*t;if(p.y>-.0f){V c=sinari(p,d,t,n,bahan);return kabut(c,t,d);}}
 V jc;if(d.y<.09f&&jauh(d,jc)){t=70;bahan=5;n=V(0,0,-1);return jc;}bahan=0;t=999;n=V();V k;float A,j=0;awan(o,d,jit,k,A,j);return langit(d)*(1-A)+k;}
int main(int c,char**v){int W=atoi(v[1]);int SPP=c>2?atoi(v[2]):1;const char*out=c>3?v[3]:"/tmp/pelat.raw";float a0=c>4?atof(v[4]):-50,a1=c>5?atof(v[5]):50,v0=c>6?atof(v[6]):-.32f,v1=c>7?atof(v[7]):1.12f;int Hh=W*(v1-v0)/((a1-a0)*M_PI/180);
 SUN=norm(V(-.70,.55,-.52));AB=V(.36f,.52f,.71f);AA=V(.50f,.68f,.87f);if(getenv("FAJAR")){MODE=1;SUN=norm(V(-.86f,.085f,.62f));CL=V(1.35f,.74f,.42f)*1.25f;AB=V(.44f,.42f,.58f);AA=V(.36f,.46f,.72f);BB=V(.95f,.6f,.42f);HZ=V(.98f,.76f,.60f);LM=V(1.15f,.66f,.38f);LA=V(.30f,.32f,.50f);KA=V(.97f,.76f,.62f);KB=V(.70f,.66f,.78f);WJ[0]=V(.42f,.44f,.64f);WJ[1]=V(.62f,.56f,.70f);WJ[2]=V(.84f,.66f,.68f);WK=V(1.0f,.80f,.62f);AD=V(.12f,.20f,.38f);AT=V(.24f,.36f,.50f);}buatBumi();fprintf(stderr,"bumi\n");buatAwan();buatCahaya();fprintf(stderr,"gambar %dx%d\n",W,Hh);vector<float>o((size_t)W*Hh*9);V O(0,.70f,0);
 #pragma omp parallel for schedule(dynamic,2)
 for(int y=0;y<Hh;y++)for(int x=0;x<W;x++){V C,N;float jr=0,bh=0,al=0;for(int s=0;s<SPP;s++){float jx=SPP>1?Hf(x,y,s*7+1):.5f,jy=SPP>1?Hf(x,y,s*7+2):.5f;float a=(a0+(a1-a0)*(x+jx)/W)*M_PI/180,t=v1-(v1-v0)*(y+jy)/Hh;V d=norm(V(sinf(a),t,cosf(a)));float ji=Hf(x,y,s*7+3);
   float tt,ba;V n;V w=dunia(O,d,ji,tt,n,ba);
   if(d.y<-.002f){float ta=-O.y/d.y;V p=O+d*ta;bool air=ta<tt;if(air){float g=1/(1+ta*.13f);float r1=fbm(p.x*2.2f,0,p.z*9.f,3)-.44f,r2=fbm(p.x*.5f+30,0,p.z*1.6f,3)-.44f;V nn=norm(V((r1*.010f+r2*.006f),1,(r1*.050f+r2*.022f)*g+ (Hf(x,y,s*7+4)-.5f)*.010f));V rd=d-nn*(2*dot(d,nn));if(rd.y<.002f)rd.y=.002f;rd=norm(rd);float t2,b2;V n2;V rf=dunia(p+V(0,.002f,0),rd,ji,t2,n2,b2);float fr=.10f+.90f*powf(1-cl(-d.y),4.2f);V dalam=mix(AD,AT,ss(-.02f,-.22f,-T(p.x,p.z))*0+ss(-.14f,-.01f,T(p.x,p.z)));w=mix(dalam,rf*V(.93f,.97f,1.0f),fr);w=kabut(w,ta*.7f,d);ba=3;tt=ta;n=V(0,1,0);}}
   C=C+w;N=N+n;jr+=min(tt,200.f);bh=max(bh,ba);al+=ba>0;}
  float q=1.f/SPP;float*r=&o[((size_t)y*W+x)*9];r[0]=C.x*q;r[1]=C.y*q;r[2]=C.z*q;r[3]=al*q;r[4]=jr*q;r[5]=bh;r[6]=N.x*q;r[7]=N.y*q;r[8]=N.z*q;}
 FILE*f=fopen(out,"wb");int ch=9;fwrite(&W,4,1,f);fwrite(&Hh,4,1,f);fwrite(&ch,4,1,f);fwrite(o.data(),4,o.size(),f);fclose(f);}
