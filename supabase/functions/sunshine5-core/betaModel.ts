// Staging-only optional provider. No new subscription. Both transports need the same
// server-only opt-in token. No token, key, reservation, or completed result -> free guidance.
export const BETA_MODEL='gpt-6.2-sol';
export const MAX_MODEL_BYTES=12000;
export const MAX_OUTPUT_TOKENS=300;
type Config={enabled?:string; apiKey?:string; token?:string};
type Reserve=()=>Promise<boolean>;
type Model=(policy:string,context:string)=>Promise<string|null>;
const bytes=(s:string)=>new TextEncoder().encode(s);
async function tokenMatches(actual:string|null,expected:string){
  if(!actual||expected.length<32||actual.length>256)return false;
  const [a,b]=await Promise.all([crypto.subtle.digest('SHA-256',bytes(actual)),crypto.subtle.digest('SHA-256',bytes(expected))]);
  const x=new Uint8Array(a),y=new Uint8Array(b);let result=0;
  for(let i=0;i<x.length;i++)result|=x[i]^y[i];
  return result===0;
}
export function betaModelFor(config:Config,reserve:Reserve,requester:typeof fetch=fetch){
  return async (request:Request):Promise<Model|undefined>=>{
    if(config.enabled!=='true'||!config.apiKey||!config.token||!await tokenMatches(request.headers.get('x-sunshine5-beta-token'),config.token))return;
    return async(policy,context)=>{
      if(bytes(policy).byteLength+bytes(context).byteLength>MAX_MODEL_BYTES)return null;
      // Attempt is charged permanently before outbound call, including errors/timeouts. No retries.
      try{
        if(!await reserve())return null;
        const response=await requester('https://api.openai.com/v1/responses',{
          method:'POST',redirect:'error',signal:AbortSignal.timeout(6500),
          headers:{Authorization:'Bearer '+config.apiKey,'Content-Type':'application/json'},
          body:JSON.stringify({model:BETA_MODEL,instructions:policy,input:[{role:'user',content:context}],max_output_tokens:MAX_OUTPUT_TOKENS,reasoning:{effort:'low'},store:false}),
        });
        if(!response.ok)return null;
        const value=await response.json();
        if(value.status!=='completed'||!Array.isArray(value.output)||value.error)return null;
        const parts:string[]=[];
        for(const item of value.output){
          if(item?.type!=='message'||item.role!=='assistant'||item.status!=='completed')continue;
          for(const part of item.content??[]){
            if(part?.type==='refusal')return null;
            if(part?.type==='output_text'&&typeof part.text==='string')parts.push(part.text);
          }
        }
        return parts.join(' ').trim()||null;
      }catch{return null;}
    };
  };
}
