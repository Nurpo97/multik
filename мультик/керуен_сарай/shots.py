import cv2,numpy as np,subprocess,sys
SH={'A':('5417',0,150,(1040,1800,2050),(1045,1390,2540)),'B':('5417',215,105,(1560,1730,1980),(1330,1700,2120)),
'C':('5418',0,150,(900,1440,2740),(800,1560,2480)),'D':('5418',300,150,(1330,1800,2000),(1390,1500,2600))}
# (cx,cy,h) crop start -> end
k=sys.argv[1];src,f0,n,a,b=SH[k]
only=[int(x) for x in sys.argv[2].split(',')] if len(sys.argv)>2 else None
cap=cv2.VideoCapture(f'../drive/stab_{src}.mp4')
for _ in range(f0):cap.grab()
if not only: p=subprocess.Popen(f'ffmpeg -v error -y -f rawvideo -pix_fmt bgr24 -s 1080x1920 -r 30 -i - -c:v libx264 -preset veryfast -crf 10 -threads 2 -pix_fmt yuv420p shot_{k}.mp4'.split(),stdin=subprocess.PIPE)
yy,xx=np.mgrid[0:1920,0:1080].astype(np.float32);r=np.hypot((xx-540)/540,(yy-960)/960)
vig=(1-.30*np.clip(r-.55,0,1)**1.5)[...,None]
x=np.arange(256)/255.; s=x*x*(3-2*x); base=np.clip((x-.025)/.975,0,1)**.92
lut=lambda m,g:np.clip((base*(1-m)+s*m)*g*255,0,255).astype(np.uint8)
# B,G,R: warm lights, cool shadows
sh=(1-x)**3
L=np.stack([np.clip(lut(.35,.97)+sh*x*50,0,255),lut(.35,1.0),lut(.35,1.04)],-1).astype(np.uint8)[None]
for i in range(n):
    ok,f=cap.read()
    if not ok:sys.exit(f'END {k} {i}')
    if only and i not in only:continue
    e=i/(n-1);e=e*.5+.5*(e*e*(3-2*e))
    cx,cy,h=[u+(v-u)*e for u,v in zip(a,b)];w=h*9/16
    cx=min(max(cx,w/2),2160-w/2);cy=min(max(cy,h/2),3840-h/2)
    z=1080/w;M=np.float32([[z,0,540-cx*z],[0,z,960-cy*z]])
    o=cv2.LUT(cv2.warpAffine(f,M,(1080,1920),flags=cv2.INTER_AREA if z<.6 else cv2.INTER_LINEAR),L)
    q=cv2.resize(o,(270,480),interpolation=cv2.INTER_AREA).astype(np.float32)
    g=cv2.GaussianBlur(np.clip(q-150,0,None),(0,0),9)*.55
    g=cv2.resize(g,(1080,1920))*np.float32([.55,.85,1.1])
    F=o.astype(np.float32);F=F+g*(1-F/255);m=F.mean(2,keepdims=True);F=(m+(F-m)*1.12)*vig
    F=np.clip(F+np.random.default_rng(i).normal(0,.8,(1920,1080,1)),0,255).astype(np.uint8)
    if only:cv2.imwrite(f'test_{k}_{i}.jpg',F)
    else:p.stdin.write(F.tobytes())
if not only:p.stdin.close();p.wait()
