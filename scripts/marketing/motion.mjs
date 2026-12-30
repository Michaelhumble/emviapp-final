// libass font sizes are in script pixels. Keep text clear of social controls.
const header=`[Script Info]
ScriptType: v4.00+
PlayResX: 720
PlayResY: 1280
WrapStyle: 0
ScaledBorderAndShadow: yes
[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Main,DejaVu Sans,60,&H00171112,&H00000000,&H00000000,&H00000000,-1,0,0,0,100,100,0,0,1,0,0,4,68,92,0,1
[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text`
const stamp=t=>'0:00:'+String(Math.floor(t/100)).padStart(2,'0')+'.'+String(t%100).padStart(2,'0')
const ink='21150F', purple='DA4463', gold='57C8FF', white='FAF6F5'
const circle='m 0 -100 b 55 -100 100 -55 100 0 100 55 55 100 0 100 -55 100 -100 55 -100 0 -100 -55 -55 -100 0 -100'
const rect=(w,h)=>'m 0 0 l '+w+' 0 '+w+' '+h+' 0 '+h
const raw=String.raw

export function storyboard(item,lang){
  if(!['en','vi'].includes(lang)||!(/^[ot]\d{2}$/.test(item.id)))throw Error('Originals only')
  const text=item[lang]
  if(!text||/[{}\\\r\n]/.test(text))throw Error('Unsafe subtitle markup')
  const vi=lang==='vi'
  const audience=item.owner?(vi?'CHỦ TIỆM NAIL':'SALON OWNERS'):(vi?'THỢ NAIL':'NAIL TECHS')
  const cta=item.owner?(vi?'Đăng tin tuyển thợ miễn phí.':'Post a job for free.'):(vi?'Tìm việc ở tiệm nail.':'Explore salon jobs.')
  const lines=[]
  for(const phrase of text.split(/(?<=[?!.])\s+/u)){
    const words=phrase.split(' ')
    while(words.join(' ').length>65){
      const mid=Math.ceil(words.length/2)
      lines.push(words.splice(0,mid).join(' '))
    }
    lines.push(words.join(' '))
  }
  lines.push(cta)
  const events=[header]
  let start=0
  lines.forEach((line,i)=>{
    const last=i===lines.length-1
    const duration=last?320:Math.max(270,line.split(' ').length*36)
    const end=start+duration
    const add=(z,tags,body)=>events.push('Dialogue: '+z+','+stamp(start)+','+stamp(end)+',Main,,0,0,0,,{'+tags+'}'+body)
    const color=last?white:ink
    const accent=last?gold:purple
    if(last)add(0,raw`\an7\pos(0,0)\1c&H${purple}&\p1`,rect(720,1280))
    add(1,raw`\an5\move(684,40,636,75)\1c&H${last?'F2708D':'FFE7E5'}&\p1\fscx200\fscy200`,circle)
    add(2,raw`\an5\move(589,178,578,154)\1c&H${gold}&\p1\fscx46\fscy46`,circle)
    add(3,raw`\pos(66,174)\fs44\1c&H${color}&`,'EmviApp')
    add(3,raw`\pos(68,356)\fs25\fsp3\1c&H${accent}&`,audience)
    add(3,raw`\move(65,625,65,595,0,290)\fad(120,80)\fs${line.length>47?58:69}\1c&H${color}&`,line)
    add(3,raw`\pos(68,935)\fs${last?58:32}\1c&H${accent}&`,'emvi.app')
    const width=Math.floor(540/lines.length)
    for(let n=0;n<lines.length;n++)add(2,raw`\an7\pos(${68+n*width},1010)\p1\1c&H${n<=i?accent:'E7DCD8'}&`,rect(width-8,8))
    start=end
  })
  if(start>=6000)throw Error('Cut too long')
  return {script:events.join('\n')+'\n',seconds:start/100}
}
