"use strict";
// Текст письма можно изменить здесь.
const LETTER_TEXT = "С наступающим!\n\nМне показалось что дарить подарок в тг было бы скучновато, хотя наверное и его тоже подарю) поэтому я решил немного заморочится и создать этот сайтик\n\nЯ рад, что мы познакомились, мне действительно нравится проводить с тобой время, общаться и узнавать тебя поближе\n\nЖду когда погуляем уже) Пусть праздники пройдут уютно и с отличным настроением\n\nЖеня";
// Rose surface adapted from Nzsqh/Ascii-3D-Python (MIT).
const canvas=document.querySelector("#canvas"),ctx=canvas.getContext("2d");
const button=document.querySelector("#art");
const C=160,R=75,W=1280,H=825,dx=8,dy=11;
const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
const grid=new Array(C*R),zbuf=new Float32Array(C*R);
const ramp=" .,:;-~=+*#%@";
const clamp=x=>Math.max(0,Math.min(1,x));
const smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
const rand=n=>{const a=Math.sin(n*127.1+311.7)*43758.5453;return a-Math.floor(a)};
let phase=0,start=0,turn=0,last=0;
function put(x,y,c,color,z=0){
  x=Math.round(x);y=Math.round(y);
  if(x<0||x>=C||y<0||y>=R)return;
  const k=y*C+x;
  if(z<zbuf[k])return;
  zbuf[k]=z;grid[k]=[c,color];
}
function rosePoint(x,th){
  const phi=Math.PI/2*Math.exp(-th/(8*Math.PI));
  const X=1-.5*((5/4)*(1-(((3.6*th%(2*Math.PI))+2*Math.PI)%(2*Math.PI))/Math.PI)**2-1/4)**2;
  const y=1.95653*x*x*(1.27689*x-1)**2*Math.sin(phi);
  const r=X*(x*Math.sin(phi)+y*Math.cos(phi));
  const h=X*(x*Math.cos(phi)-y*Math.sin(phi));
  return [r*Math.sin(th),h-.45,r*Math.cos(th)];
}
const rose=[];
for(let j=0;j<1300;j++)for(let i=0;i<40;i++){
  const th=-2*Math.PI+j/1299*17*Math.PI,x=i/39;
  const p=rosePoint(x,th),a=rosePoint(x+.0001,th),b=rosePoint(x,th+.0001);
  const u=a.map((v,k)=>v-p[k]),v=b.map((q,k)=>q-p[k]);
  const n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
  const l=Math.hypot(...n)||1;
  rose.push({p,n:n.map(q=>q/l),x,j});
}
function envelope(open,t){
  const L=25,U=135,T=19,B=55;
  for(let y=T;y<=B;y++)for(let x=L;x<=U;x++){
    const u=(x-L)/(U-L),v=(y-T)/(B-T);
    const top=.59*(1-Math.abs(2*u-1))*(1-open);
    const bottom=1-.47*(1-Math.abs(2*u-1));
    const n=rand(x+y*C);
    let lum=.38+.12*n;
    if(v<top)lum=.69+.19*n;
    else if(v>bottom)lum=.48+.13*n;
    if(Math.abs(v-bottom)<.026||Math.abs(v-top)<.025)lum=.9;
    let c=ramp[Math.min(ramp.length-1,Math.floor(lum*ramp.length))];
    let col=lum>.78?"#e3e3e3":lum>.55?"#a9a9a9":"#777";
    if(x===L||x===U||y===T||y===B){
      c=y===T||y===B?"=":"|";col="#ddd";
    }
    if((x===L+1||x===U-1||y===T+1||y===B-1)&&n>.35){c=".";col="#aaa";}
    put(x,y,c,col,0);
  }
  if(open<.75){
    const scale=1-open*.9+Math.sin(t*2)*.012;
    for(let y=23;y<50;y++)for(let x=56;x<104;x++){
      const a=(x-80)/(17*scale),b=-(y-35.6)/(9.7*scale);
      if((a*a+b*b-1)**3-a*a*b**3<=0){
        const n=rand(x*61+y*7);
        put(x,y,n>.85?"♥":n>.5?"#":"@",n>.72?"#ffb0ca":"#ec5788",2);
      }
    }
  }
}
function flower(t,grow){
  const hx=80,hy=29;
  for(let y=38;y<=64;y++){
    if((64-y)/26>grow)continue;
    const x=80+1.7*Math.sin((y-38)/8);
    put(x,y,"|","#6dba80",1);put(x+1,y,":","#397b50",1);
  }
  for(const [yb,side] of [[48,-1],[55,1]])for(let k=0;k<20;k++)for(let w=-3;w<=3;w++){
    if(k/20>grow)continue;
    const x=80+side*k*.95,y=yb-k*.42+w*Math.sin(Math.PI*k/20)*.65;
    put(x,y,w===0?"-":side>0?"/":"\\",w===0?"#8ad49a":"#47945d",2);
  }
  const a=(reduced?0:t*.30)+turn,ca=Math.cos(a),sa=Math.sin(a);
  const ct=Math.cos(.96),st=Math.sin(.96);
  for(const q of rose){
    if(q.j<1300*(1-grow))continue;
    const [x,y,z]=q.p;
    const xx=x*ca+z*sa,zz=-x*sa+z*ca;
    const yy=y*ct-zz*st,zzz=y*st+zz*ct;
    const [nx,ny,nz]=q.n;
    const nx2=nx*ca+nz*sa, nz0=-nx*sa+nz*ca;
    const ny2=ny*ct-nz0*st,nz2=ny*st+nz0*ct;
    const light=Math.abs(-.42*nx2+.67*ny2+.61*nz2);
    const lum=clamp(.09+.68*light**1.5+.3*q.x**6);
    const scale=41*(.45+.55*grow)*6/(6-zzz);
    const px=hx+xx*scale*1.35,py=hy-yy*scale*.83;
    const color=lum>.78?"#ffc0d5":lum>.55?"#ff82ac":lum>.34?"#d94d80":"#953454";
    put(px,py,ramp[Math.min(ramp.length-1,Math.floor(lum*ramp.length))],color,zzz+4);
  }
  const seams=[];
  for(let y=1;y<R-1;y++)for(let x=1;x<C-1;x++){
    const k=y*C+x;if(zbuf[k]<3)continue;
    if([k-1,k+1,k-C,k+C].some(j=>zbuf[j]-zbuf[k]>.11))seams.push(k);
  }
  for(const k of seams)grid[k]=[".","#9d3d63"];
  if(grow===1)placeLetter(hx,hy,ca,sa,ct,st);
}
button.addEventListener("click",()=>{
  if(phase!==0)return;
  phase=1;start=performance.now();
  button.setAttribute("aria-label","Роза");
});
let dragging=false,previous=0,moved=false;
button.addEventListener("pointerdown",e=>{dragging=true;previous=e.clientX;moved=false;});
window.addEventListener("pointermove",e=>{
  if(!dragging)return;
  const d=e.clientX-previous;previous=e.clientX;
  if(Math.abs(d)>1){moved=true;if(phase===2)turn+=d*.012;}
});
window.addEventListener("pointerup",()=>{dragging=false;});
button.addEventListener("click",e=>{if(moved){e.stopImmediatePropagation();moved=false;}},true);
function draw(ms){
  requestAnimationFrame(draw);
  if(ms-last<33)return;last=ms;

  const dpr=Math.min(devicePixelRatio||1,2);
  const w=Math.round(canvas.clientWidth*dpr),h=Math.round(canvas.clientHeight*dpr);
  if(!w||!h)return;
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
  ctx.setTransform(w/W,0,0,h/H,0,0);
  ctx.clearRect(0,0,W,H);
  grid.fill(null);zbuf.fill(-1e5);
  const t=ms/1000,elapsed=(ms-start)/1000;
  if(phase===0)envelope(0,reduced?0:t);
  else if(phase===1){
    const p=reduced?1:smooth(elapsed/1.5);
    envelope(p,t);
    if(p>.55)flower(t,(p-.55)/.45);
    if(p===1){phase=2;letterBorn=ms;}
  }else flower(t,1);
  if(phase===2){
    paintLetter();
    if(!message.open&&(reduced||ms-letterBorn>900)){
      letter.hidden=false;paintGuide(t);
    }
  }
  ctx.font="bold 10px Consolas, 'Courier New', monospace";
  ctx.textAlign="center";ctx.textBaseline="middle";
  for(let y=0;y<R;y++)for(let x=0;x<C;x++){
    const cell=grid[y*C+x];if(!cell)continue;
    ctx.fillStyle=cell[1];ctx.fillText(cell[0],(x+.5)*dx,(y+.5)*dy);
  }
}
requestAnimationFrame(draw);



