export function campaign(search){
  const params=new URLSearchParams(search)
  const source=params.get('utm_source')
  const creative=params.get('utm_content')
  if(params.get('utm_campaign')!=='sj_v1'||params.get('utm_medium')!=='organic_social'||
    !/^(facebook|instagram|tiktok|youtube)$/.test(source)||
    !/^(o(0[1-9]|1[0-9])|t(0[1-9]|1[01])|s[ot][a-f0-9]{16}|j[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12})_(en|vi)$/.test(creative)) return null
  return {campaign_id:'sj_v1',campaign_source:source,campaign_content:creative}
}
