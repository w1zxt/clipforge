import {activeCaption} from './captions.mjs';
function wrap(ctx,text,width) {
  const lines=[];
  for(const paragraph of text.split('\n')) {
    let line='';
    for(const word of paragraph.split(/\s+/)) {
      if(line && ctx.measureText(line+' '+word).width>width){lines.push(line);line='';}
      for(const ch of word){
        if(ctx.measureText(line+ch).width>width && line){lines.push(line);line='';}
        line+=ch;
      }
      line+=' ';
    }
    lines.push(line.trim());
  }
  return lines;
}
export function draw(canvas,video,cues,options) {
  const ctx=canvas.getContext('2d'), w=canvas.width,h=canvas.height;
  ctx.fillStyle='#08090b';ctx.fillRect(0,0,w,h);
  if(video.readyState>=2 && video.videoWidth){
    const scale=(options.fit==='cover'?Math.max:Math.min)(w/video.videoWidth,h/video.videoHeight);
    const vw=video.videoWidth*scale,vh=video.videoHeight*scale;
    ctx.drawImage(video,(w-vw)/2,(h-vh)/2,vw,vh);
  } else {
    ctx.fillStyle='#9696a5';ctx.font='15px system-ui';ctx.textAlign='center';ctx.fillText('Load a video to begin',w/2,h/2);
  }
  const caption=activeCaption(cues,video.currentTime);
  if(caption){
    const size=Number(options.size);
    ctx.font='800 '+size+'px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.lineJoin='round';ctx.lineWidth=5;ctx.strokeStyle='#101014';ctx.fillStyle=options.color;
    const lines=wrap(ctx,caption,w*.76),step=size*1.15;
    lines.forEach((line,i)=>{const y=h*.73-(lines.length-1-i)*step;ctx.strokeText(line,w*.46,y);ctx.fillText(line,w*.46,y);});
  }
  if(options.safe){ctx.strokeStyle='#b9aaff88';ctx.lineWidth=1;ctx.setLineDash([6,5]);ctx.strokeRect(w*.08,h*.12,w*.75,h*.67);ctx.setLineDash([]);}
}