let letterProjection=null,letterBorn=0,dissolveStart=0;


function placeLetter(hx,hy,ca,sa,ct,st){
  function project(u,v,back=0){
    const bow=.065*Math.sin(Math.PI*u)*Math.sin(Math.PI*v);
    const curl=.055*((2*u-1)**4+(2*v-1)**4);
    const x=.68+(u-.5)*.58+(v-.5)*.12;
    const y=.10+(u-.5)*.24-(v-.5)*.30+bow+curl-back;
    const z=.08-(u-.5)*.14+(v-.5)*.31;
    const xx=x*ca+z*sa,zz=-x*sa+z*ca;
    const yy=y*ct-zz*st,zzz=y*st+zz*ct;
    const scale=41*6/(6-zzz);
    return [(hx+xx*scale*1.35+.5)*dx,(hy-yy*scale*.83+.5)*dy,zzz+4];
  }
  letterProjection=project;
  const corners=[project(0,0),project(1,0),project(1,1),project(0,1)];
  const xs=corners.map(p=>p[0]/W),ys=corners.map(p=>p[1]/H);
  const left=Math.min(...xs),top=Math.min(...ys);
  const width=Math.max(.001,Math.max(...xs)-left);
  const height=Math.max(.001,Math.max(...ys)-top);
  Object.assign(letter.style,{
    left:(left*100)+"%",top:(top*100)+"%",
    width:(width*100)+"%",height:(height*100)+"%",
    clipPath:"polygon("+corners.map(p=>((p[0]/W-left)/width*100)+"% "+((p[1]/H-top)/height*100)+"%").join(",")+")"
  });
}

