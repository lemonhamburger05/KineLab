import {Matrix4, Matrix3, GreaterDepth, Color} from 'three'

// Software fallback for browsers without a WebGL 2 context. It draws the same
// posed triangle meshes, using reciprocal depth and per-vertex illumination.
export class RasterRenderer{
 constructor(canvas){
  this.canvas=canvas
  this.ctx=canvas.getContext('2d',{alpha:true})
  this.vp=new Matrix4()
  this.proj=new Matrix4()
  this.normal=new Matrix3()
  this.display=new Color()
  this.data=new Float32Array(0)
 }
 setClearColor(){}
 setPixelRatio(ratio){this.ratio=Math.min(ratio,1.6)}
 setSize(w,h){
  const r=Math.min(this.ratio,Math.sqrt(1400000/(w*h)))
  this.w=this.canvas.width=Math.max(1,Math.round(w*r))
  this.h=this.canvas.height=Math.max(1,Math.round(h*r))
  this.frame=this.ctx.createImageData(this.w,this.h)
  this.pixels=new Uint32Array(this.frame.data.buffer)
  this.z=new Float32Array(this.pixels.length)
  this.ink=new Uint16Array(this.pixels.length)
 }
 render(scene,camera){
  scene.updateMatrixWorld(true)
  camera.updateMatrixWorld()
  this.vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
  this.z.fill(0);this.pixels.fill(0);this.ink.fill(0)
  const ghosts=[],decals=[]
  this.view=camera.matrixWorld.elements
  scene.traverseVisible(obj=>{
   if(!obj.isMesh)return
   if(obj.material.depthFunc===GreaterDepth)ghosts.push(obj)
   else if(!obj.material.transparent)this.draw(obj,0)
   else if(obj.material.map?.isCanvasTexture)decals.push(obj)
  })
  ghosts.forEach((mesh,i)=>this.draw(mesh,i+1))
  decals.forEach(obj=>this.decal(obj))
  this.ctx.putImageData(this.frame,0,0)
 }
 // Draw the same weight markings with depth testing, including mirrored grips.
 decal(obj){
  const texture=obj.material.map,src=texture.image
  if(!src?.getContext)return
  if(this.lastMap!==texture.version){
   const ctx=src.getContext('2d')
   if(!ctx?.getImageData)return
   this.label=ctx.getImageData(0,0,512,512).data
   this.lastMap=texture.version
  }
  const p=this.proj.multiplyMatrices(this.vp,obj.matrixWorld).elements
  const pts=[]
  for(const [x,y] of [[-43.5,43.5],[43.5,43.5],[-43.5,-43.5]]){
   const v=1/(x*p[3]+y*p[7]+p[15])
   pts.push([(1+(x*p[0]+y*p[4]+p[12])*v)*this.w*.5,(1-(x*p[1]+y*p[5]+p[13])*v)*this.h*.5,v])
  }
  const [[x,y,d],[ex,ey,ed],[fx,fy,fd]]=pts
  const a=ex-x,b=ey-y,c=fx-x,h=fy-y,det=a*h-b*c
  if(Math.abs(det)<1)return
  const maxX=Math.min(this.w-1,Math.ceil(x+Math.max(0,a)+Math.max(0,c)))
  const maxY=Math.min(this.h-1,Math.ceil(y+Math.max(0,b)+Math.max(0,h)))
  for(let j=Math.max(0,Math.floor(y+Math.min(0,b)+Math.min(0,h)));j<=maxY;j++)
   for(let i=Math.max(0,Math.floor(x+Math.min(0,a)+Math.min(0,c)));i<=maxX;i++){
    const u=((i-x)*h-(j-y)*c)/det,v=((j-y)*a-(i-x)*b)/det
    const at=j*this.w+i
    if(u<0||v<0||u>=1||v>=1||this.z[at]>d+u*(ed-d)+v*(fd-d)+.00018)continue
    const srcIndex=(Math.floor(v*512)*512+Math.floor((det<0?1-u:u)*512))*4
    if(this.label[srcIndex+3]>110)this.pixels[at]=0xff000000|(this.label[srcIndex+2]<<16)|(this.label[srcIndex+1]<<8)|this.label[srcIndex]
   }
 }

