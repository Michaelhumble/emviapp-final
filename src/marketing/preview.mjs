// Preview only. This never produces an approval, file, or posting credential.
export function previewCards(value){
  const copy=value?.trim()
  if(!copy||copy.length>500)return []
  const cards=[]
  for(const sentence of copy.split(/(?<=[.?!])\s+/u)){
    let phrase=''
    for(const word of sentence.split(/\s+/u)){
      if(word.length>24)return []
      if(phrase.length+word.length+1>56){cards.push(phrase);phrase=''}
      phrase=(phrase+' '+word).trim()
    }
    if(phrase)cards.push(phrase)
  }
  if(cards.length>18)return []
  return cards.map(text=>({text,ms:Math.max(1600,text.split(' ').length*350)}))
}

export function englishVoice(voices){
  const local=voices.filter(x=>x.localService===true&&/^en(-|$)/i.test(x.lang))
  return local.find(x=>x.lang.toLowerCase()==='en-us')??local[0]??null
}
