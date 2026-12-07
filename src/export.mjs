export function download(blob,name){
  const url=URL.createObjectURL(blob), a=document.createElement('a');
  a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);
}
export async function exportVideo(video,canvas,render,onProgress){
  if(!window.MediaRecorder || !canvas.captureStream) throw new Error('Video export is unavailable in this browser.');
  const mimeType=['video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm'].find(t=>MediaRecorder.isTypeSupported(t));
  if(!mimeType) throw new Error('WebM recording is unsupported.');
  video.pause();
  const previous=video.currentTime;
  const stream=canvas.captureStream(30);
  let audioStream;
  let recorder, frame;
  try{
    if(video.currentTime!==0){await new Promise((resolve,reject)=>{video.addEventListener('seeked',resolve,{once:true});video.addEventListener('error',reject,{once:true});video.currentTime=0;});}
    if(video.captureStream) audioStream=video.captureStream();
    for(const track of audioStream?.getAudioTracks()||[]) stream.addTrack(track);
    recorder=new MediaRecorder(stream,{mimeType,videoBitsPerSecond:3500000});
    const chunks=[];
    const done=new Promise((resolve,reject)=>{
      recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};
      recorder.onerror=()=>reject(new Error('Recording failed'));
      recorder.onstop=()=>resolve(new Blob(chunks,{type:'video/webm'}));
    });
    const tick=()=>{render();onProgress(video.currentTime/video.duration);frame=requestAnimationFrame(tick);};
    render();recorder.start(250);tick();
    await video.play();
    if(!video.ended) await new Promise((resolve,reject)=>{video.addEventListener('ended',resolve,{once:true});video.addEventListener('error',reject,{once:true});});
    recorder.stop();
    return await done;
  } finally{
    cancelAnimationFrame(frame);
    if(recorder && recorder.state!=='inactive') recorder.stop();
    stream.getTracks().forEach(t=>t.stop());
    video.pause();video.currentTime=previous;
  }
}
