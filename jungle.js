'use strict';
// All scenery uses world coordinates. Trees and roots keep a clear margin around the racing line.
function jungleScenery(mesh,track,point){
 let seed=1821+track.id;
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const palette=[['#10543e','#28754b','#519350','#76aa52','#adc568'],['#194d34','#366d37','#54883e','#90a64d','#aabe68'],['#123e37','#195749','#276b51','#41855a','#639769']][track.id].map(rgb);
 const bark=rgb('#685642'),shade=rgb('#423f33'),stone=rgb('#667560'),moss=palette[2];
 function limb(a,b,r1,r2,color){
  const dir=norm(sub(b,a)),u=norm(cross(dir,Math.abs(dir[1])>.85?[1,0,0]:[0,1,0])),v=cross(dir,u);
  function ring(p,r,j){let ang=j*2*Math.PI/5;return p.map((x,k)=>x+r*(u[k]*Math.cos(ang)+v[k]*Math.sin(ang)))}
  for(let j=0;j<5;j++)mesh.q(ring(a,r1,j),ring(b,r2,j),ring(b,r2,j+1),ring(a,r1,j+1),color,7)
 }
 // Cutout foliage cards attach to individual branches in three dimensions.
 function spray(x,y,z,w,h,angle,lean,tile,shade){
  const dx=Math.cos(angle),dz=Math.sin(angle),drift=[-dz*lean,0,dx*lean];
  const uv=[[0,1],[1,1],[1,0],[0,0]];
  const verts=[[-1,0],[1,0],[1,1],[-1,1]].map(([side,top])=>[x+dx*w*side*.5+top*drift[0],y+h*top,z+dz*w*side*.5+top*drift[2]]);
  for(const i of [0,1,2,0,2,3])mesh.data.push(...verts[i],0,1,0,(tile%2+.01+uv[i][0]*.98)*.5,(Math.floor(tile/2)+.01+uv[i][1]*.98)*.5,shade,6)
 }
 function leaves(x,y,z,len,number){let rot=rand()*6;for(let j=0;j<Math.min(number,5);j++)spray(x,y,z,len*1.45,len*(.68+.4*rand()),rot+j*1.39,len*.34,j%3,.74+rand()*.23)}
 function tree(x,y,z,h,palm){
  let base=[x,y,z],fork=[x+(rand()-.5)*.9,y+h*.56,z+(rand()-.5)*.9];
  limb(base,fork,h*.04,h*.023,bark);
  for(let j=0;j<4;j++){let a=j*1.57+rand()*.46,dx=Math.cos(a),dz=Math.sin(a),reach=h*(.12+.15*rand()),tip=[fork[0]+dx*reach,y+h*(.68+.14*rand()),fork[2]+dz*reach];
   limb(fork,tip,h*.021,h*.006,bark);
   for(let k=0;k<3;k++)spray(tip[0]-dx*.45,tip[1]-h*.17,tip[2]-dz*.45,h*(palm?.65:.52),h*(.38+rand()*.2),a+k*1.19,h*(rand()-.36)*.3,(j+k)%3,.65+rand()*.36)
  }
  for(let j=0;j<3;j++){let a=j*2.09+rand();limb([x+Math.cos(a)*h*.09,y-.03,z+Math.sin(a)*h*.09],[x,y+h*.12,z],h*.028,h*.021,bark)}
 }
 const samples=track.points.filter((_,i)=>i%5===0);
 function clear(x,z,r){return !samples.some(p=>(p.x-x)**2+(p.z-z)**2<r*r)}
 for(let s=0;s<track.len;s+=7.3){for(let side of [-1,1]){let p=point(s,(12+rand()*10)*side,-.6),h=7+rand()*10;if(clear(p[0],p[2],10+h*.28))tree(...p,h,rand()<(track.id===0?.62:.3));if(rand()<.56){p=point(s,(9.7+rand()*2)*side,-.16);leaves(...p,1.2+rand()*1.5,7,true)}}}
 for(let i=0;i<330;i++){let x=(rand()-.5)*640,z=(rand()-.5)*620;if(clear(x,z,24)){let h=13+rand()*22;tree(x,-4,z,h,false)}}
 // Mossy terraces and broken temple gateways rise above the canopy.
 for(let i=0;i<(track.id===1?8:4);i++){let s=track.len*(i+.09)/(track.id===1?8:4),p=point(s,(i%2?-1:1)*(21+rand()*6),-.2);if(!clear(p[0],p[2],18))continue;let [x,y,z]=p;
  for(let j=0;j<4;j++){let w=11-j*1.7;mesh.box(x,y+j*1.5,z,w,1.45,w*.82,stone);mesh.box(x,y+j*1.5+1.45,z,w+.16,.18,w*.82+.16,moss)}
  for(let side of [-1,1]){mesh.box(x+side*1.8,y+6,z,1.22,3.9,1.8,stone);mesh.box(x+side*1.8,y+9.6,z,1.7,.53,2.13,moss)}mesh.box(x,y+10.1,z,6,1.1,2.1,stone);leaves(x+2.1,y+11.2,z,1.6,8,true)}
}
