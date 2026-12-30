// Offline verification for machines where the browser cannot decode MP4 audio.
import {execFileSync} from 'node:child_process'
import {resolve} from 'node:path'
import {inspect,englishPacket} from '../../src/marketing/distribution.mjs'
import {ideas} from '../../src/marketing/ideas.mjs'
import {channels} from '../../src/marketing/engine.mjs'

const [, ,id,path]=process.argv
const idea=ideas.find(x=>x.id===id)
if(!idea||!path)throw Error('Supply an original idea ID and local MP4 path.')
const file=resolve(path)
const meta=JSON.parse(execFileSync('ffprobe',['-v','error','-show_streams','-of','json',file]))
const video=meta.streams.find(x=>x.codec_type==='video')
const track=meta.streams.find(x=>x.codec_type==='audio')
if(!video||!track||!(Number(video.duration)<=60)||!(Math.abs(video.duration-track.duration)<0.25))
  throw Error('Missing or mismatched audio or video track')
const bytes=execFileSync('ffmpeg',['-v','error','-i',file,'-map','0:a:0','-ac','1','-ar','16000','-t','60','-f','f32le','-'],{maxBuffer:4000000})
const audio=inspect(new Float32Array(bytes.buffer,bytes.byteOffset,bytes.length/4),16000)
const packets=channels.map(c=>englishPacket(id,c,idea.en,audio))
console.log(JSON.stringify({audio,requiresListening:true,packets},null,2))
