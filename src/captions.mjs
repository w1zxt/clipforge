export function parseTime(value) {
  const match = /^(\d+):([0-5]\d):([0-5]\d)[,.](\d{3})$/.exec(value.trim());
  if (!match) throw new Error('Invalid SRT timestamp');
  return Number(match[1])*3600 + Number(match[2])*60 + Number(match[3]) + Number(match[4])/1000;
}
export function formatTime(seconds) {
  const ms = Math.round(Math.max(0, seconds)*1000);
  const pad = (n, width=2) => String(n).padStart(width,'0');
  return pad(Math.floor(ms/3600000))+':'+pad(Math.floor(ms/60000)%60)+':'+pad(Math.floor(ms/1000)%60)+','+pad(ms%1000,3);
}
export function valid(cue) {
  return Number.isFinite(cue.start) && Number.isFinite(cue.end) && cue.start >= 0 && cue.end > cue.start && Boolean(cue.text.trim());
}
export function parseSrt(source) {
  return source.replace(/^\uFEFF/,'').replace(/\r/g,'').trim().split(/\n\s*\n/).filter(Boolean).map(block=>{
    const lines=block.split('\n');
    if (/^\d+$/.test(lines[0].trim())) lines.shift();
    const [start,end]=lines.shift().split(/\s*-->\s*/);
    const cue={start:parseTime(start),end:parseTime(end),text:lines.join('\n')};
    if (!valid(cue)) throw new Error('Invalid caption interval');
    return cue;
  }).sort((a,b)=>a.start-b.start);
}
export function toSrt(cues) {
  return cues.filter(valid).sort((a,b)=>a.start-b.start).map((cue,i)=>[i+1,formatTime(cue.start)+' --> '+formatTime(cue.end),cue.text].join('\n')).join('\n\n');
}
export function activeCaption(cues,time) {
  return cues.filter(c=>valid(c)&&c.start<=time&&time<c.end).map(c=>c.text).join('\n');
}
