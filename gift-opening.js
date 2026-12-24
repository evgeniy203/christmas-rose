(() => {
  "use strict";
  const clamp = x => Math.max(0, Math.min(1, x));
  const ease = x => { x = clamp(x); return x*x*(3-2*x); };
  const mix = (a,b,t) => a+(b-a)*t;
  const noise = n => { const v=Math.sin(n*127.1+31.7)*43758.5453; return v-Math.floor(v); };

  // Render the box and its moving lid with the same character-based shading as the card.
  window.playGiftOpening = function(origin, finish) {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { finish(); return; }
    const canvas=document.createElement("canvas");
    canvas.id="gift-opening";
    canvas.setAttribute("aria-hidden","true");
    document.body.appendChild(canvas);
    const ctx=canvas.getContext("2d");
    const stage=document.querySelector("#tree-stage");
    let width,height,dpr,cols,rows,depth,cells;
    const cw=8, ch=12;
    function resize() {
      width=innerWidth; height=innerHeight; dpr=Math.min(devicePixelRatio||1,2);
      canvas.width=Math.round(width*dpr); canvas.height=Math.round(height*dpr);
      ctx.setTransform(dpr,0,0,dpr,0,0);
      cols=Math.ceil(width/cw); rows=Math.ceil(height/ch);
      depth=new Float32Array(cols*rows); cells=new Array(cols*rows);
    }
    resize();
    window.addEventListener("resize",resize);
    function put(x,y,z,char,color) {
      const col=Math.round(x/cw), row=Math.round(y/ch);
      if(col<0||col>=cols||row<0||row>=rows) return;
      const k=row*cols+col;
      if(z<depth[k]) return;
      depth[k]=z; cells[k]=[char,color];
    }
    let cx,cy,scale,angle,alpha;
    function project(x,y,z) {
      const c=Math.cos(angle),s=Math.sin(angle);
      const u=x*c-z*s, v=x*s+z*c;
      const f=4/(4-v*.35);
      return [cx+u*scale*f,cy+(y+v*.17)*scale*f,v];
    }
    function point(x,y,z,char,color) {
      const p=project(x,y,z); put(p[0],p[1],p[2],char,color);
    }
    const blue=["#18377d","#2855b8","#467deb","#89b5ff"];
    const silver=["#647897","#a4b8d8","#d4e5ff","#f3f8ff"];
    const glyphs=" .,:;+=*#%@";
    function face(fn,light,isRibbon,seed) {
      for(let j=0;j<=45;j++) for(let i=0;i<=45;i++) {
        const u=i/45,v=j/45, p=fn(u,v);
        const ribbon=isRibbon(u,v);
        const n=noise(seed+i*13+j*157);
        const brightness=clamp(light+(n-.5)*.22);
        const colors=ribbon?silver:blue;
        const color=colors[Math.min(3,Math.floor(brightness*4))];
        const char=glyphs[Math.min(glyphs.length-1,Math.floor((brightness*.72+n*.28)*glyphs.length))];
        if(char!==" ") point(p[0],p[1],p[2],char,color);
      }
    }
    function box(y0,y1,x,z,lid,seed, lift=0, shift=0, tilt=0) {
      function transform(x,y,z) {
        if(!lid) return [x,y,z];
        const c=Math.cos(tilt),s=Math.sin(tilt), yy=y+.65;
        return [x*c-yy*s+shift,x*s+yy*c-.65-lift,z];
      }
      const ribbon=(u)=>Math.abs(u-.5)<.12;
      face((u,v)=>transform(mix(-x,x,u),mix(y0,y1,v),z),.79,(u,v)=>ribbon(u),seed);
      face((u,v)=>transform(mix(-x,x,u),mix(y0,y1,v),-z),.42,(u,v)=>ribbon(u),seed+20);
      face((u,v)=>transform(x,mix(y0,y1,v),mix(-z,z,u)),.58,(u,v)=>ribbon(u),seed+40);
      face((u,v)=>transform(-x,mix(y0,y1,v),mix(-z,z,u)),.47,(u,v)=>ribbon(u),seed+60);
      if(lid) face((u,v)=>transform(mix(-x,x,u),y0,mix(-z,z,v)),.91,
        (u,v)=>ribbon(u)||ribbon(v),seed+80);
      else face((u,v)=>transform(mix(-x,x,u),y0+.16,mix(-z,z,v)),.31,
        ()=>false,seed+80);
      // Keep the corners and rim legible at the character grid resolution.
      function edge(a,b,char,color) {
        for(let i=0;i<=90;i++) {
          const t=i/90, p=transform(mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t));
          const q=project(p[0],p[1],p[2]);
          put(q[0],q[1],q[2]+.035,char,color);
        }
      }
      for(const y of [y0,y1]) {
        edge([-x,y,z],[x,y,z],"=",lid?silver[2]:blue[3]);
        edge([x,y,-z],[x,y,z],":",lid?silver[1]:blue[2]);
      }
      edge([-x,y0,z],[-x,y1,z],"|",blue[3]);
      edge([x,y0,z],[x,y1,z],"|",lid?silver[2]:blue[3]);
      return transform;
    }
    const t0=performance.now(), duration=1950;
    function draw(now) {
      const t=clamp((now-t0)/duration);
      const travel=ease(t/.38), opening=ease((t-.34)/.40);
      const fade=1-ease((t-.78)/.22);
      stage.style.opacity=String(1-ease(t/.32));
      cx=mix(origin.x,width/2,travel);
      cy=mix(origin.y,height*.55,travel);
      scale=mix(Math.max(15,Math.min(origin.width,origin.height)*.52),
        Math.min(width*.23,height*.23,170),travel);
      angle=.64+Math.sin(t*4.5)*.20;
      alpha=fade;
      depth.fill(-Infinity); cells.fill(null);
      box(-.53,.78,.73,.59,false,10);
      const lidTransform=box(-.77,-.51,.81,.66,true,200,opening*.91,opening*1.13,opening*.62);
      // A continuous ribbon on the front remains visible as the lid moves.
      for(let j=0;j<=65;j++) for(let i=0;i<=10;i++) {
        const x=mix(-.115,.115,i/10), y=mix(-.53,.78,j/65);
        const q=project(x,y,.595);
        put(q[0],q[1],q[2]+.06,"#%*+"[(i+j)%4],silver[2+(i%3===0?1:0)]);
      }
      for(let j=0;j<=14;j++) for(let i=0;i<=10;i++) {
        const p=lidTransform(mix(-.115,.115,i/10),mix(-.77,-.51,j/14),.665);
        const q=project(p[0],p[1],p[2]);
        put(q[0],q[1],q[2]+.06,"#%*+"[(i+j)%4],silver[2+(i%3===0?1:0)]);
      }
      // Two loops and a knot rise with the lid.
      for(let side of [-1,1]) for(let k=0;k<110;k++) {
        const a=k/109*Math.PI*2;
        const p=lidTransform(side*(.15+.24*(1-Math.cos(a))),-.82-.20*Math.sin(a),.04*Math.sin(a));
        point(p[0],p[1],p[2],"*#:+."[k%5],silver[2+k%2]);
      }
      const burst=clamp((t-.48)/.52);
      if(burst>0) for(let k=0;k<125;k++) {
        const a=k*2.39996+burst*2, r=(.12+noise(k+5)*1.25)*burst;
        const x=Math.cos(a)*r, z=Math.sin(a)*r*.45;
        const y=-.65-burst*(.7+noise(k+90)*2.3);
        if(noise(k+10)>burst*.60) point(x,y,z,".:*+#"[k%5],silver[2+k%2]);
      }
      ctx.clearRect(0,0,width,height);
      ctx.globalAlpha=alpha;
      ctx.font="bold 13px Consolas, 'Courier New', monospace";
      ctx.textAlign="center"; ctx.textBaseline="middle";
      for(let k=0;k<cells.length;k++) if(cells[k]) {
        const [char,color]=cells[k]; ctx.fillStyle=color;
        ctx.fillText(char,(k%cols)*cw,Math.floor(k/cols)*ch);
      }
      ctx.globalAlpha=1;
      if(t<1) requestAnimationFrame(draw);
      else {
        window.removeEventListener("resize",resize);
        canvas.remove(); finish();
      }
    }
    requestAnimationFrame(draw);
  };
})();


