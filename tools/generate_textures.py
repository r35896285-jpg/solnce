# Offline illustrative textures. Not scientific surface maps.
import numpy as np
from PIL import Image, ImageFilter
from pathlib import Path
out=Path(__file__).resolve().parents[1]/'public'/'textures'; out.mkdir(exist_ok=True)
W,H=2048,1024
rng=np.random.default_rng(621)
y,x=np.mgrid[0:H,0:W]; u=x/W*2*np.pi; v=y/H*np.pi; lat=np.cos(v)
def noise():
 a=np.zeros((H,W),np.float32)
 for k,amp in [(8,1),(24,.55),(64,.28),(160,.14),(400,.07),(800,.035)]:
  z=rng.random((k//2,k))*255
  im=Image.fromarray(z.astype('uint8')).resize((W,H),Image.Resampling.BICUBIC)
  a+=amp*(np.asarray(im,dtype=np.float32)/255-.5)
 return a
def save(name,a):
 Image.fromarray(np.clip(a,0,255).astype('uint8')).save(out/(name+'.jpg'),quality=90,subsampling=0)
def blend(a,b,t):
 return np.array(a)[None,None,:]*(1-t[:,:,None])+np.array(b)[None,None,:]*t[:,:,None]
for name,base,light in [('mercury',(56,50,47),(180,169,155)),('mars',(90,40,24),(205,126,72)),('moon',(46,45,46),(180,178,172)),('pluto',(75,53,43),(210,185,157)),('io',(118,80,17),(233,210,93)),('europa',(99,65,49),(221,213,186)),('ganymede',(57,49,43),(166,148,127)),('callisto',(39,35,32),(143,127,109)),('titan',(104,66,21),(224,174,87)),('enceladus',(126,154,171),(245,247,239)),('triton',(83,105,112),(215,195,184)),('phobos',(53,43,37),(150,130,110)),('deimos',(62,50,44),(165,148,124))]:
 n=noise(); t=np.clip(.5+n*.9,0,1); relief=n.copy()
 for _ in range(28):
  cx=rng.uniform(0,W); cy=rng.uniform(0,H); r=rng.uniform(4,65); dx=np.minimum(abs(x-cx),W-abs(x-cx)); d=np.sqrt((dx*np.maximum(.2,np.sin(cy/H*np.pi)))**2+(y-cy)**2)/r
  relief+=.10*np.exp(-((d-1)/.13)**2)-.10*np.exp(-(d/.75)**4)
 t=np.clip(t+relief*.42,0,1)
 if name=='mars': t=np.maximum(t,np.clip((abs(lat)-.91)*8,0,1))
 a=blend(base,light,t); save(name,a); save(name+'_bump',np.clip(128+relief*85,0,255))
for name,base,light,freq in [('sun',(158,39,2),(255,220,83),16),('venus',(142,103,49),(244,218,155),13),('jupiter',(108,75,54),(233,213,180),46),('saturn',(151,126,83),(231,213,169),56),('uranus',(58,128,144),(155,219,221),20),('neptune',(31,61,136),(99,149,209),26)]:
 n=noise(); band=np.sin(v*freq+2*n+0.15*np.sin(u*5)); t=np.clip(.54+band*(.18 if name in ('jupiter','saturn') else .06)+n*.55,0,1)
 if name=='sun': t=np.clip(.55+noise()*1.1,0,1)
 if name=='jupiter':
  d=((np.minimum(abs(u-3.3),2*np.pi-abs(u-3.3))/.35)**2+((v-1.86)/.10)**2); spot=np.exp(-d*1.4); a=blend(base,light,t); a=a*(1-spot[:,:,None])+np.array([181,80,47])*spot[:,:,None]
 else: a=blend(base,light,t)
 save(name,a)
# Fictional continents explicitly marked as illustrative; actual Earth map can replace this.
n=noise(); land=n+.19*np.sin(u*2+v*2)+.12*np.cos(u*3-v*4); mask=land>.09
sea=blend((5,24,64),(30,87,135),np.clip(.5+n,0,1)); ground=blend((55,92,46),(178,148,91),np.clip(.45+n+abs(lat)*.2,0,1)); a=np.where(mask[:,:,None],ground,sea); ice=np.clip((abs(lat)-.94)*15,0,1); a=a*(1-ice[:,:,None])+np.array([218,231,235])*ice[:,:,None]; 
if not (out/'earth.jpg').exists(): save('earth',a)
cloud=np.clip((noise()-.12)*2.7,0,1); Image.fromarray(np.uint8(np.dstack([np.full_like(cloud,245),np.full_like(cloud,249),np.full_like(cloud,255),cloud*210]))).save(out/'clouds.png')
