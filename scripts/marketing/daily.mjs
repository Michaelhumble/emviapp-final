import {checkpoint} from './worker.mjs'
import {pick, channels, link, today} from '../../src/marketing/engine.mjs'
import {portable} from '../../src/marketing/planner.mjs'
import {mkdirSync,writeFileSync,renameSync,rmSync,mkdtempSync} from 'node:fs'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {execFileSync} from 'node:child_process'
import {storyboard} from './motion.mjs'

// Source-controlled evergreen originals only. No credentials, customer data or approval state.
export function brief(day){
  if(!/^20\d\d-\d\d-\d\d$/.test(day)||new Date(day).toISOString().slice(0,10)!==day)
    throw Error('Expected a Pacific calendar date in YYYY-MM-DD format')
  return pick(day,{}).map(item=>({
    ...item, day, status:'draft',
    links:Object.fromEntries(channels.map(c=>[c,{vi:link(item.id,c,'vi'),en:link(item.id,c,'en')}]))
  }))
}

export async function build(day,root,gate=async()=>{}){
  await gate()
  const items=brief(day)
  mkdirSync(root,{recursive:true})
  const dir=mkdtempSync(join(root,'.draft-'))
  try{
    writeFileSync(join(dir,'brief.json'),JSON.stringify(items,null,2))
    const entries=items.map(x=>[x.id,{...x,platform:'facebook'}])
    writeFileSync(join(dir,'import.json'),JSON.stringify(portable(Object.fromEntries(entries)),null,2))
    for(const item of items) for(const lang of ['vi','en']){
      await gate()
      const {script,seconds}=storyboard(item,lang)
      writeFileSync(join(dir,'story.ass'),script)
      const file=day+'-'+item.id+'-'+lang+'.mp4'
      execFileSync('ffmpeg',['-nostdin','-loglevel','error','-f','lavfi','-i',
        'color=c=0xF5F6FA:s=720x1280:r=24:d='+seconds,'-vf','ass=story.ass',
        '-an','-c:v','libx264','-threads','2','-preset','veryfast','-crf','18','-pix_fmt','yuv420p',
        '-movflags','+faststart',file],{cwd:dir})
      const probe=JSON.parse(execFileSync('ffprobe',['-v','error','-show_streams','-of','json',file],{cwd:dir}))
      const [v]=probe.streams
      if(probe.streams.length!==1||v.codec_name!=='h264'||v.width!==720||v.height!==1280||
        !Number.isFinite(+v.duration)||Math.abs(+v.duration-seconds)>.1) throw Error('Unexpected video format')
    }
    rmSync(join(dir,'story.ass'))
    await gate()
    renameSync(dir,join(root,day)) // never overwrite an existing nonempty day's packet
  }finally{rmSync(dir,{recursive:true,force:true})}
}

if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href)
  await build(process.env.GITHUB_ACTIONS==='true'?process.env.EMVI_RUN_DAY:process.argv[2]||today(),
    resolve(process.argv[3]||'marketing-output'),
    process.env.GITHUB_ACTIONS==='true'?()=>checkpoint('checkpoint'):undefined)
