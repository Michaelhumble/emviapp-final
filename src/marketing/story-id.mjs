export function storyAudience(id){
  if(typeof id!=='string'||!/^s[ot][a-f0-9]{16}$/.test(id))return null
  return {owner:id[1]==='o'}
}
export function createStoryId(owner){
  return 's'+(owner?'o':'t')+crypto.randomUUID().replaceAll('-','').slice(-16)
}
