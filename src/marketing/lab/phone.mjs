// Rehearsal only. No remote calls, real numbers, sessions or founder credentials.
export const samples=['4085550101','4085550102']
export function sampleId(value){
  if(!/^(?:\+1)?[\d ().-]+$/.test(value.trim()))return null
  const digits=value.replace(/\D/g,'').replace(/^1(?=\d{10}$)/,'')
  return samples.includes(digits)?digits:null
}
export function displaySample(value){
  const id=sampleId(value)
  return id?'('+id.slice(0,3)+') '+id.slice(3,6)+'-'+id.slice(6):''
}
export function practicePhone(now=Date.now){
  const known=new Set([samples[1]])
  let pending=null
  return {
    request(value){
      const id=sampleId(value)
      pending=null
      if(!id)return null
      const code=String(100000+crypto.getRandomValues(new Uint32Array(1))[0]%900000)
      pending={id,code,expires:now()+120000,tries:3}
      return code
    },
    cancel(){pending=null},
    verify(code){
      if(!pending||pending.expires<=now()){pending=null;return 'expired'}
      if(code!==pending.code){
        if(--pending.tries>0)return 'wrong'
        pending=null;return 'expired'
      }
      const id=pending.id
      pending=null
      const returning=known.has(id)
      known.add(id)
      return returning?'returning':'created'
    }
  }
}
