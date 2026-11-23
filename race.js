'use strict';
const circuits=[
 {name:'Emerald Canopy',label:'01 · Emerald Canopy',laps:2,r:110,a:.17,b:.10,m:3,n:5,pace:33,sky:['#4c9891','#ffdf9d'],fog:[.46,.62,.51],kerb:[.16,.91,.89]},
 {name:'Lost Temple',label:'02 · Lost Temple',laps:2,r:145,a:.27,b:.14,m:2,n:5,pace:41,sky:['#68938c','#f9c17e'],fog:[.65,.65,.48],kerb:[1,.42,.18]},
 {name:'Moonvine Pass',label:'03 · Moonvine Pass',laps:3,r:155,a:.19,b:.17,m:3,n:4,pace:47,sky:['#122941','#749692'],fog:[.28,.43,.41],kerb:[.99,.27,.59]}
];
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),mod=(n,m)=>(n%m+m)%m;
function trackFor(id){const c=circuits[id],points=[];let len=0;
 for(let i=0;i<=900;i++){let t=2*Math.PI*i/900,r=c.r*(1+c.a*Math.sin(c.m*t)+c.b*Math.cos(c.n*t+.5));let p={x:r*Math.sin(t)*1.23,z:r*Math.cos(t),y:1.6*Math.sin(2*t)+.7*Math.cos(3*t),s:len};if(i){let q=points[i-1];len+=Math.hypot(p.x-q.x,p.z-q.z);p.s=len}points.push(p)}
 function at(s){let v=mod(s,len),lo=0,hi=900;while(hi-lo>1){let mid=(lo+hi)>>1;if(points[mid].s<=v)lo=mid;else hi=mid}let a=points[lo],b=points[lo+1],ds=b.s-a.s,f=(v-a.s)/ds;return {x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f,z:a.z+(b.z-a.z)*f,tx:(b.x-a.x)/ds,tz:(b.z-a.z)/ds}}
 function curve(s){let a=at(s-4),b=at(s+4);return Math.atan2(b.tx*a.tz-b.tz*a.tx,b.tx*a.tx+b.tz*a.tz)/8}
 return {len,at,curve,points,c,id}}
class Race{
 constructor(track){this.t=track;this.d=0;this.x=1.7;this.v=0;this.vx=0;this.fuel=100;this.time=0;this.cool=0;this.done=false;this.boost=false;this.lastLap=1;this.rivals=Array.from({length:5},(_,i)=>({d:7+i*5,x:(i%2?2.3:-2.3),v:0,i,finish:Infinity}));this.place=6}
 step(k,dt){if(this.done)return;this.time+=dt;let t=this.t,cur=t.curve(this.d),steer=Number(!!k.right)-Number(!!k.left);this.boost=!!(k.boost&&k.gas&&!k.brake&&this.fuel>1&&this.v>5);
 this.fuel=clamp(this.fuel+(this.boost?-25:5)*dt,0,100);let off=Math.abs(this.x)>5.65;this.v=clamp(this.v+dt*((k.gas?17:0)+(this.boost?18:0)-(k.brake?30:0)-1.6-.0038*this.v*this.v-(off?19:0)),0,83);
 this.vx+=(steer*(6+this.v*.11)*Math.min(1,this.v/4)-cur*this.v*this.v*.18-this.vx)*Math.min(1,dt*6);this.x=clamp(this.x+this.vx*dt,-7.8,7.8);if(Math.abs(this.x)>7.4&&this.v>25)this.v-=dt*19;
 this.d+=dt*this.v;this.cool=Math.max(0,this.cool-dt);
 for(let a of this.rivals){let bend=Math.abs(t.curve(a.d+12)),target=(t.c.pace+a.i*.9)*(1-Math.min(.39,bend*6));a.v+=clamp(target-a.v,-20*dt,12*dt);a.d+=a.v*dt;a.x=(a.i%2?2.2:-2.2)+Math.sin(a.d*.017+a.i)*.8;
 let delta=mod(a.d-this.d+t.len/2,t.len)-t.len/2;if(Math.abs(delta)<3.8&&Math.abs(a.x-this.x)<1.75&&!this.cool){this.v=Math.max(4,Math.min(this.v*.78,a.v+1));this.x=clamp(this.x+(this.x>a.x?1:-1)*1.25,-7.8,7.8);this.cool=.9}
 if(a.d>=t.c.laps*t.len&&a.finish===Infinity)a.finish=this.time}
 this.place=1+this.rivals.filter(a=>a.d>this.d).length;if(this.d>=t.len*t.c.laps){this.done=true;this.place=1+this.rivals.filter(a=>a.finish<=this.time).length}
 }
}
