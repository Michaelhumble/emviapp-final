/** Public card projection. Do not select private contact, address, financial or owner notes. */
export const PUBLIC_SALON_COLUMNS = [
  'id','user_id','salon_name','city','state','asking_price','size','business_type',
  'description_combined','vietnamese_description','english_description','is_urgent',
  'is_private','is_featured','status','created_at','updated_at','square_feet',
  'selected_pricing_tier','featured_addon','expires_at','images','logo_url','features','seed_tag',
].join(', ') as '*';
