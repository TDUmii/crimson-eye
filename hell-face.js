/* Crimson Eye: procedural ASCII horror portrait. The caller supplies the eye
   canvas (in physical pixels); ctx and W/H use the existing logical grid. */
(() => {
  "use strict";
  const COLS=168,ROWS=74,CW=6,CH=9,RAMP=" .,:;!/|\\~+-=?*#%@MW&8$",LEVELS=24;
  const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
  const hash=(x,y=0)=>{let n=Math.imul(x+71,374761393)+Math.imul(y+19,668265263);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295;};
  const atlas=document.createElement("canvas"),ac=atlas.getContext("2d");
  atlas.width=RAMP.length*CW*2;atlas.height=LEVELS*3*CH*2;
  ac.scale(2,2);ac.font='bold 9px Consolas,"Courier New",monospace';ac.textBaseline="top";
  for(let group=0;group<3;group++)for(let level=0;level<LEVELS;level++) {
    const k=(level+1)/LEVELS;
    ac.fillStyle=group===0?`rgb(${255*k|0},${229*k|0},${221*k|0})`:group===1?`rgb(${247*k|0},${37*k|0},${61*k|0})`:`rgb(${255*k|0},${123*k|0},${130*k|0})`;
    for(let glyph=1;glyph<RAMP.length;glyph++)ac.fillText(RAMP[glyph],glyph*CW,(group*LEVELS+level)*CH+.1);
  }
  function cell(ctx,c,r,brightness,group=1,seed=0) {
    if(brightness<.06)return;
    const density=clamp(brightness+(hash(c+seed,r)-.5)*.17);
    const glyph=clamp(Math.floor(density*(RAMP.length-1)),1,RAMP.length-1);
    const level=clamp(Math.floor(brightness*(LEVELS-1)),0,LEVELS-1)+group*LEVELS;
    ctx.drawImage(atlas,glyph*CW*2,level*CH*2,CW*2,CH*2,c*CW,r*CH,CW,CH);
  }
  const sculpture=document.createElement("canvas"),sc=sculpture.getContext("2d");
  sculpture.width=COLS*CW*2;sculpture.height=ROWS*CH*2;sc.scale(2,2);
  for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++) {
    const x=(c/(COLS-1)*2-1)*1.5135,y=r/(ROWS-1)*2-1,xx=Math.abs(x),noise=hash(c,r);
    let value=0,group=1;
    // A rounded crown and long, slightly disordered hair frame a human face.
    const hairWidth=y<-.10?.88*Math.sqrt(Math.max(0,1-((y+.08)/.87)**2)):.86+.045*Math.sin(y*5.5);
    const hairEnd=.96-.055*Math.sin(xx*47)**2;
    if(y>-.95&&y<hairEnd&&xx<hairWidth) {
      const sweep=xx-.11*Math.sin(y*3.7)+.025*Math.sin(y*13+x*3);
      const strand=Math.sin(sweep*94+y*5)**14,lock=Math.sin(sweep*21+y*1.4)**6;
      value=(.075+.20*strand+.13*lock)*(.70+.30*noise);
      if(strand>.87&&lock>.62){value=.35+.13*noise;group=0;}
      if(xx>hairWidth-.025){value=.16+.12*noise;group=1;}
    }
    const headWidth=.67*Math.sqrt(Math.max(0,1-((y-.015)/.91)**2))*(1-.23*clamp((y-.30)/.60));
    const hairline=-.69+.17*(xx/.67)**1.6+.018*Math.sin(x*9);
    if(y>hairline&&y<.89&&xx<headWidth) {
      const edge=xx/headWidth,z=Math.sqrt(1-edge*edge),front=.30+.38*z;
      const cheek=Math.exp(-(((xx-.39)/.22)**2)-((y-.13)/.27)**2);
      const temple=Math.exp(-(((xx-.57)/.13)**2)-((y+.08)/.31)**2);
      value=clamp(front+cheek*.12-temple*.16+(noise-.5)*.10);group=0;
      // Soft cheek planes, arched brows and dark eyeliner keep the portrait human.
      if(edge>.82){value*=.70;group=2;}
      const browY=-.335-.080*Math.sin(clamp((xx-.09)/.56)*Math.PI);
      const brow=Math.abs(y-browY);
      if(xx>.12&&xx<.64&&brow<.027*(1-.42*clamp((xx-.42)/.22))){value=.07+.06*noise;group=1;}
      const socket=((xx-.34)/.269)**2+((y+.17)/.135)**2;
      if(socket<1.08){value=.025;group=1;}
      const lashLine=-.25-.13*clamp((xx-.49)/.18);
      if(xx>.49&&xx<.68&&Math.abs(y-lashLine)<.040&&Math.sin(xx*137+y*20)>.05){value=.018;group=1;}
      // A narrow nose with a lit bridge and small nostrils, without a skull hollow.
      if(y>-.22&&y<.23) {
        const bridge=.035+.047*(y+.22)/.45;
        if(xx<bridge){value=.52+.25*(1-xx/bridge);group=0;}
        if(xx>bridge&&xx<bridge+.027){value*=.64;group=2;}
        if(y>.135&&y<.19&&xx>.033&&xx<.085){value=.095;group=1;}
      }
      const fold=.53-.25*clamp((y-.02)/.40);
      if(y>.03&&y<.34&&Math.abs(xx-fold)<.014){value*=.63;group=2;}
      if(y>.76)value*=clamp((.92-y)/.16);
      // Wisps cross the temples; no pointed ears or nonhuman crown silhouette.
      const wisp=.61-.09*Math.sin(y*4.2)+.018*Math.sin(y*19);
      if(y<.38&&xx>wisp){value=.10+.15*Math.sin(xx*105+y*12)**12;group=1;}
    }
    cell(sc,c,r,value,group);
  }
  function mouth(ctx,t,threat,reduced) {
    const breath=reduced?0:Math.sin(t*.8)*.008;
    for(let r=37;r<68;r++)for(let c=45;c<123;c++) {
      const x=(c/(COLS-1)*2-1)*1.5135,y=r/(ROWS-1)*2-1,q=Math.abs(x)/.55;
      if(q>1)continue;
      const cupid=.017*Math.exp(-((q/.08)**2))-.015*Math.exp(-(((q-.16)/.10)**2));
      const upper=.355-.18*q**1.75+cupid+breath,lower=.64-.45*q**1.6+breath;
      const upperLip=Math.abs(y-upper),lowerLip=Math.abs(y-lower);
      if(upperLip<.035||lowerLip<.045) {
        cell(ctx,c,r,.65+.26*hash(c,r),lowerLip<.016&&q<.60?2:1);continue;
      }
      if(y<=upper||y>=lower)continue;
      // Black mouth cavity is drawn on the same grid as the sculpture.
      ctx.fillStyle="#030304";ctx.fillRect(c*CW,r*CH,CW,CH);
      const index=Math.floor((x+.55)/.0733),center=-.55+(index+.5)*.0733;
      const local=Math.abs(x-center)/.03665,irregular=hash(index,7);
      const fang=index===3||index===11;
      const topLength=Math.min((lower-upper)*.73,(fang?.165:.105)+irregular*.043+threat*.008);
      const topDepth=(y-upper)/topLength;
      const bottomLength=Math.min((lower-upper)*.36,.070+hash(index,9)*.065),bottomDepth=(lower-y)/bottomLength;
      let tooth=0;
      if(topDepth<1&&local<.86*(1-topDepth**2.8))tooth=.96-topDepth*.25+(hash(c,r)-.5)*.09;
      if(bottomDepth<1&&local<.79*(1-bottomDepth**2.1))tooth=Math.max(tooth,.70-bottomDepth*.22);
      if(tooth)cell(ctx,c,r,tooth,0);
      else if(y>lower-.055&&q<.35)cell(ctx,c,r,.21+hash(c,r)*.10,1);
    }
  }
  window.renderHellFace=(ctx,eyeLayer,state)=>{
    const {W=1008,H=666,t=0,yaw=0,pitch=0,threat=0,reduced=false}=state;
    ctx.save();ctx.fillStyle="#030304";ctx.fillRect(0,0,W,H);
    const dx=yaw*9,dy=pitch*7+(reduced?0:Math.sin(t*.8)*1.2);
    ctx.translate((W-1008)/2+dx,(H-666)/2+dy);
    ctx.drawImage(sculpture,0,0,1008,666);
    // Cancel the original eye's fixed diagonal before applying the bilateral
    // lids. Keep both sprites unmirrored so their pupils follow the same gaze.
    for(const side of [-1,1]) {
      ctx.save();const cx=504+side*113,cy=273;
      const inner=cx-side*84,outer=cx+side*90;
      ctx.beginPath();ctx.moveTo(inner,cy+8);
      ctx.bezierCurveTo(inner+side*20,cy-22,outer-side*48,cy-51,outer,cy-11);
      ctx.bezierCurveTo(outer-side*18,cy+37,inner+side*26,cy+45,inner,cy+8);ctx.clip();
      ctx.translate(cx,cy);ctx.rotate(-Math.atan2(.20,.97));
      ctx.drawImage(eyeLayer,0,0,eyeLayer.width,eyeLayer.height,-112,-74,224,148);
      ctx.restore();
    }
    mouth(ctx,t,threat,reduced);
    ctx.restore();
  };
})();
