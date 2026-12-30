import sys,numpy as np;from PIL import Image
f=open(sys.argv[1],'rb');w,h=np.fromfile(f,'i4',2);a=np.fromfile(f,'f4').reshape(h,w,3)
print(np.isnan(a).sum(),np.percentile(a,[1,50,90,99,100]))
x=np.clip(np.nan_to_num(a),0,None);x=1-np.exp(-x*1.0*(1+.35*x)) if len(sys.argv)<4 else x
Image.fromarray((np.clip(x*1.12,0,1)*255).astype('u1')).save(sys.argv[2])
