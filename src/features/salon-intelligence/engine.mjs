// Pure local calculation engine. No network, storage, AI or market-data dependency.
export const VERSION = '1.0.0';
export const EXAMPLE = Object.freeze({
  category:'nail', mode:'advanced', revenue:'350000', directSde:'100000',
  profit:'45000', ownerPay:'45000', interest:'3000', depreciation:'5000',
  addbacks:'2000', subtract:'0', low:'1', mid:'1.5', high:'2.5',
  evidence:'illustrative', assetValue:'30000', assetCosts:'5000',
  improvement:'10', records:'yes', lease:'unknown', team:'yes', clients:'unknown', assets:'unknown'
});
export const EMPTY = Object.freeze({
  category:'nail', mode:'quick', revenue:'', directSde:'', profit:'',
  ownerPay:'', interest:'', depreciation:'', addbacks:'', subtract:'',
  low:'', mid:'', high:'', evidence:'illustrative', assetValue:'', assetCosts:'',
  improvement:'10', records:'unknown', lease:'unknown', team:'unknown', clients:'unknown', assets:'unknown'
});
const categories = new Set(['nail','hair','barber','spa','lash','makeup','suite','other']);
const readinessFields = ['records','lease','team','clients','assets'];
const minorUnit = 100;
const maxMoney = 1_000_000_000; // bounded to the intended small-business planning scope
export function readNumber(input, key, errors, {optional=false, negative=false, max=maxMoney}={}) {
  const raw = input[key];
  if (raw === '' || raw === null || raw === undefined) {
    if (!optional) errors[key]='required';
    return null;
  }
  if (typeof raw !== 'number' && typeof raw !== 'string') { errors[key]='number'; return null; }
  if (typeof raw === 'string' && !/^-?(?:\d+(?:\.\d{0,2})?|\.\d{1,2})$/.test(raw.trim())) {
    errors[key]='number'; return null;
  }
  const number=Number(raw);
  if (!Number.isFinite(number) || (!negative && number<0) || Math.abs(number)>max ||
      Math.abs(number*100-Math.round(number*100))>.00001) {
    errors[key]='number'; return null;
  }
  return number;
}
export const cents = n => Math.round(n*100);
export const dollars = n => n/100;
const round = n => Math.round(n/100)*100; // round displayed scenarios to nearest $100
export function calculate(input) {
  const errors = {};
  if (!categories.has(input.category)) errors.category='choice';
  if (!['quick','advanced'].includes(input.mode)) errors.mode='choice';
  if (!['illustrative','provided'].includes(input.evidence)) errors.evidence='choice';
  const revenue=readNumber(input,'revenue',errors);
  if (revenue !== null && revenue<=0) errors.revenue='positive';
  let sde=null, items=[];
  if (input.mode==='quick') {
    sde=readNumber(input,'directSde',errors,{negative:true});
    if (sde!==null) items=[{key:'directSde',value:sde}];
  } else if (input.mode==='advanced') {
    const profit=readNumber(input,'profit',errors,{negative:true});
    const adjustments=['ownerPay','interest','depreciation','addbacks','subtract'];
    const values=adjustments.map(key=>readNumber(input,key,errors,{optional:false}));
    if (profit!==null && values.every(v=>v!==null)) {
      items=[{key:'profit',value:profit},...adjustments.map((key,i)=>({key,value:key==='subtract'?-values[i]:values[i]}))];
      sde=dollars(items.reduce((sum,item)=>sum+cents(item.value),0));
    }
  }
  const mults=['low','mid','high'].map(key=>readNumber(input,key,errors,{max:100}));
  for(let i=0;i<3;i++) if(mults[i]!==null && mults[i]<=0) errors[['low','mid','high'][i]]='positive';
  if (mults.every(v=>v!==null) && !(mults[0]<=mults[1] && mults[1]<=mults[2])) errors.high='order';
  const assetValue=readNumber(input,'assetValue',errors,{optional:true});
  const assetCosts=readNumber(input,'assetCosts',errors,{optional:true});
  if (assetValue===null && assetCosts!==null) errors.assetValue='required';
  if (assetValue!==null && assetCosts===null) errors.assetCosts='required';
  const improvement=readNumber(input,'improvement',errors,{negative:true,max:1000,optional:true});
  if(improvement!==null && improvement < -100) errors.improvement='change';
  for(const key of readinessFields) if(!['yes','no','unknown'].includes(input[key])) errors[key]='choice';
  if(Object.keys(errors).length) return {ok:false,errors};
  const checks=readinessFields.map(key=>({key,status:input[key]}));
  const reasons=[];
  if(sde<=0) reasons.push('nonpositive');
  if(sde>revenue) reasons.push('exceedsRevenue');
  if(input.category==='suite') reasons.push('suiteModel');
  const margin=sde/revenue*100;
  const estimate=reasons.length?null:mults.map(m=>round(sde*m));
  const whatIf=estimate && improvement!==null ? {percent:improvement,earnings:sde*(1+improvement/100),value:round(sde*(1+improvement/100)*mults[1])}:null;
  return {ok:true,category:input.category,mode:input.mode,evidence:input.evidence,revenue,sde,items,margin,
    multiples:mults,estimate,whatIf,reasons,checks,
    assets:assetValue===null?null:{gross:assetValue,costs:assetCosts??0,net:dollars(cents(assetValue)-cents(assetCosts??0))},
    version:VERSION};
}
