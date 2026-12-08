/* Approved Hello Kitty artwork with one watching eye. The empty left socket
   stays in the untouched plate; only the surviving eye is remapped. */
(() => {
  "use strict";
  const art=new Image(),patch=document.createElement("canvas"),pc=patch.getContext("2d");
  const X=866,Y=414,PW=430,PH=250,CX=1046-X,CY=526-Y;
  const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
  let source,output,loaded=false;
  patch.width=PW;patch.height=PH;
  const influence=new Float32Array(PW*PH),inside=new Uint8Array(PW*PH);
  for(let y=0;y<PH;y++)for(let x=0;x<PW;x++) {
    const i=y*PW+x,dx=x-CX,dy=y-CY;
    const u=dx*.990-dy*.139,v=dx*.139+dy*.990;
    const radius=Math.sqrt((u/190)**2+(v/91)**2);
    const k=clamp(1-radius*radius);influence[i]=k*k*(3-2*k);
    inside[i]=radius<.96?1:0;
  }
  window.kittyFaceReady=new Promise((resolve,reject)=>{
    art.onload=()=>{
      pc.drawImage(art,X,Y,PW,PH,0,0,PW,PH);
      source=pc.getImageData(0,0,PW,PH).data;
      output=pc.createImageData(PW,PH);loaded=true;resolve();
    };
    art.onerror=()=>reject(new Error("Không tải được chủ đề Hello Kitty."));
  });
  art.src=window.CRIMSON_KITTY_ART||"assets/hello-kitty-horror.png";

  window.renderKittyFace=(ctx,_eyeLayer,state)=>{
    const {W=1008,H=666,yaw=0,pitch=0,pupil=1,blink=0,depth=true,glitch=false,t=0}=state;
    ctx.fillStyle="#000";ctx.fillRect(0,0,W,H);
    if(!loaded)return;
    ctx.drawImage(art,0,0,W,H);
    const gx=clamp(yaw,-.62,.62)*83,gy=clamp(pitch,-.46,.46)*70;
    const size=clamp(pupil,.48,1.6),closed=clamp(blink),open=1-closed*.97;
    const pulse=glitch&&(t+1.2)%6.9<.13?1:0;
    if(Math.abs(gx)+Math.abs(gy)<.001&&Math.abs(size-1)<.001&&closed<.001&&depth&&!pulse)return;
    const pixels=output.data,pupilR=29*size,irisR=91;
    for(let y=0;y<PH;y++)for(let x=0;x<PW;x++) {
      const i=y*PW+x,p=i*4,k=influence[i];
      let sx=x-gx*k,sy=y-gy*k;
      const dx=sx-CX,dy=sy-CY,rad=Math.hypot(dx,dy);
      if(rad<irisR&&rad>.001) {
        const mapped=rad<pupilR?rad*29/pupilR:29+(rad-pupilR)*(irisR-29)/(irisR-pupilR);
        sx=CX+dx*mapped/rad;sy=CY+dy*mapped/rad;
      }
      if(pulse&&inside[i]&&y%27<7)sx+=Math.sin(y*1.7+t*51)*5;
      sx=clamp(sx,0,PW-1);sy=clamp(sy,0,PH-1);
      const x0=sx|0,y0=sy|0,x1=Math.min(x0+1,PW-1),y1=Math.min(y0+1,PH-1);
      const a=(y0*PW+x0)*4,b=(y0*PW+x1)*4,c=(y1*PW+x0)*4,d=(y1*PW+x1)*4;
      const fx=sx-x0,fy=sy-y0;
      const vertical=(y-CY)+(x-CX)*.14;
      const lid=inside[i]?clamp((Math.abs(vertical)-72*open)/5)*closed:0;
      const light=depth?1:1+k*.12;
      for(let channel=0;channel<3;channel++) {
        const top=source[a+channel]*(1-fx)+source[b+channel]*fx;
        const bottom=source[c+channel]*(1-fx)+source[d+channel]*fx;
        pixels[p+channel]=(top*(1-fy)+bottom*fy)*light*(1-lid*.98);
      }
      pixels[p+3]=255;
    }
    pc.putImageData(output,0,0);
    ctx.drawImage(patch,X/art.width*W,Y/art.height*H,PW/art.width*W,PH/art.height*H);
  };
})();
