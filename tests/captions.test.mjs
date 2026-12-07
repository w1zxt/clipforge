import {test} from 'node:test';
import assert from 'node:assert/strict';
import {parseTime,formatTime,parseSrt,toSrt,activeCaption,valid} from '../src/captions.mjs';
test('timestamp conversion',()=>{assert.equal(parseTime('01:02:03,456'),3723.456);assert.equal(formatTime(3723.456),'01:02:03,456');});
test('round trip',()=>{const cues=[{start:0,end:2,text:'First\nline'},{start:3,end:4,text:'Second'}];assert.deepEqual(parseSrt(toSrt(cues)),cues);});
test('boundaries',()=>{const cues=[{start:1,end:2,text:'Hello'}];assert.equal(activeCaption(cues,1),'Hello');assert.equal(activeCaption(cues,2),'');});
test('invalid input',()=>{assert.throws(()=>parseTime('bad'));assert.equal(valid({start:2,end:1,text:'x'}),false);});