function paintLetter(){
  if(!letterProjection)return;
  const project=letterProjection,slash=String.fromCharCode(92);
  const lines=[".-------------------.","|"+slash+"                 /|",
    "| "+slash+"               / |","|  "+slash+"             /  |",
    "|   "+slash+"     <3    /   |","|    "+slash+"         /    |",
    "|     "+slash+"       /     |","|-------------------|","'-------------------'"];
  const cells=new Map();
  function sample(u,v,back,edge){
    const age=last-letterBorn;
    const reveal=reduced?1:clamp(age/900);
    const order=clamp(u*.55+v*.3+rand(Math.floor(u*21)+Math.floor(v*9)*31)*.15);
    if(order>reveal)return;
    if(message.open){
      const gone=reduced?1:clamp((last-dissolveStart)/620);
      if(order<gone)return;
    }
    const p=project(u,v,back);
    const x=Math.floor(p[0]/dx),y=Math.floor(p[1]/dy);
    if(x<0||x>=C||y<0||y>=R)return;
    const k=y*C+x;
    if(zbuf[k]>p[2]+.025)return;
    const old=cells.get(k);
    if(old&&old.z>p[2])return;
    const col=Math.min(20,Math.floor(u*21)),row=Math.min(8,Math.floor(v*9));
    const ch=lines[row][col]||" ";
    const seed=x+y*C;
    const pulse=reduced?1:(Math.sin(last*.0038+rand(seed+17)*Math.PI*2)+1)/2;
    let glyph=ch;
    if(edge)glyph=pulse>.5?"=":":";
    else if(ch===" ")glyph=" ";
    else if(!reduced&&Math.sin(last*.012+seed*2.7)>.9&&ch==="-")glyph="=";
    const color=pulse>.72?"#ffffff":pulse>.32?"#eeeeee":"#cccccc";
    cells.set(k,{z:p[2],glyph,color});
  }
  // Sample the thickness first, then the curved paper surface.
  for(let i=0;i<240;i++){
    const t=i/240;
    for(let b=0;b<=4;b++)for(const [u,v] of [[t,0],[t,1],[0,t],[1,t]])
      sample(u,v,b*.00625,true);
  }
  for(let j=0;j<90;j++)for(let i=0;i<210;i++)
    sample((i+.5)/210,(j+.5)/90,0,false);
  for(const [k,c] of cells){
    // Empty cells cut a small gap in the petals behind the paper.
    grid[k]=[c.glyph,c.color];
  }
}



