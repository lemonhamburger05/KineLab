import * as THREE from 'three';

// Model in millimeters. Wrist at local origin, fingers curl around the x axis.
function gripGeometry() {
  const step = 2.2, nx = 53, ny = 66, nz = 48, plane = nx * ny;
  const size = plane * nz, s = new Float32Array(size).fill(24);
  const x0 = -58, y0 = -20, z0 = -36;
  const mix = (a,b,t)=>a+(b-a)*t;
  const sat = n => Math.max(0, Math.min(1,n));
  // Cross sections of the wrist and metacarpals. Axis y points distally here.
  const palm = [
    [-15,0,  0,23,18],[-8,0,0,30,23],[0,0,0,32,24],
    [12,-1, -1,34,22],[25,-1,-2,37,21],[40,0,-4,39.5,18],
    [55,0,-8,41,15],[67,0,-11,42,12],[76,-2,-13,39,9],[84,-8,-14,24,3]
  ];
  for (let j=0;j<ny;j++) {
    const y=y0+j*step;
    let n=0;
    while(n < palm.length-2 && y > palm[n+1][0]) n++;
    const a=palm[n], b=palm[n+1], t=sat((y-a[0])/(b[0]-a[0]));
    const cx=mix(a[1],b[1],t), cz=mix(a[2],b[2],t), rx=mix(a[3],b[3],t), rz=mix(a[4],b[4],t);
    const power=2.1+1.1*sat((y-2)/49);
    for (let i=0;i<nx;i++) {
      const x=x0+i*step, radial=Math.pow(Math.abs(x-cx)/rx,power);
      const u=(x+31)/65;
      const roll=sat(y/66)*(x*x*.002+u*2.2);
      const tendon=sat(y/48)*Math.pow(Math.max(0,Math.cos(2*Math.PI*3*u)),3);
      for (let k=0;k<nz;k++) {
        const z=z0+k*step-cz-roll;
        const dz=z+(z<0 ? .96*tendon : 0);
        const d=(Math.pow(radial+Math.pow(Math.abs(dz)/rz,power),1/power)-1)*rz;
        s[i+j*nx+k*plane]=Math.max(d,-15-y,y-84+u*11);
      }
    }
  }
  // Tapered swept segments. A small union radius retains creases between digits.
  function digit(points,blend) {
    for(let q=1;q<points.length;q++) {
      const [ax,ay,az,ar]=points[q-1], [bx,by,bz,br]=points[q];
      const u=bx-ax,v=by-ay,w=bz-az,den=u*u+v*v+w*w;
      const r=Math.max(ar,br)+blend+step;
      const x1=Math.max(0,Math.floor((Math.min(ax,bx)-r-x0)/step));
      const y1=Math.max(0,Math.floor((Math.min(ay,by)-r-y0)/step));
      const z1=Math.max(0,Math.floor((Math.min(az,bz)-r-z0)/step));
      const x2=Math.min(nx,Math.ceil((Math.max(ax,bx)+r-x0)/step));
      const y2=Math.min(ny,Math.ceil((Math.max(ay,by)+r-y0)/step));
      const z2=Math.min(nz,Math.ceil((Math.max(az,bz)+r-z0)/step));
      for(let k=z1;k<z2;k++) for(let j=y1;j<y2;j++) for(let i=x1;i<x2;i++){
        const x=x0+i*step-ax,y=y0+j*step-ay,z=z0+k*step-az;
        const t=sat((x*u+y*v+z*w)/den);
        const d=Math.sqrt((x-u*t)**2+(y-v*t)**2+(z-w*t)**2)-mix(ar,br,t);
        const index=i+j*nx+k*plane, old=s[index];
        const h=sat(.5+.5*(d-old)/blend);
        s[index]=mix(d,old,h)-blend*h*(1-h);
      }
    }
  }
  // Fine depressions around each nail; nail plates use the hand's own surface.
  const nails = [];
  // The little finger sits higher, and curls closer to the palm.
  for(const [x, dy, dz, radius, drift] of [[-31,0,1,11,1],[-9.5,2,-2,11.3,0],[11.6,-1,.5,10.6,-1],[30.9,-6,4.5,9.4,-3.6]]) {
    const r=radius;
    nails.push([x+drift*.4,67+1.55*Math.abs(dy),31,0,-1,r*.58,r*.63]);
    digit([[x*.86,46,-11+dz,r*.84],[x,68+dy,-13+dz,r],[x,76+dy,-13+dz,r*1.04]],5);
    digit([[x,72+dy,-13+dz,r],[x,80+dy,-12+dz,r*.98],[x+drift*.4,94+dy,-4+dz,r*.91],
      [x+drift,102+dy*.64,9+dz*.62,r*.97],[x+drift,101+dy*.5,16+dz*.38,r*.93],
      [x+drift,94+dy*.5,29,r*.87],[x+drift,89+dy*.45,34,r*.9],[x+drift*.8,80,36,r*.84],
      [x+drift*.4,65+Math.abs(dy)*1.55,34,r*.86]],1.55);
  }
  digit([[-15,13,6,14],[-25,29,12,16],[-30,39,18,15],[-33,46,23,13]],8);
  digit([[25,19,5,11],[28,41,7,10],[31,52,4,8]],5.2);
  digit([[-33,42,20,13.5],[-36,48,34,12.2],[-33,52,42,11.4],[-24,62,51,10],
    [-20,67,53,10.4],[-10,78,53,9.5],[-7,81,52,9]],2.7);

  nails.push([-9,78,49,.65,.76,6.4,6.9]);
  const lookup=(x,y,nail)=>{
    const [u,v,,dx,dy,w,h]=nail;
    const a=((x-u)*dy-(y-v)*dx)/w, b=((x-u)*dx+(y-v)*dy)/h;
    return a*a*a*a+b*b*b*b;
  };
  for(const nail of nails) {
    const [u,v,w]=nail;
    for(let x=u-11;x<=u+11;x+=step)for(let y=v-11;y<=v+11;y+=step){
      const i=Math.round((x-x0)/step), j=Math.round((y-y0)/step);
      const t=lookup(x0+i*step,y0+j*step,nail);
      const bias=.7*sat(1-Math.abs(t-1.45)*.73)-.55*sat((.94-t)*2);
      for(let k=Math.ceil((w+4-z0)/step);k<nz;k++)s[i+j*nx+k*plane]+=bias;
    }
  }
  // Surface nets place one vertex per boundary cell. All hand parts share one
  // continuous skin, including the knuckles, web spaces and thenar eminence.
  const cells=new Int32Array(size), vertices=[], triangles=[];
  const offsets=[0,1,nx,nx+1,plane,plane+1,plane+nx,plane+nx+1];
  const strides=[1,nx,plane];
  for(let k=0;k<nz-1;k++) for(let j=0;j<ny-1;j++) for(let i=0;i<nx-1;i++) {
    const base=i+j*nx+k*plane;
    let mask=0;
    for(let a=0;a<8;a++) if(s[base+offsets[a]]<0) mask|=1<<a;
    if(!mask||mask===255) continue;
    let u=0,v=0,w=0,count=0;
    for(let a=0;a<8;a++) {
      for(let b=1;b<=4;b*=2){
        if((a&b)||!(((mask>>a)^(mask>>(a+b)))&1)) continue;
        const l=s[base+offsets[a]], r=s[base+offsets[a+b]], t=l/(l-r);
        u+=(a&1)+(b===1?t:0); v+=((a>>1)&1)+(b===2?t:0); w+=((a>>2)&1)+(b===4?t:0);
        count++;
      }
    }
    const A=cells[base]=vertices.length/3;
    vertices.push(x0+(i+u/count)*step, -y0-(j+v/count)*step, z0+(k+w/count)*step);
    for(let axis=0;axis<3;axis++){
      if(!((mask^(mask>>(1<<axis)))&1)) continue;
      const du=strides[(axis+1)%3],dv=strides[(axis+2)%3];
      const B=cells[base-du], C=cells[base-du-dv], D=cells[base-dv];
      if(mask&1) triangles.push(A,D,B,D,C,B);
      else triangles.push(A,B,D,B,C,D);
    }
  }
  const count = new Uint8Array(vertices.length/3);
  for (const id of triangles) count[id]++;
  function average(data,bias){
    const temp=new Float32Array(data.length);
    for(let i=0;i<triangles.length;i+=3){
      const a=triangles[i]*3, b=triangles[i+1]*3, c=triangles[i+2]*3;
      for(let j=0;j<3;j++) {
        temp[a+j]+=data[b+j]; temp[b+j]+=data[c+j];temp[c+j]+=data[a+j];
      }
    }
    for(let i=0;i<data.length;i++) data[i]=mix(data[i],temp[i]/count[Math.floor(i/3)],bias);
  }
  average(vertices,.42);
  const geo=new THREE.BufferGeometry();
  geo.setIndex(triangles);
  geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
  geo.computeVertexNormals();
  const normals=geo.attributes.normal.array;
  average(normals,.55);
  geo.normalizeNormals();
  const colors=[];
  // Local occlusion around joints, curled fingertips and bar contact.
  for(let i=0;i<vertices.length;i+=3){
    const x=vertices[i], y=-vertices[i+1], z=vertices[i+2];
    let shadow=0;
    for(const d of [4,9,16]){
      const ix=Math.round((x+normals[i]*d-x0)/step);
      const iy=Math.round((y-normals[i+1]*d-y0)/step);
      const iz=Math.round((z+normals[i+2]*d-z0)/step);
      if(ix>=0&&ix<nx&&iy>=0&&iy<ny&&iz>=0&&iz<nz)
        shadow+=sat(.95-s[ix+nx*iy+plane*iz]/d)*.21;
    }
    let nailTone=0;
    if (z>35 && y>=55){
      for(let n=0;n<nails.length;n++) {
        const spec=nails[n];
        if(Math.abs(x-spec[0])>11||z<spec[2]+5||z>spec[2]+17) continue;
        const f=lookup(x,y,spec);
        if(f<3.2) nailTone=.065*sat((1-f)*4)-.28*sat(1-Math.abs(f-1.36)*.77);
      }
    }
    const ao=Math.max(.08,1-shadow*1.16-.27*sat((23-Math.hypot(z-12,y-77))/10)+nailTone);
    colors.push(ao,ao,ao);
  }
  average(colors,.52);
  geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  return geo;
}

