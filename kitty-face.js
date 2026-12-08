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
  function build() {
    if(!data||data.columns!==COLS||data.rows!==ROWS||data.cells.length!==COLS*ROWS*4)throw new Error("Dữ liệu glyph Hello Kitty không hợp lệ.");
    for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++) {
      const p=(r*COLS+c)*4,x=(c+.5)*CW,y=(r+.5)*CH;
      if(radius(x,y,right)<1.035||radius(x,y,left)<1.025)continue;
      const char=data.ramp[data.cells[p]];
      if(!char||char===" ")continue;
      pc.fillStyle=`rgb(${data.cells[p+1]},${data.cells[p+2]},${data.cells[p+3]})`;
      pc.fillText(char,c*CW,r*CH+.1);
    }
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
    const {W:width=W,H:height=H,depth=true}=state;
    ctx.save();ctx.scale(width/W,height/H);ctx.imageSmoothingEnabled=false;
    ctx.fillStyle="#000";ctx.fillRect(0,0,W,H);
    ctx.drawImage(plate,0,0,W,H);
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
  window.crimsonKittyInfo={columns:COLS,rows:ROWS,faceSource:"glyph-cells",eyeSource:"shared-spherical-ascii",rasterDraws:0};
})();
