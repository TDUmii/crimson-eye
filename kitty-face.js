/* The concept is baked to colored glyph cells at build time. Every visible
   face cell is text; the surviving eye is the shared spherical ASCII engine. */
(() => {
  "use strict";
  const data=window.CRIMSON_KITTY_CELLS;
  const COLS=168,ROWS=74,CW=6,CH=9,W=COLS*CW,H=ROWS*CH;
  const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
  const hash=(x,y)=>{let n=Math.imul(x+31,374761393)+Math.imul(y+71,668265263);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295;};
  const plate=document.createElement("canvas"),pc=plate.getContext("2d");
  const deep=document.createElement("canvas"),dc=deep.getContext("2d");
  const shallow=document.createElement("canvas"),sc=shallow.getContext("2d");
  const moving=[],blocks=[],glyphAtlas=document.createElement("canvas"),gc=glyphAtlas.getContext("2d");
  const ATLAS_COLS=64,BW=CW*3,BH=CH*2;
  for(const surface of [plate,deep,shallow]) {surface.width=W*2;surface.height=H*2;}
  for(const context of [pc,dc,sc]) {
    context.scale(2,2);context.font='bold 9px Consolas,"Courier New",monospace';context.textBaseline="top";
  }
  const left={x:302,y:339,rx:133,ry:91,angle:.18};
  const right={x:686,y:342,rx:132,ry:63,angle:-.139};
  function radius(x,y,eye) {
    const dx=x-eye.x,dy=y-eye.y,c=Math.cos(eye.angle),s=Math.sin(eye.angle);
    return Math.hypot((dx*c+dy*s)/eye.rx,(-dx*s+dy*c)/eye.ry);
  }
  const ease=value=>{const k=clamp(value);return k*k*(3-2*k);};
  function motionCell(c,r,p) {
    const x=(c+.5)*CW,y=(r+.5)*CH;
    const mouth=ease((y-430)/32)*ease((610-y)/34)*ease((x-213)/48)*ease((858-x)/48);
    const cheek=ease((y-359)/28)*ease((461-y)/28)*ease((Math.abs(x-504)-174)/50)*ease((344-Math.abs(x-504))/42);
    const red=data.cells[p+1]>data.cells[p+2]*1.8&&data.cells[p+1]>data.cells[p+3]*1.4;
    const wound=red&&y>112&&y<600&&x>180&&x<875&&!(x>560&&y<274);
    if(mouth<.005&&cheek<.005&&!wound)return null;
    return {c,r,x:c*CW,y:r*CH,mouth,cheek,red:wound,seed:hash(c,r)};
  }
  function build() {
    if(!data||data.columns!==COLS||data.rows!==ROWS||data.cells.length!==COLS*ROWS*4)throw new Error("Dữ liệu glyph Hello Kitty không hợp lệ.");
    for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++) {
      const p=(r*COLS+c)*4,x=(c+.5)*CW,y=(r+.5)*CH;
      if(radius(x,y,right)<1.035||radius(x,y,left)<1.025)continue;
      const char=data.ramp[data.cells[p]];
      if(!char||char===" ")continue;
      const animated=motionCell(c,r,p);
      if(animated) {moving.push({...animated,p,char});continue;}
      pc.fillStyle=`rgb(${data.cells[p+1]},${data.cells[p+2]},${data.cells[p+3]})`;
      pc.fillText(char,c*CW,r*CH+.1);
    }
    // Small 3 x 2 glyph groups keep the mouth animation cheap. Every atlas tile
    // is built from text, while damaged red glyphs can change individually.
    const groups=new Map();
    for(const cell of moving) {
      const col=Math.floor(cell.c/3),row=Math.floor(cell.r/2),key=col+","+row;
      if(!groups.has(key))groups.set(key,{x:col*BW,y:row*BH,mouth:0,cheek:0,cells:[]});
      const block=groups.get(key);block.cells.push(cell);block.mouth+=cell.mouth;block.cheek+=cell.cheek;
    }
    blocks.push(...groups.values());
    glyphAtlas.width=ATLAS_COLS*BW*2;glyphAtlas.height=Math.ceil(blocks.length/ATLAS_COLS)*BH*2;
    gc.scale(2,2);gc.font='bold 9px Consolas,"Courier New",monospace';gc.textBaseline="top";
    blocks.forEach((block,i)=>{
      block.tile=i;block.mouth/=block.cells.length;block.cheek/=block.cells.length;
      for(const cell of block.cells) {
        const {p,char}=cell;
        gc.fillStyle=`rgb(${data.cells[p+1]},${data.cells[p+2]},${data.cells[p+3]})`;
        gc.fillText(char,(i%ATLAS_COLS)*BW+cell.x-block.x,Math.floor(i/ATLAS_COLS)*BH+cell.y-block.y+.1);
      }
    });
    window.crimsonKittyInfo.movingGlyphs=moving.length;
    window.crimsonKittyInfo.movingGlyphGroups=blocks.length;
    for(const [context,depth] of [[dc,true],[sc,false]]) {
      for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++) {
        const x=(c+.5)*CW,y=(r+.5)*CH,rad=radius(x,y,left);
        if(rad>1.075)continue;
        // An offset inner vanishing point reveals a steep concave wall; no
        // highlight, texture, or pupil is allowed on the bottomless center.
        const inner=Math.hypot((x-left.x-13)/left.rx,(y-left.y-10)/left.ry);
        const angle=Math.atan2((y-left.y)/left.ry,(x-left.x)/left.rx);
        const rough=.79+.21*hash(c,r),light=.46+.54*clamp(.5-.5*Math.cos(angle+.5));
        const lip=Math.exp(-(((rad-.995)/.033)**2));
        const wall=clamp((inner-.50)/.50)**(depth?1.8:.7)*clamp((1.03-rad)/.07);
        const folds=(.70+.30*Math.sin(angle*11+Math.log(Math.max(.12,inner))*12)**2);
        const value=clamp(lip*.60+wall*(depth?.55:.75)*light*rough*folds);
        if(value<.014||inner<(depth?.51:.35))continue;
        const glyph=data.ramp[clamp(Math.round(value*(data.ramp.length-1)*1.5),1,data.ramp.length-1)];
        context.fillStyle=`rgb(${Math.round(value*240)},${Math.round(value*32)},${Math.round(value*44)})`;
        context.fillText(glyph,c*CW,r*CH+.1);
      }
    }
  }
  window.kittyFaceReady=Promise.resolve().then(build);
  window.renderKittyFace=(ctx,eyeLayer,state)=>{
    const {W:width=W,H:height=H,depth=true,t=0,reduced=false,glitch=false}=state;
    ctx.save();ctx.scale(width/W,height/H);ctx.imageSmoothingEnabled=false;
    ctx.fillStyle="#000";ctx.fillRect(0,0,W,H);
    ctx.drawImage(plate,0,0,W,H);
    const breath=reduced?0:Math.sin(t*.87),gape=reduced?0:.075*(.5+.5*Math.sin(t*.83-1.1));
    const phase=(t+1.1)%5.8,twitch=reduced||phase>.24?0:Math.sin(phase/.24*Math.PI)**3;
    const curl=reduced?0:Math.sin(t*.53)**2,step=Math.floor(t*8);
    ctx.font='bold 9px Consolas,"Courier New",monospace';ctx.textBaseline="top";
    for(const block of blocks) {
      const side=block.x<504?-1:1,corner=clamp(Math.abs(block.x-504)/280),tile=block.tile;
      const dx=reduced?0:side*(block.mouth*breath*1.3+block.cheek*breath*.7)+block.cheek*twitch*(side>0?2.4:-.5);
      const dy=reduced?0:block.mouth*((block.y-505)*gape-3.1*corner*curl)+block.cheek*(Math.sin(t*1.37+side)*1.2+twitch*(side<0?2.1:-.7));
      ctx.drawImage(glyphAtlas,(tile%ATLAS_COLS)*BW*2,Math.floor(tile/ATLAS_COLS)*BH*2,BW*2,BH*2,block.x+dx,block.y+dy,BW,BH);
      if(!reduced&&glitch)for(const cell of block.cells) {
        if(!cell.red||hash(cell.c+step,cell.r)<=.967)continue;
        const {p}=cell,glyph=data.ramp[1+(data.cells[p]+3+Math.floor(cell.seed*7))%(data.ramp.length-1)];
        ctx.fillStyle="#000";ctx.fillRect(cell.x+dx,cell.y+dy,CW,CH);
        ctx.fillStyle=`rgb(${data.cells[p+1]},${data.cells[p+2]},${data.cells[p+3]})`;
        ctx.fillText(glyph,cell.x+dx,cell.y+dy+.1);
      }
    }
    ctx.drawImage(depth?deep:shallow,0,0,W,H);
    // The old engine supplies the eyeball, iris, pupil, veins, lid and corneal
    // parallax. Correct its fixed diagonal before fitting the reference socket.
    ctx.save();ctx.translate(right.x,right.y);ctx.rotate(right.angle);
    ctx.beginPath();ctx.ellipse(0,0,right.rx,right.ry,0,0,Math.PI*2);ctx.clip();
    ctx.rotate(-Math.atan2(.20,.97));
    ctx.drawImage(eyeLayer,0,0,eyeLayer.width,eyeLayer.height,-180,-119,360,238);
    ctx.restore();
    ctx.restore();
  };
  window.crimsonKittyInfo={columns:COLS,rows:ROWS,faceSource:"glyph-cells",eyeSource:"shared-spherical-ascii",rasterDraws:0,faceMotion:true,reducedMotionSafe:true,movingGlyphs:0};
})();
