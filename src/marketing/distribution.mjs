import {storyAudience} from './story-id.mjs'
import {ideas} from './ideas.mjs'
import {channels,link} from './engine.mjs'

// This is a review packet. It never sends or schedules a post.
export function englishPacket(id, platform, copy, audio) {
  const idea=ideas.find(i=>i.id===id)||storyAudience(id)
  if(!idea || !channels.includes(platform)) throw Error('Choose an original and supported channel.')
  if(!audio?.audible) throw Error('Check the English narration first.')
  if(typeof copy!=='string'||!copy.trim()||copy.length>500) throw Error('Check the English caption.')
  const url=link(id,platform,'en')
  const title=idea.owner?'Hiring nail techs in San Jose?':'Looking for nail work in San Jose?'
  const tags=idea.owner?'#SalonOwner #NailTechJobs':'#NailTech #SalonJobs'
  const cta=idea.owner?'Post a job free on EmviApp.':'Explore salon jobs on EmviApp.'
  const body=copy.trim()+'\n\n'+cta
  const caption={
    facebook:title+'\n\n'+body+'\n'+url,
    instagram:body+'\nemvi.app\n\n'+tags+' #SanJose',
    tiktok:body+'\nemvi.app '+tags,
    youtube:body+'\n'+url+'\n#Shorts '+tags
  }[platform]
  return {id,platform,language:'en',title,caption,url,status:'review',published:false}
}

// Require at least half a second of signal above -45 dBFS, excluding isolated clicks.
export function inspect(samples,rate) {
  if(!Number.isFinite(rate)||rate<8000||!samples.length) throw Error('Invalid recording.')
  const width=Math.round(rate/20)
  let active=0
  for(let i=0;i+width<=samples.length;i+=width){
    let sum=0
    for(let j=i;j<i+width;j++) sum+=samples[j]*samples[j]
    if(sum/width>10**(-4.5)) active++
  }
  return {audible:active>=10,seconds:active/20}
}

export async function inspectFile(file) {
  if(!file||file.size>50000000||!file.name.toLowerCase().endsWith('.mp4'))
    throw Error('Choose a short MP4 under 50 MB.')
  const context=new AudioContext()
  try {
    const buffer=await context.decodeAudioData(await file.arrayBuffer())
    const result=inspect(buffer.getChannelData(0),buffer.sampleRate)
    if(!result.audible) throw Error('Audio too quiet')
    return result
  } catch {
    throw Error('No audible track detected or unsupported codec. Check the MP4 and try again.')
  } finally { await context.close() }
}
