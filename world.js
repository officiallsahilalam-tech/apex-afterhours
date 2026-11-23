'use strict';
const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),sub=(a,b)=>a.map((x,i)=>x-b[i]),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm=a=>a.map(v=>v/(Math.hypot(...a)||1));
class Mesh{
 constructor(){this.data=[]}
 tri(a,b,c,col,kind=0){let n=norm(cross(sub(b,a),sub(c,a)));for(let v of [a,b,c])this.data.push(...v,...n,...col,kind)}
 q(a,b,c,d,col,kind=0){this.tri(a,b,c,col,kind);this.tri(a,c,d,col,kind)}
 box(x,y,z,w,h,l,col,kind=0){let p=[];for(let j of [0,1])for(let k of [-1,1])for(let i of [-1,1])p.push([x+i*w/2,y+j*h,z+k*l/2]);for(let [a,b,c,d] of [[0,4,5,1],[2,3,7,6],[0,2,6,4],[1,5,7,3],[4,6,7,5],[0,1,3,2]])this.q(p[a],p[b],p[c],p[d],col,kind)}
}
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
function detailedCar(){
 const decode=str=>Uint8Array.from(atob(str),v=>v.charCodeAt(0)).buffer;
 const source=new Int16Array(decode(modelVertices)),indices=new Uint32Array(decode(modelIndices)),data=new Float32Array(indices.length*10);
 for(let i=0;i<indices.length;i++){let k=indices[i]*10;for(let j=0;j<10;j++)data[i*10+j]=source[k+j]/(j<3?6000:j<6?30000:j<9?255:1)}
 return {data}
}
function skyShell(){let m=new Mesh(),s=315; m.box(0,-s,0,s*2,s*2,s*2,[1,1,1],9);return m}
function worldMesh(t){let m=new Mesh(),night=t.id!==1,c=t.c;
 const point=(s,x,h)=>{let p=t.at(s);return [p.x+p.tz*x,p.y+h,p.z-p.tx*x]};
 function strip(a,b,l,r,y,color,kind=0){m.q(point(a,l,y),point(b,l,y),point(b,r,y),point(a,r,y),color,kind)}
 m.box(0,-3.8,0,2200,.2,2200,[.13,.24,.14],8);
 let count=Math.ceil(t.len/4),ds=t.len/count;
 for(let i=0;i<count;i++){let a=i*ds,b=a+ds;
 strip(a,b,-9,9,-.09,[.25,.29,.18],8);strip(a,b,-5.9,5.9,0,[.175,.197,.235],4);
 for(let sign of [-1,1]){strip(a,b,sign*5.83,sign*6.35,.025,i%4<2?c.kerb:[.83,.87,.88]);strip(a,b,sign*5.59,sign*5.66,.035,[.81,.83,.8]);m.q(point(a,sign*8.5,-.3),point(b,sign*8.5,-.3),point(b,sign*8.5,.89),point(a,sign*8.5,.89),[.27,.32,.23]);if(i%8<3)strip(a,b,sign*8.4,sign*8.62,.91,c.kerb,2)}
 if(i%4===0)strip(a,a+2,-.06,.06,.023,[.77,.79,.72]);
 if(i%9===0){let side=i%18?1:-1,p=point(a,side*9,0);m.box(...p,.22,6,.22,[.25,.23,.15]);m.box(p[0],p[1]+5.85,p[2],1.25,.18,.6,[.93,.91,.70],2)}
 }
 for(let j=0;j<12;j++)for(let k=0;k<2;k++)strip(k*.6,(k+1)*.6,-5.7+j*.95,-4.75+j*.95,.06,(j+k)%2?[.9,.93,.9]:[.06,.07,.08]);
 for(let side of [-1,1]){let p=point(0,side*7.7,0);m.box(...p,.8,6.2,.8,[.16,.19,.23])}let a=point(0,-8,5.8),b=point(0,8,5.8);m.q(a,b,point(0,8,7),point(0,-8,7),c.kerb,2);
 jungleScenery(m,t,point);return m}