 draw(obj,overlay){
  const g=obj.geometry,mat=obj.material,at=g.attributes
  if(!at.position||!at.normal||!mat.color)return
  const p=at.position.array,n=at.normal.array,vc=mat.vertexColors&&at.color?.array
  const e=this.proj.multiplyMatrices(this.vp,obj.matrixWorld).elements
  const m=this.normal.getNormalMatrix(obj.matrixWorld).elements
  const view=this.view,flip=obj.matrixWorld.determinant()<0
  const w=this.w,h=this.h
  if(this.data.length<p.length*2)this.data=new Float32Array(p.length*2)
  const a=this.data
  const hot=mat.userData.strength!==undefined
  const base=this.display.copy(mat.color)
  if(hot)base.add(mat.emissive.clone().multiplyScalar(mat.emissiveIntensity))
  base.convertLinearToSRGB()
  const red=base.r*255,green=base.g*255,blue=base.b*255
  const metal=mat.metalness||0
  for(let j=0,k=0;j<p.length;j+=3,k+=6){
   const x=p[j],y=p[j+1],z=p[j+2]
   const q=1/(e[3]*x+e[7]*y+e[11]*z+e[15])
   a[k]=(1+q*(e[0]*x+e[4]*y+e[8]*z+e[12]))*w*.5
   a[k+1]=(1-q*(e[1]*x+e[5]*y+e[9]*z+e[13]))*h*.5
   a[k+2]=q
   if(overlay)continue
   const nx=n[j],ny=n[j+1],nz=n[j+2]
   const X=m[0]*nx+m[3]*ny+m[6]*nz,Y=m[1]*nx+m[4]*ny+m[7]*nz,Z=m[2]*nx+m[5]*ny+m[8]*nz
   const mul=1/Math.sqrt(X*X+Y*Y+Z*Z+1e-16)
   const l=Math.max(0,(-.34*X+.76*Y+.55*Z)*mul)
   const f=Math.max(0,(.76*X+.34*Y+.56*Z)*mul)
   const b=Math.max(0,(.15*X+.28*Y-.95*Z)*mul)
   const edge=Math.max(0,1-Math.abs(view[8]*X+view[9]*Y+view[10]*Z)*mul)
   const rim=edge**3,top=Math.max(Y*mul,0)
   const diffuse=(hot?.69:.50)+.49*l+.20*f+.29*b+.10*rim
   const spec=10*rim+metal*65*(l**10+top**10)
   a[k+3]=red*diffuse*(vc?Math.sqrt(Math.max(0,vc[j])):1)+spec
   a[k+4]=green*(diffuse+.022*b)*(vc?Math.sqrt(Math.max(0,vc[j+1])):1)+spec
   a[k+5]=blue*(diffuse+.074*b+.062*rim)*(vc?Math.sqrt(Math.max(0,vc[j+2])):1)+spec
  }
  this.triangles(g.index?.array,at.position.count,flip,overlay,red,green,blue,mat.opacity)
 }
 triangles(index,n,flip,overlay,r,g,b,alpha){
  const {pixels,z,ink,data:a,w,h}=this
  const len=index?index.length:n
  for(let j=0;j<len;j+=3){
   const A=(index?index[j]:j)*6,B=(index?index[j+1]:j+1)*6,C=(index?index[j+2]:j+2)*6
   const x0=a[A],x1=a[B],x2=a[C],y0=a[A+1],y1=a[B+1],y2=a[C+1]
   const dx1=x1-x0,dx2=x2-x0,dy1=y1-y0,dy2=y2-y0
   const area=dx1*dy2-dy1*dx2
   if((flip?area<=.0001:area>=-.0001)||a[A+2]<=0||a[B+2]<=0||a[C+2]<=0)continue
   const left=Math.max(0,Math.ceil(Math.min(x0,x1,x2)-.5)),right=Math.min(w-1,Math.floor(Math.max(x0,x1,x2)-.5))
   const top=Math.max(0,Math.ceil(Math.min(y0,y1,y2)-.5)),end=Math.min(h-1,Math.floor(Math.max(y0,y1,y2)-.5))
   if(left>right||top>end)continue
   const ax=dy2/area,bx=-dy1/area,ay=-dx2/area,by=dx1/area
   for(let y=top;y<=end;y++){
    let u=(left+.5-x0)*ax+(y+.5-y0)*ay
    let v=(left+.5-x0)*bx+(y+.5-y0)*by
    for(let i=w*y+left,stop=w*y+right;i<=stop;i++,u+=ax,v+=bx){
     if(u<-.000001||v<-.000001||u+v>1.000001)continue
     const o=1-u-v,d=o*a[A+2]+u*a[B+2]+v*a[C+2]
     if(overlay){
      if(z[i]<=d+.00018||ink[i]===overlay)continue
      ink[i]=overlay
      const old=pixels[i],s=1-alpha
      const cr=(old&255)*s+r*alpha,cg=((old>>8)&255)*s+g*alpha,cb=((old>>16)&255)*s+b*alpha
      pixels[i]=0xff000000|(cb<<16)|(cg<<8)|cr
     }else if(d>z[i]){
      z[i]=d
      const cr=Math.min(255,o*a[A+3]+u*a[B+3]+v*a[C+3])
      const cg=Math.min(255,o*a[A+4]+u*a[B+4]+v*a[C+4])
      const cb=Math.min(255,o*a[A+5]+u*a[B+5]+v*a[C+5])
      pixels[i]=0xff000000|(cb<<16)|(cg<<8)|cr
     }
    }
   }
  }
 }
}
