# Майлы бояу: суретті үлкеннен кішіге қарай жағындылармен қайта салады.
import sys,os,cv2,numpy as np
from multiprocessing import Pool
cv2.setNumThreads(1)
def brushes(L,Wd,rng,n=3,ang=24):
    out=[]
    for a in range(ang):
        row=[]
        for k in range(n):
            m=int(L*1.5)|1;y,x=np.mgrid[0:m,0:m].astype(np.float32)-m//2
            u,v=x/(L/2),y/(Wd/2)
            v=v+.18*np.sin(u*2+k*2)
            al=np.clip((1-np.abs(u)**3.2)*4,0,1)*np.clip((1-np.abs(v)**2.6)*3,0,1)
            br=np.interp(np.clip((v+1)/2,0,1).ravel(),np.linspace(0,1,max(4,int(Wd*.8))),rng.random(max(4,int(Wd*.8)))).reshape(m,m).astype(np.float32)
            al=al*np.clip(1.15-np.clip(u,0,1)*br*1.3,0,1);h=(.35+.65*br)*al
            M=cv2.getRotationMatrix2D((m//2,m//2),-a*180/ang,1)
            row.append((np.clip(cv2.warpAffine(al.astype(np.float32),M,(m,m)),0,1),cv2.warpAffine(h.astype(np.float32),M,(m,m))))
        out.append(row)
    return out
def paint(img,sizes=((120,34),(74,20),(34,10),(15,4.6)),jit=11,seed=1,relief=.8,thr=(0,34,46,56),warp=3):
    rng=np.random.default_rng(seed);H,W=img.shape[:2];src=img.astype(np.float32)
    lf=lambda s:(lambda z:z/z.std())(cv2.resize(cv2.GaussianBlur(rng.standard_normal((H//8,W//8)).astype(np.float32),(0,0),s/8),(W,H),interpolation=cv2.INTER_CUBIC))
    if warp:
        y,x=np.mgrid[0:H,0:W].astype(np.float32);src=cv2.remap(src,x+lf(40)*warp,y+lf(40)*warp,1,borderMode=cv2.BORDER_REPLICATE)
        src=src*(1+.075*lf(30)+.06*lf(90))[...,None]+np.dstack([lf(50)*7,lf(60)*3,-lf(50)*6])
    src=src.astype(np.float32);P=100;src=cv2.copyMakeBorder(src,P,P,P,P,cv2.BORDER_REPLICATE);can=cv2.GaussianBlur(src,(0,0),14);hei=np.zeros(src.shape[:2],np.float32)
    for (L,Wd),T in zip(sizes,thr):
        ref=cv2.GaussianBlur(src,(0,0),Wd*.32);g=cv2.cvtColor(ref,cv2.COLOR_BGR2GRAY)
        gx,gy=cv2.Sobel(g,cv2.CV_32F,1,0),cv2.Sobel(g,cv2.CV_32F,0,1);s=Wd*.9
        jxx,jyy,jxy=[cv2.GaussianBlur(q,(0,0),s) for q in(gx*gx,gy*gy,gx*gy)]
        th=.5*np.arctan2(2*jxy,jxx-jyy)+np.pi/2;coh=np.sqrt((jxx-jyy)**2+4*jxy**2)
        fl=cv2.resize(cv2.GaussianBlur(rng.standard_normal((40,40)).astype(np.float32),(0,0),3),(src.shape[1],src.shape[0]),interpolation=cv2.INTER_CUBIC)*2.2
        th=np.where(coh>30,th,fl);B=brushes(L,Wd,rng);m=B[0][0][0].shape[0];h=m//2
        err=cv2.GaussianBlur(np.abs(can-ref).sum(2),(0,0),Wd*.4)
        sx,sy=L*.34,Wd*.62;ys,xs=np.mgrid[P:H+P:sy,P:W+P:sx];pts=np.stack([ys.ravel(),xs.ravel()],1);pts=(pts+rng.uniform(-.5,.5,pts.shape)*[sy*1.6,sx*1.6]).astype(int)
        pts[:,0]=pts[:,0].clip(h,src.shape[0]-h-1);pts[:,1]=pts[:,1].clip(h,src.shape[1]-h-1)
        if T:pts=pts[err[pts[:,0],pts[:,1]]>T]
        pts=pts[rng.permutation(len(pts))]
        for y,x in pts:
            a=int(round((th[y,x]+rng.normal(0,.2))/np.pi*24))%24;al,hh=B[a][rng.integers(3)]
            col=ref[y,x]+rng.normal(0,jit)+rng.normal(0,jit*.7,3);sl=(slice(y-h,y+h+1),slice(x-h,x+h+1))
            q=al[...,None]*.93;can[sl]+=(col-can[sl])*q;hei[sl]=hei[sl]*(1-al)+hh*min(1,Wd/9+.35)
    hy,hx=np.gradient(cv2.GaussianBlur(hei,(0,0),.7));lit=np.clip((-hx-hy)*relief,-.22,.26)
    cv=np.random.default_rng(3).standard_normal(hei.shape).astype(np.float32);cv=(cv2.GaussianBlur(cv,(0,0),sigmaX=.6,sigmaY=3)+cv2.GaussianBlur(cv,(0,0),sigmaX=3,sigmaY=.6))*.035
    can=can*(1+lit+cv)[...,None];return np.clip(can,0,255).astype(np.uint8)[P:-P,P:-P]
def job(a):
    n,k,raw,out=a;im=cv2.imread(f'{raw}/{n}_{k}.png');r=paint(im,seed=k+7)
    if k==0:cv2.imwrite(f'{out}/{n}_0.jpg',r,[1,92]);return
    al=cv2.imread(f'{raw}/{n}_{k}a.png',-1)[...,3].astype(np.float32)/255
    rng=np.random.default_rng(k);H,W=al.shape;dx,dy=[cv2.GaussianBlur(rng.standard_normal((H,W)).astype(np.float32),(0,0),5)*22 for _ in'xy']
    y,x=np.mgrid[0:H,0:W].astype(np.float32);al=cv2.remap(al,x+dx,y+dy,1);al=np.clip((cv2.GaussianBlur(al,(0,0),1.6)-.3)*2.2,0,1)
    cv2.imwrite(f'{out}/{n}_{k}.webp',np.dstack([r,(al*255).astype(np.uint8)]),[cv2.IMWRITE_WEBP_QUALITY,90])
if __name__=='__main__':
    raw,out=sys.argv[1:3];os.makedirs(out,exist_ok=True)
    N=sys.argv[3].split(',') if len(sys.argv)>3 else sorted({f.split('_')[0] for f in os.listdir(raw) if '_' in f})
    with Pool(3) as p:p.map(job,[(n,k,raw,out) for n in N for k in range(3)],1)