export function createWeight(){
  const group=new THREE.Group(), hand=new THREE.Group(), weight=new THREE.Group();
  group.add(hand,weight);
  hand.name='Grip'; weight.name='Dumbbell';
  hand.scale.setScalar(.001); weight.scale.setScalar(.001);
  weight.position.set(0,-.077,.012);
  const skin=new THREE.MeshStandardMaterial({color:0xc8cdd3,roughness:.72,vertexColors:true});
  const grip=new THREE.Mesh(gripGeometry(),skin);
  grip.castShadow=grip.receiveShadow=true;
  hand.add(grip);

  const mat=(color, roughness=.65, metalness=.08)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
  const rubber=mat(0x2b313a,.5,.13), rib=mat(0x161a20,.6,.2), lip=mat(0x464e59,.42,.36);
  const steel=mat(0xced5df,.26,.57), steelDark=mat(0x858f9f,.32,.55);
  const face=mat(0x242931,.61,.1);
  const orange=mat(0xff713d,.45,.09);
  orange.emissive.setHex(0xff551a); orange.emissiveIntensity=.32;

  // Separate rubber, steel and recessed surfaces, all turned around the same shaft.
  function turned(profile,material,side=1,segments=80) {
    const geo=new THREE.LatheGeometry(profile.map(([x,r])=>new THREE.Vector2(r,x)),segments);
    const mesh=new THREE.Mesh(geo,material);
    mesh.rotation.z=-side*Math.PI/2;
    mesh.castShadow=mesh.receiveShadow=true;
    weight.add(mesh);
  }
  turned([[-63,13],[63,13]],steel,1,48);

  const label=document.createElement('canvas'); label.width=label.height=512;
  const ctx=label.getContext('2d'), map=new THREE.CanvasTexture(label);
  map.colorSpace=THREE.SRGBColorSpace;
  map.anisotropy=4;
  const ink=new THREE.MeshBasicMaterial({map,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1});
  let previous;
  function setKg(kg){
    const text=String(kg);
    if (text===previous) return;
    previous=text;
    ctx.clearRect(0,0,512,512);
    ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillStyle='#f3f4f5';
    ctx.font='900 '+(text.length<=2?245:text.length===3?186:155)+'px Arial, sans-serif';
    ctx.fillText(text,256,211,450);
    ctx.fillStyle='#bec4cb'; ctx.font='700 73px Arial, sans-serif';
    ctx.fillText('K',224,377); ctx.fillText('G',289,377);
    map.needsUpdate=true;
  }
  setKg(8);

  for(const side of [-1,1]){
    turned([[49,13.1],[50,14.4],[51,14.8],[54,14.8],[54.4,14.3],[55,14.8],[59,14.8],[60,18.5],[61,19],[65,19]],steelDark,side,56);
    turned([[56,14.8],[56.5,15],[58.4,15],[59,14.8]],steel,side,56);
    turned([
      [63,18],[63,43],[63.1,44],[65.5,47],[65.5,52],[63.5,54],[63.5,65],[64,67],[65,69],[67,71],[70,73],[73,73.8],
      [76,74],[83,74],[84,73.6],[84.5,73],[85,72.8],[86,73],[87,73.8],[87.7,74],
      [111,74],[112,73.8],[113,73],[114,72.8],[114.5,73],[115,73.6],[116,74],[122,74],[125,73.6],
      [128,72],[131,69],[133,66],[134,63],[134.2,60],[134,59],[132.6,57.8],
      [132.6,53],[134,52],[134,49.5],[132.7,48],[132.5,46]
    ],rubber,side);
    turned([[132.5,58.6],[132.6,56],[132.6,52]],rib,side);
    turned([[132.65,57.9],[133.2,57.3],[133.2,54.4],[132.65,53.9]],orange,side);
    turned([[132.45,48],[132.8,47],[132.9,45],[131.85,44.2]],lip,side);
    turned([[131.8,45],[132,43],[132,0]],face,side);
    const mark=new THREE.Mesh(new THREE.PlaneGeometry(87,87),ink);
    mark.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(
      new THREE.Vector3(0,side,0),new THREE.Vector3(0,0,1),new THREE.Vector3(side,0,0)));
    mark.position.x=132.2*side;
    weight.add(mark);
  }
  return {group,hand,weight,setKg};
}
