"""Optional Linux render pass with oidn 0.2.1 and OpenEXR 3.5.5."""
from pathlib import Path
import sys,os
import oidn,ctypes,OpenEXR,numpy as np
raw=OpenEXR.File(sys.argv[1])
r=lambda s:raw.channels()['ViewLayer.'+s].pixels
color=r('Combined')[:,:,:3].copy()
albedo=r('Denoising Albedo')[:,:,:3].copy()
normal=np.stack([r('Denoising Normal.'+n) for n in 'XYZ'],axis=-1)
h,w,_=color.shape
dev=oidn.NewDevice()
oidn.CommitDevice(dev)
f=oidn.NewFilter(dev,'RT')
out=np.zeros_like(color)
for name,buf in [('color',color),('output',out),('albedo',albedo),('normal',normal)]:
    oidn.SetSharedFilterImage(f,name,buf,oidn.FORMAT_FLOAT3,w,h)
lib=ctypes.CDLL(str(next(Path(oidn.__file__).parent.glob("**/libOpenImageDenoise.so.1*"))))
lib.oidnSetFilter1b(ctypes.c_void_p(f),b'hdr',ctypes.c_bool(True))
oidn.CommitFilter(f)
oidn.ExecuteFilter(f)
assert not oidn.GetDeviceError(dev)
oidn.ReleaseFilter(f)
oidn.ReleaseDevice(dev)
OpenEXR.File({},{'RGB':out}).write(sys.argv[2])
