import sys,numpy as np;from PIL import Image
f=open(sys.argv[1],'rb');w,h,c=np.fromfile(f,'i4',3);a=np.fromfile(f,'f4').reshape(h,w,c)
Image.fromarray((np.clip(a[...,:3]*1.1,0,1)*255).astype('u1')).save(sys.argv[2])