const letter=document.querySelector("#letter"),message=document.querySelector("#message");
const printed=document.querySelector("#printed");
let typing=0,typed=0,lines=[],width=0,paperTimer=0;
function wrapLetter(text,limit){
  const result=[];
  for(const paragraph of text.split("\n")){
    if(!paragraph){result.push("");continue;}
    let line="";
    for(const word of paragraph.split(" ")){
      if(line&&Array.from(line+" "+word).length>limit){result.push(line);line="";}
      line+=(line?" ":"")+word;
    }
    result.push(line);
  }
  return result;
}
function renderPaper(){
  const slash=String.fromCharCode(92),inner=width+4;
  const tick=Math.floor(performance.now()/180);
  const rim=Array(inner).fill("-");
  rim[(tick*3)%inner]="=";
  rim[(tick*3+1)%inner]=".";
  const top="+"+rim.join("")+"+";
  const bottom="+"+rim.slice().reverse().join("")+"+";
  const rows=[top,"|"+(" .".repeat(Math.ceil(inner/2))).slice(0,inner)+"|"];
  let count=0;
  for(const line of lines){
    const chars=Array.from(line),shown=[];
    for(const ch of chars){shown.push(count<typed?ch:count===typed?"_":" ");count++;}
    // Paragraph and line breaks also consume a typing step.
    count++;
    const content=shown.join("");
    rows.push("|  "+content+" ".repeat(Math.max(0,width-shown.length))+"  |");
  }
  rows.push("|"+(" .".repeat(Math.ceil(inner/2))).slice(0,inner)+"|",bottom);
  printed.textContent=rows.join("\n");
}
function paintGuide(t){
  if(!letterProjection||reduced)return;
  const center=letterProjection(.5,.5),candidates=[];
  // Pick an exposed point on the paper's perimeter.
  for(let i=1;i<10;i++){
    const f=i/10;
    for(const [u,v] of [[f,0],[f,1],[0,f],[1,f]]){
      const p=letterProjection(u,v);
      const gx=Math.floor(p[0]/dx),gy=Math.floor(p[1]/dy);
      if(gx<3||gx>=C-3||gy<3||gy>=R-3||zbuf[gy*C+gx]>p[2]+.025)continue;
      const score=Math.hypot(p[0]-W/2,p[1]-H*.4);
      candidates.push({p,score});
    }
  }
  if(!candidates.length)return;
  candidates.sort((a,b)=>b.score-a.score);
  const p=candidates[Math.min(candidates.length-1,Math.floor((1+Math.sin(t*1.8))*1.5))].p;
  let vx=(p[0]-center[0])/dx,vy=(p[1]-center[1])/dy;
  const len=Math.hypot(vx,vy)||1;vx/=len;vy/=len;
  const pulse=(1+Math.sin(t*5))/2,dist=2.5+2*pulse;
  const x=Math.round(p[0]/dx+vx*dist),y=Math.round(p[1]/dy+vy*dist);
  const sx=Math.abs(vx)>.42?Math.sign(vx):0,sy=Math.abs(vy)>.65?Math.sign(vy):0;
  const head=sy===0?(sx>0?"<":">"):sx===0?(sy>0?"^":"v"):
    sx===sy?String.fromCharCode(92):"/";
  const color=pulse>.4?"#ffffff":"#bbbbbb";
  function stroke(ax,ay,bx,by){
    const dx=bx-ax,dy=by-ay,n=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))*2));
    const ch=Math.abs(dy)<Math.abs(dx)*.45?"-":Math.abs(dx)<Math.abs(dy)*.45?"|":
      dx*dy>0?String.fromCharCode(92):"/";
    for(let i=0;i<=n;i++)put(ax+dx*i/n,ay+dy*i/n,ch,color,101);
  }
  const length=8+2*pulse,headSize=2+ .5*pulse;
  stroke(x,y,x+vx*length,y+vy*length);
  stroke(x,y,x+vx*headSize-vy*1.6,y+vy*headSize+vx*1.6);
  stroke(x,y,x+vx*headSize+vy*1.6,y+vy*headSize-vx*1.6);
}
const particles=document.createElement("canvas");
particles.id="particles";particles.setAttribute("aria-hidden","true");
message.appendChild(particles);
const particleCtx=particles.getContext("2d");
let flight=0;
function startTyping(){
  const total=lines.reduce((n,l)=>n+Array.from(l).length+1,0);
  if(reduced){typed=total;renderPaper();return;}
  typing=setInterval(()=>{
    typed++;renderPaper();
    if(typed>=total)clearInterval(typing);
  },32);
}
function assemblePaper(origin,reverse=false){
  const target=printed.getBoundingClientRect(),style=getComputedStyle(printed);
  const font=style.fontSize+" "+style.fontFamily,lh=parseFloat(style.lineHeight);
  particleCtx.font=font;
  const cw=particleCtx.measureText("M").width;
  const rows=printed.textContent.split("\n"),bits=[];
  const angle=-8*Math.PI/180,cos=Math.cos(angle),sin=Math.sin(angle);
  const cx=origin.left+origin.width/2,cy=origin.top+origin.height/2;
  const tx=target.left+target.width/2,ty=target.top+target.height/2;
  rows.forEach((row,j)=>Array.from(row).forEach((ch,i)=>{
    if(ch===" "||ch==="_")return;
    const lx=(i+.5)*cw-printed.offsetWidth/2,ly=(j+.5)*lh-printed.offsetHeight/2;
    const n=i+j*67;
    bits.push({ch,x:tx+lx*cos-ly*sin,y:ty+lx*sin+ly*cos,
      ox:origin.left+rand(n+2)*origin.width,
      oy:origin.top+rand(n+9)*origin.height,
      delay:rand(n+77)*.09+rand(n+4)*.04});
  }));
  const dpr=Math.min(devicePixelRatio||1,2),w=innerWidth,h=innerHeight;
  particles.width=w*dpr;particles.height=h*dpr;
  particleCtx.setTransform(dpr,0,0,dpr,0,0);
  particleCtx.font=font;particleCtx.textAlign="center";particleCtx.textBaseline="middle";
  const begin=performance.now(),duration=2100;
  const frame=canvas.getBoundingClientRect();
  const rx=frame.width*.34,ry=frame.height*.31;
  const centerX=frame.left+frame.width*.5;
  const centerY=frame.top+frame.height*(29.5*dy/H);
  // One clockwise orbit around the bloom, then a curved approach to the paper.
  const curve=(u,x0,y0,x3,y3,offset=0)=>{
    const theta=Math.atan2((y0-centerY)/ry,(x0-centerX)/rx);
    const initial=Math.hypot((x0-centerX)/rx,(y0-centerY)/ry);
    const orbitPart=.72;
    if(u<=orbitPart){
      const f=u/orbitPart,a=theta+f*Math.PI*2;
      const settle=smooth(f/.16),radius=initial+(1-initial)*settle;
      const r=radius+offset/Math.max(30,rx)*Math.sin(Math.PI*f);
      return [centerX+rx*r*Math.cos(a),centerY+ry*r*Math.sin(a)];
    }
    const f=smooth((u-orbitPart)/(1-orbitPart)),g=1-f;
    const ax=centerX+rx*Math.cos(theta),ay=centerY+ry*Math.sin(theta);
    const bx=ax-Math.sin(theta)*rx*.32,by=ay+Math.cos(theta)*ry*.32;
    return [g*g*ax+2*g*f*bx+f*f*x3,
      g*g*ay+2*g*f*by+f*f*y3+Math.sin(Math.PI*f)*offset*.3];
  };
  const streaks=Array.from({length:220},(_,i)=>({
    delay:rand(i+42)*.24,offset:(rand(i+93)-.5)*2,
    phase:rand(i+19)*Math.PI*2,life:.58+rand(i+60)*.22
  }));
  function animate(now){
    const raw=clamp((now-begin)/duration),elapsed=reverse?1-raw:raw;
    particleCtx.clearRect(0,0,w,h);
    // Short ASCII trails travel through the same current.
    for(const q of streaks){
      const u=clamp((elapsed-q.delay)/q.life);
      if(u<=0||u>=1)continue;
      const envelope=Math.sin(Math.PI*u);
      const spread=18+30*envelope;
      for(let tail=3;tail>=0;tail--){
        const v=clamp(u-tail*.013);
        const off=q.offset*spread+Math.sin(v*7+q.phase)*5*envelope;
        const [x,y]=curve(v,cx,cy,tx,ty,off);
        particleCtx.globalAlpha=envelope*(1-tail/4)*.8;
        particleCtx.fillStyle="#ffffff";
        particleCtx.fillText(tail===0?"+":tail===1?"-":".",x,y);
      }
    }
    for(const bit of bits){
      const u=clamp((elapsed-bit.delay)/.87);
      if(u<=0)continue;
      const [x,y]=curve(smooth(u),bit.ox,bit.oy,bit.x,bit.y,
        Math.sin(Math.PI*u)*Math.sin(bit.ox*.08+u*9)*8);
      particleCtx.globalAlpha=.72+.28*Math.sin(u*8+bit.ox)**2;
      particleCtx.fillStyle="#ffffff";
      particleCtx.fillText(bit.ch,x,y);
    }
    particleCtx.globalAlpha=1;
    if(raw<1&&message.open)flight=requestAnimationFrame(animate);
    else{
      particleCtx.clearRect(0,0,w,h);
      if(reverse){message.close();}else{message.classList.remove("assembling");startTyping();}
    }
  }
  flight=requestAnimationFrame(animate);
}
letter.addEventListener("click",()=>{
  clearInterval(typing);clearInterval(paperTimer);cancelAnimationFrame(flight);
  const origin=letter.getBoundingClientRect();
  dissolveStart=performance.now();
  width=Math.max(20,Math.min(48,Math.floor((innerWidth-48)/9)-6));
  lines=wrapLetter(LETTER_TEXT,width);
  typed=0;renderPaper();
  if(!reduced)message.classList.add("assembling");
  message.showModal();
  clearInterval(paperTimer);
  if(!reduced)paperTimer=setInterval(renderPaper,180);
  if(reduced)startTyping();else assemblePaper(origin);
});
let returning=false;
function returnLetter(){
  if(returning)return;
  if(reduced){message.close();return;}
  returning=true;
  clearInterval(typing);clearInterval(paperTimer);cancelAnimationFrame(flight);
  const origin=letter.getBoundingClientRect();
  message.classList.add("assembling");
  assemblePaper(origin,true);
}
document.querySelector("#close").addEventListener("click",returnLetter);
message.addEventListener("cancel",e=>{e.preventDefault();returnLetter();});
message.addEventListener("close",()=>{
  returning=false;
  clearInterval(typing);clearInterval(paperTimer);cancelAnimationFrame(flight);
  message.classList.remove("assembling");
  letterBorn=performance.now();letter.hidden=true;
});
message.addEventListener("click",e=>{if(e.target===message)returnLetter();});


















