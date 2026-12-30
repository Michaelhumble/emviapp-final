// Silent 9:16 motion typography. No uploaded footage, network or model calls.
export function scenes(item, record, lang) {
  if (!record.approved || !record.checked || !['en','vi'].includes(lang) || item.id.startsWith('j'))
    throw Error('Approve an original draft first.')
  const copy = record[lang].trim()
  if (!copy || copy.length > 500) throw Error('Check caption length.')
  const sentences = copy.split(/(?<=[.?!])\s+/u)
  const lines = []
  for (const sentence of sentences) {
    let line = ''
    for (const word of sentence.split(/\s+/)) {
      if (word.length > 22) throw Error('Shorten long words or remove links from the caption.')
      if ((line + ' ' + word).length > 78) { lines.push(line); line = '' }
      line = (line + ' ' + word).trim()
    }
    if (line) lines.push(line)
  }
  lines.push(lang === 'vi' ? (item.owner ? 'Đăng tin tuyển thợ miễn phí.' : 'Xem việc ở tiệm nail.')
    : (item.owner ? 'Post a job for free.' : 'Explore salon jobs.'))
  const parts = lines.map(text => ({ text, ms: Math.max(2800, text.split(/\s+/).length * 350) }))
  if (parts.reduce((total, x) => total + x.ms, 0) > 60000) throw Error('Shorten this caption for a 60-second cut.')
  return parts
}

function frame(ctx, parts, index, progress) {
  const last = index === parts.length - 1
  const paper = '#f5f6fa', ink = '#07080d', gold = '#ffc857', violet = '#6344da'
  ctx.fillStyle = last ? violet : paper
  ctx.fillRect(0,0,720,1280)
  ctx.fillStyle = last ? paper : ink
  ctx.font = 'bold 36px system-ui'
  ctx.fillText('EmviApp',65,184)
  ctx.fillStyle = gold
  ctx.beginPath()
  ctx.arc(578,170,34 + 3*Math.sin(progress*Math.PI),0,Math.PI*2)
  ctx.fill()
  ctx.fillStyle = last ? paper : ink
  let rows, size = 72
  do {
    size -= 2
    ctx.font = 'bold '+size+'px system-ui'
    rows = ['']
    for (const word of parts[index].text.split(' ')) {
      const phrase = (rows.at(-1)+' '+word).trim()
      if (rows.at(-1) && ctx.measureText(phrase).width > 536) rows.push(word)
      else rows[rows.length-1] = phrase
    }
  } while (size > 30 && (rows.length*size*1.28 > 578 || rows.some(x => ctx.measureText(x).width > 536)))
  const rise = 36 * Math.pow(Math.max(0,1-progress*6),3)
  rows.forEach((text,n) => ctx.fillText(text,65,620+(n-(rows.length-1)/2)*size*1.28+rise,536))
  ctx.fillStyle = last ? gold : violet
  ctx.font = 'bold 38px system-ui'
  ctx.fillText('emvi.app',65,1000)
  ctx.fillRect(65,1042,536*(index+progress)/parts.length,8)
}

export async function render(parts, signal) {
  signal.throwIfAborted()
  const canvas = document.createElement('canvas')
  canvas.width=720
  canvas.height=1280
  const ctx = canvas.getContext('2d')
  const type = ['video/mp4','video/webm;codecs=vp9','video/webm'].find(t => window.MediaRecorder?.isTypeSupported(t))
  if (!ctx || !canvas.captureStream || !type) throw Error('Video export unavailable in this browser.')
  const stream = canvas.captureStream(24)
  try {
    const recorder = new MediaRecorder(stream,{mimeType:type,videoBitsPerSecond:3500000})
    const chunks = []
    return await new Promise((resolve,reject) => {
      let tick, index=0, start=performance.now()
      const stop = error => {
        clearInterval(tick)
        signal.removeEventListener('abort',cancel)
        if (error) reject(error)
        if (recorder.state !== 'inactive') recorder.stop()
      }
      const cancel = () => stop(Error('Export cancelled.'))
      recorder.ondataavailable = e => { if (e.data.size) chunks.push(e.data) }
      recorder.onerror = () => stop(Error('Browser recording failed.'))
      recorder.onstop = () => {
        clearInterval(tick)
        signal.removeEventListener('abort',cancel)
        if (index !== parts.length || !chunks.length) reject(Error('Incomplete video. Retry with this tab visible.'))
        else resolve(new Blob(chunks,{type:recorder.mimeType}))
      }
      recorder.start()
      signal.addEventListener('abort',cancel,{once:true})
      tick = setInterval(() => {
        try {
          if (document.hidden) return stop(Error('Keep this tab visible during export.'))
          const now=performance.now()
          if (now-start >= parts[index].ms) {
            index++
            start=now
            if (index === parts.length) return stop()
          }
          frame(ctx, parts, index, (now-start)/parts[index].ms)
        } catch (e) { stop(e) }
      },1000/24)
    })
  } finally { stream.getTracks().forEach(track => track.stop()) }
}
