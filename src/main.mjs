import {parseSrt,toSrt,valid} from './captions.mjs';
import {draw} from './render.mjs';
import {download,exportVideo} from './export.mjs';
const $=id=>document.getElementById(id);
const video=$('video'),canvas=$('canvas'),rows=$('rows');
let cues=[],mediaUrl,exporting=false;
const options=()=>({fit:$('fit').value,color:$('color').value,size:$('size').value,safe:$('safe').checked&&!exporting});
const render=()=>draw(canvas,video,cues,options());
const status=message=>$('status').textContent=message;
const clock=seconds=>Number.isFinite(seconds)?Math.floor(seconds/60).toString().padStart(2,'0')+':'+Math.floor(seconds%60).toString().padStart(2,'0'):'00:00';
function sync(){
  $('seek').value=video.currentTime;
  $('clock').textContent=clock(video.currentTime)+' / '+clock(video.duration);
  $('play').textContent=video.paused?'Play':'Pause';
}
function renderRows(){
  rows.replaceChildren();
  cues.forEach((cue,i)=>{
    const card=document.createElement('div');card.className='cue';
    const times=document.createElement('div');times.className='times';
    const update=()=>{card.classList.toggle('invalid',!valid(cue));render();};
    for(const key of ['start','end']){
      const input=document.createElement('input');input.type='number';input.min='0';input.step='.1';input.value=cue[key];input.setAttribute('aria-label',key+' seconds');input.disabled=exporting;
      input.oninput=()=>{cue[key]=input.valueAsNumber;update();};times.append(input);
    }
    const remove=document.createElement('button');remove.textContent='×';remove.setAttribute('aria-label','Delete caption');remove.disabled=exporting;remove.onclick=()=>{cues.splice(i,1);renderRows();render();};times.append(remove);
    const area=document.createElement('textarea');area.value=cue.text;area.rows=2;area.placeholder='Caption text';area.disabled=exporting;area.oninput=()=>{cue.text=area.value;update();};
    card.append(times,area);rows.append(card);update();
  });
}
$('media').onchange=e=>{
  const file=e.target.files[0];if(!file)return;
  video.pause();if(mediaUrl)URL.revokeObjectURL(mediaUrl);
  mediaUrl=URL.createObjectURL(file);video.src=mediaUrl;$('filename').textContent=file.name;
  $('play').disabled=$('export').disabled=true;status('');
};
video.onloadedmetadata=()=>{$('seek').max=video.duration;$('play').disabled=$('export').disabled=false;sync();render();};
video.onerror=()=>{status('Unable to decode this video.');$('play').disabled=$('export').disabled=true;};
video.onloadeddata=render;video.onseeked=render;video.ontimeupdate=sync;video.onplay=sync;video.onpause=sync;
$('play').onclick=()=>video.paused?video.play().catch(e=>status(e.message)):video.pause();
$('seek').oninput=e=>{video.currentTime=Number(e.target.value);render();};
for(const id of ['fit','color','size','safe'])$(id).oninput=render;
$('add').onclick=()=>{const start=Number(video.currentTime.toFixed(2));cues.push({start,end:start+2,text:''});renderRows();};
$('import').onchange=async e=>{try{const file=e.target.files[0];if(file){cues=parseSrt(await file.text());renderRows();render();status('Captions imported');}}catch(err){status(err.message);}finally{e.target.value='';}};
$('srt').onclick=()=>{if(cues.some(c=>!valid(c)))return status('Fix invalid captions before saving.');download(new Blob([toSrt(cues)],{type:'text/plain;charset=utf-8'}),'captions.srt');};
$('export').onclick=async()=>{
  if(cues.some(c=>!valid(c)))return status('Fix invalid captions before exporting.');
  exporting=true;const controls=[...document.querySelectorAll('button,input,select,textarea')];const states=controls.map(c=>c.disabled);controls.forEach(c=>c.disabled=true);
  try{const blob=await exportVideo(video,canvas,render,p=>status('Exporting '+Math.round(p*100)+'%'));download(blob,'clipforge.webm');status('Export complete');}
  catch(e){status(e.message);}
  finally{exporting=false;controls.forEach((c,i)=>c.disabled=states[i]);render();}
};
function animate(){if(!exporting&&!video.paused)render();requestAnimationFrame(animate);}
render();animate();