/* Interactive ASCII sparks. */
if(!reduced){
  const sparksCanvas=document.createElement("canvas");
  sparksCanvas.id="cursor-sparks";sparksCanvas.setAttribute("aria-hidden","true");
  document.body.appendChild(sparksCanvas);
  const sc=sparksCanvas.getContext("2d"),sparks=[];
  function scatterSparks(x,y,amount){
    for(let i=0;i<amount;i++){
      const a=Math.random()*Math.PI*2,speed=12+Math.random()*46;
      sparks.push({x,y,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed-16,
        born:performance.now(),life:380+Math.random()*460,
        ch:".:+*"[Math.floor(Math.random()*4)]});
    }
    if(sparks.length>180)sparks.splice(0,sparks.length-180);
  }
  let px=-100,py=-100;
  window.addEventListener("pointermove",e=>{
    if(e.pointerType==="touch"&&e.buttons===0)return;
    if(Math.hypot(e.clientX-px,e.clientY-py)<7)return;
    px=e.clientX;py=e.clientY;scatterSparks(px,py,2);
  });
  window.addEventListener("pointerdown",e=>scatterSparks(e.clientX,e.clientY,14));
  let prev=performance.now();
  function drawSparks(now){
    requestAnimationFrame(drawSparks);
    const w=innerWidth,h=innerHeight,dpr=Math.min(devicePixelRatio||1,2);
    if(sparksCanvas.width!==Math.round(w*dpr)||sparksCanvas.height!==Math.round(h*dpr)){
      sparksCanvas.width=Math.round(w*dpr);sparksCanvas.height=Math.round(h*dpr);
    }
    const dt=Math.min(.04,(now-prev)/1000);prev=now;
    sc.setTransform(dpr,0,0,dpr,0,0);sc.clearRect(0,0,w,h);
    sc.font="bold 13px Consolas, monospace";sc.textAlign="center";
    for(let i=sparks.length-1;i>=0;i--){
      const p=sparks[i],age=(now-p.born)/p.life;
      if(age>=1){sparks.splice(i,1);continue;}
      p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=1-dt*2;p.vy+=dt*12;
      sc.globalAlpha=(1-age)**1.4;
      sc.fillStyle=age<.3?"#fff":"#ff9ac1";sc.fillText(p.ch,p.x,p.y);
    }
    sc.globalAlpha=1;
  }
  requestAnimationFrame(drawSparks);
}