const VS=`precision highp float;attribute vec3 p,n,c;attribute float kind;uniform vec3 offset,eye,rt,up,fw;uniform vec2 turn,lens;varying vec3 col,normal,wp;varying float dep,mat;
vec3 rot(vec3 v){return vec3(turn.y*v.x+turn.x*v.z,v.y,-turn.x*v.x+turn.y*v.z);}
void main(){wp=offset+rot(p);normal=rot(n);vec3 d=wp-eye;dep=dot(d,fw);gl_Position=vec4(dot(d,rt)*lens.x,dot(d,up)*lens.y,dep*1.0004-.40008,dep);col=c;mat=kind;}`;
const FS=`precision highp float;
varying vec3 col,normal,wp; varying float dep,mat;
uniform vec3 fog,eye,paint; uniform float dusk;
uniform sampler2D leaf,env,asphalt,bark,ground;
vec3 forest(vec3 d){return texture2D(env,vec2(.5+atan(d.z,d.x)*.15915494,.5-asin(clamp(d.y,-1.,1.))*.31830989)).rgb;}
float hash(vec2 p){p=mod(p,241.);return fract(sin(dot(p,vec2(19.19,72.3)))*4183.17);}
float noise(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
void main(){vec3 N=normalize(normal),V=normalize(eye-wp),L=normalize(vec3(-.44,.82,-.36));float diff=max(dot(N,L),0.);vec3 color=col*(.72+.28*abs(dot(N,L)));
 if(mat>8.5&&mat<9.5){gl_FragColor=vec4(forest(-V)*mix(vec3(.91,1.,.95),vec3(.40,.55,.66),dusk),1.);return;}
 float patches=noise(wp.xz*.27)+.52*noise(wp.xz*.95)+.22*noise(wp.xz*3.5);
 float shade=mix(.77,1.05,smoothstep(.60,1.24,patches));
 if(mat>5.5&&mat<6.5){vec4 plant=texture2D(leaf,col.xy);if(plant.a<.38)discard;color=plant.rgb*vec3(.88,1.03,.93)*col.b*(.90+.2*shade);}
 else if(mat>7.5&&mat<8.5){color=texture2D(ground,wp.xz*.19).rgb*vec3(.73,.83,.67)*shade;}
 else if(mat>6.5&&mat<7.5){vec2 uv=vec2(abs(N.x)>.58?wp.z:wp.x,-wp.y)*vec2(.45,.32);color=texture2D(bark,uv).rgb*vec3(.82,.8,.71)*(.64+.49*diff);}
 else if(mat>3.5&&mat<4.5){vec3 grain=texture2D(asphalt,wp.xz*.27).rgb;color=(grain*.61+vec3(.034,.045,.051))*shade;}
 else if(mat>14.5){color=vec3(.035,.043,.042);}
 else if(mat>9.5){vec3 dir=reflect(-V,N);vec3 refl=texture2D(env,vec2(.5+atan(dir.z,dir.x)*.15915494,.5-asin(clamp(dir.y,-1.,1.))*.31830989),2.7).rgb;float fres=pow(1.-max(0.,dot(N,V)),4.);float glint=pow(max(dot(N,normalize(V+L)),0.),90.);
 if(mat<10.5){color=paint*(.34+.61*diff+.24*max(N.y,0.))*(.75+.35*shade)+refl*(.13+.48*fres)+vec3(.99,.87,.66)*glint;}
 else if(mat<11.5){color=col*.31+refl*(.21+.41*fres)+.28*glint;}
 else if(mat<12.5){color=col*(.50+.55*diff)+.027*fres;}
 else if(mat<13.5){color=col*(.95+.76*diff)+refl*.12+.22*glint;}
 else{color=col*(.38+.66*diff)+mix(vec3(dot(refl,vec3(.21,.72,.07))),refl,.3)*.26+.55*glint;}}
 else if(mat>1.5&&mat<2.5){color=col*1.13;}
 else{color*=shade;}
 color*=mix(vec3(1.04,1.,.94),vec3(.55,.68,.79),dusk);
 gl_FragColor=vec4(mix(color,fog,smoothstep(55.,330.,dep)*.66),mat>14.5?col.r:1.);
}`;
class Renderer{
 constructor(canvas){this.canvas=canvas;const gl=this.gl=canvas.getContext('webgl',{antialias:true,alpha:true,premultipliedAlpha:false});if(!gl)throw Error('WebGL unavailable');function compile(type,src){let o=gl.createShader(type);gl.shaderSource(o,src);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o}
 let prog=this.prog=gl.createProgram();gl.attachShader(prog,compile(gl.VERTEX_SHADER,VS));gl.attachShader(prog,compile(gl.FRAGMENT_SHADER,FS));gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));gl.useProgram(prog);this.attr=['p','n','c','kind'].map(k=>gl.getAttribLocation(prog,k));this.u={};for(let k of ['eye','rt','up','fw','offset','turn','lens','fog','paint','dusk'])this.u[k]=gl.getUniformLocation(prog,k);gl.enable(gl.DEPTH_TEST);gl.clearColor(0,0,0,0);
 this.car=this.upload(detailedCar());this.sky=this.upload(skyShell());
 this.paints=['#c5271f','#f1a232','#3687ac','#ded9c7','#6a4287','#728560'].map(rgb);
 this.ready=Promise.all(Object.entries(sceneTextures).map(([name,url],unit)=>new Promise((resolve,reject)=>{
  const im=new Image();im.onload=()=>{gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.uniform1i(gl.getUniformLocation(prog,name),unit);resolve()};im.onerror=()=>reject(Error('Could not load '+name));im.src=url
 })));
 let shadow=new Mesh();
 for(let j=0;j<24;j++){let a=j*Math.PI/12,b=(j+1)*Math.PI/12;
  function vertex(angle,r,alpha){let u=Math.cos(angle),v=Math.sin(angle);shadow.data.push(Math.sign(u)*Math.pow(Math.abs(u),.65)*1.27*r,.026,Math.sign(v)*Math.pow(Math.abs(v),.65)*2.43*r,0,1,0,alpha,.03,.033,15)}
  for(const [r0,r1,v0,v1] of [[0,.68,.64,.59],[.68,1,.59,0]])for(const [aa,r,val] of [[a,r0,v0],[a,r1,v1],[b,r1,v1],[a,r0,v0],[b,r1,v1],[b,r0,v0]])vertex(aa,r,val)
 }
 this.shadow=this.upload(shadow)}
 upload(mesh){let gl=this.gl,b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,mesh.data instanceof Float32Array?mesh.data:new Float32Array(mesh.data),gl.STATIC_DRAW);return {b,count:mesh.data.length/10}}
 load(t){if(this.world)this.gl.deleteBuffer(this.world.b);this.world=this.upload(worldMesh(t));document.getElementById('stage').style.background='radial-gradient(circle at 78% 22%, #ffe5af 0%, #ffe5af 2.1%, transparent 2.3%),linear-gradient('+t.c.sky[0]+','+t.c.sky[1]+' 64%)'}
 draw(mesh,offset=[0,0,0],tx=0,tz=1){let gl=this.gl;gl.bindBuffer(gl.ARRAY_BUFFER,mesh.b);this.attr.forEach((a,i)=>{gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,i===3?1:3,gl.FLOAT,false,40,i*12)});gl.uniform3fv(this.u.offset,offset);gl.uniform2f(this.u.turn,tx,tz);gl.drawArrays(gl.TRIANGLES,0,mesh.count)}
 frame(r,preview,tm){let gl=this.gl,cv=this.canvas,w=cv.clientWidth,h=cv.clientHeight,k=Math.min(devicePixelRatio||1,2,2560/w,1600/h);if(cv.width!==Math.round(w*k)||cv.height!==Math.round(h*k)){cv.width=Math.round(w*k);cv.height=Math.round(h*k)}gl.viewport(0,0,cv.width,cv.height);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 let t=r.t,p=t.at(r.d),right=[p.tz,0,-p.tx],front=[p.tx,0,p.tz],pos=[p.x+right[0]*r.x,p.y,p.z+right[2]*r.x];const loc=(a,b,c)=>pos.map((v,i)=>v+a*right[i]+b*front[i]+(i===1?c:0));
 let wide=w/h>1.2,eye,aim;if(preview){let phase=Math.sin(tm*.18);eye=loc(4.6+phase*.4,4.9,2.05);aim=loc(wide?1.65:0,wide?-1.65:-.4,wide?.81:.43)}else{eye=loc(-r.vx*.055,-6.7-r.v*.016,2.45+r.v*.006);aim=loc(0,10,1.03)}
 let fw=norm(sub(aim,eye)),rt=norm(cross([0,1,0],fw)),up=norm(cross(fw,rt));for(let [key,val] of Object.entries({eye,fw,rt,up,fog:t.c.fog}))gl.uniform3fv(this.u[key],val);let lens=preview?2.0:r.boost?1.48:1.72;gl.uniform2f(this.u.lens,lens*h/w,lens);gl.uniform1f(this.u.dusk,[.02,.06,.71][t.id]);this.draw(this.sky,eye);this.draw(this.world);
 const car=(d,x,i)=>{let q=t.at(d),off=[q.x+q.tz*x,q.y+.055,q.z-q.tx*x];if(i&&(dot(sub(off,eye),fw)<-3||Math.hypot(...sub(off,eye))>185))return;gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);this.draw(this.shadow,off,q.tx,q.tz);gl.depthMask(true);gl.disable(gl.BLEND);gl.uniform3fv(this.u.paint,this.paints[i]);this.draw(this.car,off,q.tx,q.tz)};for(let a of r.rivals)car(a.d,a.x,a.i+1);car(r.d,r.x,0)
 }}
