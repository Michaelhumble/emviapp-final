import React,{useEffect,useState} from 'react'
import {Button} from '@/components/ui/button'
import {inspectFile,englishPacket} from '../../marketing/distribution.mjs'
import {download} from '../../marketing/planner.mjs'

export default function EnglishReview({item,record,run,verify,say}){
  const [media,setMedia]=useState(null)
  const [heard,confirmAudio]=useState(false)
  useEffect(()=>()=>{if(media) URL.revokeObjectURL(media.url)},[media])
  const packet=media&&record.approved?englishPacket(item.id,record.platform,record.en,media.audio):null
  return <section className="space-y-3 border-t pt-4">
    <h3 className="font-semibold">English social review</h3>
    <p className="text-sm text-muted-foreground">Vietnamese voice on hold. Select a narrated MP4 for this draft. It stays on your device. Silent cuts cannot pass this check.</p>
    <input type="file" aria-label="Check narrated English MP4" className="max-w-full text-sm" accept="video/mp4" disabled={!record.approved} onChange={e=>{
      const file=e.target.files?.[0]
      e.target.value=''
      if(!file)return
      setMedia(null)
      confirmAudio(false)
      run(async signal=>{
        const audio=await inspectFile(file)
        signal.throwIfAborted()
        setMedia({url:URL.createObjectURL(file),audio})
      })
    }}/>
    {!record.approved&&<p className="text-sm">Approve the draft above to start.</p>}
    {packet&&<>
      <video src={media.url} controls playsInline className="mx-auto max-h-80 rounded-lg" />
      <p className="text-sm">Audio detected · {media.audio.seconds.toFixed(1)} seconds above threshold</p>
      <p className="font-medium">{packet.platform} · {packet.title}</p>
      <p className="whitespace-pre-wrap break-words text-sm">{packet.caption}</p>
      <p className="break-all text-xs text-muted-foreground">Campaign link for this channel · {packet.url}</p>
      <label className="block"><input type="checkbox" checked={heard} onChange={e=>confirmAudio(e.target.checked)}/> I listened and verified the English narration matches the video and caption.</label>
      <Button variant="outline" disabled={!heard} onClick={()=>run(async signal=>{
        await verify(signal)
        signal.throwIfAborted()
        download(new Blob([JSON.stringify(packet,null,2)],{type:'application/json'}),item.id+'-'+packet.platform+'-en-review.json')
        say('Review packet downloaded. No post scheduled or sent.')
      })}>Download review packet</Button>
    </>}
  </section>
}
