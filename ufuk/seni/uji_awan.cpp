#include "lukis.cpp"
int main(int c,char**v){int W=atoi(v[1]);float a0=-50,a1=50,v0=-.05,v1=1.2;int Hh=W*(v1-v0)/((a1-a0)*M_PI/180);SUN=norm(V(-.80,.50,-.30));buatAwan();fprintf(stderr,"cahaya\n");buatCahaya();vector<float>o(W*Hh*3);
#pragma omp parallel for schedule(dynamic,2)
for(int y=0;y<Hh;y++)for(int x=0;x<W;x++){float a=(a0+(a1-a0)*(x+.5f)/W)*M_PI/180,t=v1-(v1-v0)*(y+.5f)/Hh;V d=norm(V(sinf(a),t,cosf(a)));V k;float A,j;awan(V(0,1.9,0),d,Hf(x,y,1),k,A,j);V b=langit(d)*(1-A)+k;o[(y*W+x)*3]=b.x;o[(y*W+x)*3+1]=b.y;o[(y*W+x)*3+2]=b.z;}
FILE*f=fopen("/tmp/aw.raw","wb");fwrite(&W,4,1,f);fwrite(&Hh,4,1,f);fwrite(o.data(),4,o.size(),f);fclose(f);}
