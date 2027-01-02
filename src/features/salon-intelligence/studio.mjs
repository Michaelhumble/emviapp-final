import {EMPTY, EXAMPLE, calculate, readNumber, cents, dollars} from "./engine.mjs";
// Static markup and bindings shared by the existing route and the offline review copy.
// Financial amounts never leave the component. No storage, network access or tracking.
const US_STATES = 'Alabama|Alaska|Arizona|Arkansas|California|Colorado|Connecticut|Delaware|District of Columbia|Florida|Georgia|Hawaii|Idaho|Illinois|Indiana|Iowa|Kansas|Kentucky|Louisiana|Maine|Maryland|Massachusetts|Michigan|Minnesota|Mississippi|Missouri|Montana|Nebraska|Nevada|New Hampshire|New Jersey|New Mexico|New York|North Carolina|North Dakota|Ohio|Oklahoma|Oregon|Pennsylvania|Rhode Island|South Carolina|South Dakota|Tennessee|Texas|Utah|Vermont|Virginia|Washington|West Virginia|Wisconsin|Wyoming'.split('|');
export const DEFAULTS = {...EMPTY, low:'1', mid:'1.5', high:'2.5', state:'', debt:'', fees:'', taxReserve:''};
const SAMPLE = {...EXAMPLE, mode:'quick', state:'California', debt:'20000', fees:'10000', taxReserve:'25000'};
const categoriesList = [
 ['nail','Nail salon','Tiệm nail'],['hair','Hair salon','Hair salon'],['barber','Barbershop','Barbershop'],
 ['spa','Spa / skincare','Spa / chăm sóc da'],['lash','Lash & brow studio','Tiệm nối mi / chân mày'],
 ['makeup','Makeup studio','Studio trang điểm'],['suite','Salon suite operator','Đơn vị cho thuê salon suite'],['other','Other beauty business','Ngành beauty khác']
];
const checksList = [
 ['records','Financial records are organized','Sổ sách tài chính rõ ràng','Gather 2–3 years of financial statements and tax returns.','Chuẩn bị báo cáo tài chính và hồ sơ thuế trong 2–3 năm gần nhất.'],
 ['lease','Lease terms and transfer are clear','Điều khoản lease và việc sang tiệm rõ ràng','Review lease renewal and assignment with your landlord.','Trao đổi với chủ nhà về gia hạn lease và điều kiện sang lease.'],
 ['team','Staff or renter agreements are documented','Có thỏa thuận rõ ràng với thợ hoặc người thuê booth','Document agreements and understand who plans to stay.','Chuẩn bị các thỏa thuận và tìm hiểu ai dự định tiếp tục làm việc.'],
 ['clients','The business can retain clients after a sale','Tiệm có khả năng giữ khách sau khi sang','Review rebooking and reduce dependency on one person.','Xem lại lượng khách đặt hẹn lại và giảm phụ thuộc vào một người.'],
 ['assets','Equipment and inventory are documented','Có danh sách máy móc, thiết bị và hàng tồn','Prepare an inventory and identify what is included in a sale.','Lập danh sách tài sản và xác định những gì sẽ sang lại.']
];
const studioCss = `
.bs-page{--bs-purple:#6344c5;--bs-dark:#1e192a;--bs-ink:#20192b;--bs-muted:#645e6b;--bs-gold:#e4ba82;--bs-line:#e7e0ea;--bs-cream:#f8f5f1;background:var(--bs-cream);color:var(--bs-ink);font-family:var(--emvi-font-ui,Inter,system-ui,sans-serif);font-size:15px;line-height:1.55;padding:26px 24px 52px;min-width:0;overflow:hidden}
.bs-page *{box-sizing:border-box}.bs-wrap{max-width:1180px;margin:0 auto}.bs-page h1,.bs-page h2,.bs-page h3,.bs-page p{margin:0}.bs-page h1,.bs-page h2.bs-display,.bs-page .bs-value{font-family:var(--emvi-font-display,'Playfair Display',Georgia,serif);font-weight:600;letter-spacing:-.035em}.bs-page h1{font-size:clamp(36px,4.5vw,62px);line-height:1.06}.bs-page h2{font-size:23px;font-weight:700;line-height:1.25}.bs-page h3{font-size:16px;font-weight:700;line-height:1.3}.bs-page a{color:var(--bs-purple);text-underline-offset:4px;text-decoration:underline}.bs-breadcrumb{display:flex;align-items:center;gap:9px;margin-bottom:14px;color:var(--bs-muted);font-size:13px}.bs-breadcrumb a{text-decoration:none}.bs-hero{display:grid;grid-template-columns:1fr .92fr;background:var(--bs-dark);color:#fff;border-radius:24px;overflow:hidden;min-height:305px;box-shadow:0 16px 50px #3b2c3920}.bs-hero-copy{padding:46px 36px;display:flex;flex-direction:column;justify-content:center;gap:16px}.bs-eyebrow{font-size:11px;letter-spacing:.16em;text-transform:uppercase;font-weight:750;color:var(--bs-gold)}.bs-hero-copy p{color:#e0dce7;font-size:16px;max-width:48ch}.bs-hero img{width:100%;height:100%;min-height:235px;object-fit:cover;object-position:55% 50%;display:block}.bs-trust{display:flex;flex-wrap:wrap;gap:12px 24px;padding:18px 4px 22px;font-size:13px;color:#4f4858}.bs-trust span:before{content:'✓';font-weight:800;color:#236b53;margin-right:7px}.bs-layout{display:grid;grid-template-columns:minmax(0,1.18fr) minmax(0,.82fr);gap:26px;align-items:start}.bs-card{background:#fff;border:1px solid var(--bs-line);border-radius:20px;padding:27px;min-width:0;box-shadow:0 8px 28px #4e3d5710}.bs-head{display:flex;justify-content:space-between;gap:14px;align-items:flex-start}.bs-muted{color:var(--bs-muted);font-size:13px;line-height:1.5}.bs-head p{margin-top:4px}.bs-section{border-top:1px solid var(--bs-line);padding-top:22px;margin-top:22px}.bs-section h3{margin-bottom:12px}.bs-fields{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}.bs-field{min-width:0;display:flex;flex-direction:column;gap:5px}.bs-field label{font-size:13px;font-weight:650}.bs-field input,.bs-field select{width:100%;min-width:0;min-height:46px;border:1px solid #cfc7d8;border-radius:10px;background:#fff;color:#221b2b;padding:10px 12px;font:inherit}.bs-field input::placeholder{color:#807989}.bs-field input:focus,.bs-field select:focus,.bs-page button:focus-visible,.bs-page a:focus-visible,.bs-page summary:focus-visible{outline:3px solid #ad95e9;outline-offset:2px}.bs-field input[aria-invalid=true],.bs-field select[aria-invalid=true]{border-color:#b64945}.bs-field small{font-size:12px;color:var(--bs-muted)}.bs-field .bs-error{color:#a13132;font-weight:600}.bs-mode{display:flex;gap:8px;margin:14px 0;flex-wrap:wrap}.bs-page button,.bs-cta{font:inherit;font-weight:650;cursor:pointer;min-height:44px;border-radius:10px;padding:10px 15px;border:1px solid var(--bs-line);background:#fff;color:var(--bs-purple);text-decoration:none;display:inline-flex;align-items:center;justify-content:center;gap:8px;text-align:center;line-height:1.3}.bs-page button:hover,.bs-cta:hover{background:#f2eefb}.bs-page button[aria-pressed=true]{background:#ede7fa;border:1px solid #ab95dc;color:#38237a}.bs-page button.bs-primary,.bs-cta.bs-primary{background:var(--bs-purple);border-color:var(--bs-purple);color:#fff}.bs-page button.bs-primary:hover,.bs-cta.bs-primary:hover{background:#4d32a6}.bs-page button[disabled]{opacity:.5;cursor:not-allowed}.bs-page button.bs-linkbutton{border:0;background:transparent;padding-inline:2px;white-space:normal}.bs-actions{display:flex;gap:10px;flex-wrap:wrap;margin-top:20px}.bs-actions .bs-primary{flex:1}.bs-info{padding:12px 14px;background:#f4f0fa;color:#4a3c62;border-radius:10px;font-size:12px;margin:12px 0;line-height:1.55}.bs-page details{border-top:1px solid var(--bs-line);margin-top:18px;padding-top:15px}.bs-page summary{cursor:pointer;font-weight:650;min-height:36px;padding:4px 2px;line-height:1.4}.bs-page details .bs-fields{margin-top:12px}.bs-mults{grid-template-columns:repeat(3,minmax(0,1fr))}.bs-result{background:#221b30;color:#fff;border-radius:18px;padding:26px;margin:-27px -27px 22px;min-width:0;border:1px solid #392e4b;border-bottom-left-radius:0;border-bottom-right-radius:0;box-shadow:0 8px 24px #4d31591c}.bs-result .bs-muted{color:#d4cbdf}.bs-result .bs-eyebrow{margin-bottom:8px}.bs-value{font-size:clamp(32px,3.6vw,51px);line-height:1.08;color:#fff;overflow-wrap:anywhere;margin:10px 0 8px!important}.bs-range-label{color:#e5dce9;font-size:13px}.bs-range{margin:18px 0 10px;height:8px;border-radius:999px;background:linear-gradient(90deg,#765db1,#aa92e2,#e0bb82)}.bs-range-ticks{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;font-size:12px;color:#dcd3e7;overflow-wrap:anywhere}.bs-range-ticks>div:nth-child(2){text-align:center}.bs-range-ticks>div:last-child{text-align:right}.bs-range-ticks strong{display:block;color:#fff;font-size:14px;font-variant-numeric:tabular-nums}.bs-report{position:sticky;top:83px;padding-bottom:24px}.bs-report-facts{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:12px 0}.bs-report-facts>div{background:#f7f5f8;border-radius:11px;padding:13px;min-width:0}.bs-report-facts strong{display:block;font-size:21px;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}.bs-note{font-size:12px;color:var(--bs-muted);margin-top:10px!important}.bs-list{list-style:none;padding:0;margin:10px 0;display:grid;gap:8px}.bs-list li{display:flex;gap:9px;align-items:flex-start;color:#4e4857;font-size:13px;line-height:1.5}.bs-list li b{display:block;font-size:13px;color:#292032}.bs-status{width:9px;height:9px;margin-top:5px;border-radius:100%;background:#baa6d5;flex:none}.bs-status.yes{background:#368064}.bs-status.no{background:#ba813f}.bs-next{background:#f1edf9;border-radius:12px;padding:16px;margin-top:19px}.bs-next h3{margin-bottom:6px}.bs-next a{display:flex;margin-top:12px}.bs-report-buttons{display:flex;gap:8px;flex-wrap:wrap;margin-top:14px}.bs-report-buttons button{flex:1}.bs-resources{margin-top:30px;padding:28px}.bs-resources h2{margin-bottom:14px}.bs-resources p{font-size:14px;color:#4f4959;max-width:84ch;margin:8px 0 15px}.bs-resources ul{padding-left:20px;display:grid;gap:9px;margin:10px 0}.bs-resources details p{margin:6px 0 10px}.bs-privacy{font-size:12px;color:var(--bs-muted);margin-top:15px!important}.bs-page [hidden]{display:none!important}.bs-example{font-size:12px;color:#f0c892;font-weight:650;margin-top:8px!important}.bs-alert{padding:12px;background:#fff2e7;color:#714525;border-radius:10px;margin-top:12px;font-size:13px}.bs-statusline{min-height:20px;font-size:12px;color:#4f4858;margin-top:8px!important}.bs-currency{font-feature-settings:'tnum';font-variant-numeric:tabular-nums}.bs-fit{overflow-wrap:anywhere}.bs-footer-links{display:flex;flex-wrap:wrap;gap:12px;margin:13px 0}.bs-page a.bs-cta{text-decoration:none}.bs-page [tabindex="-1"]:focus{outline:none}.bs-print-only{display:none}
@media(max-width:900px){.bs-hero-copy{padding:30px}.bs-layout{grid-template-columns:minmax(0,1fr);gap:18px}.bs-report{position:static}.bs-hero{grid-template-columns:1fr .8fr;min-height:260px}}
@media(max-width:570px){.bs-page{padding:16px 13px 38px}.bs-hero{display:flex;flex-direction:column;border-radius:17px;min-height:0}.bs-hero img{height:180px;min-height:0}.bs-hero-copy{padding:26px 22px;gap:10px}.bs-page h1{font-size:39px}.bs-hero-copy p{font-size:14px}.bs-trust{gap:6px 14px;padding:14px 2px;font-size:12px}.bs-card{padding:19px;border-radius:15px}.bs-result{padding:23px 19px;margin:-19px -19px 18px}.bs-head{flex-direction:column;gap:8px}.bs-fields{grid-template-columns:1fr;gap:12px}.bs-mults{grid-template-columns:repeat(3,minmax(0,1fr));gap:7px}.bs-mults input{padding:9px 7px}.bs-mode{display:grid;grid-template-columns:1fr 1fr}.bs-mode button{font-size:13px;padding:9px}.bs-page h2{font-size:21px}.bs-resources{padding:19px;margin-top:20px}.bs-value{font-size:41px}.bs-range-ticks strong{font-size:12px}}
@media print{body:has(.bs-report-ready) *{visibility:hidden!important}body:has(.bs-report-ready) .bs-report,body:has(.bs-report-ready) .bs-report *{visibility:visible!important}body:has(.bs-report-ready) .bs-report{position:absolute!important;inset:0 auto auto 0!important;width:100%!important;max-width:100%!important;border:0!important;box-shadow:none!important;background:white!important;color:#111!important}body:has(.bs-report-ready) .bs-result{background:white!important;color:#111!important;border:0!important;box-shadow:none!important}body:has(.bs-report-ready) .bs-result *{color:#111!important}body:has(.bs-report-ready) .bs-report-buttons,body:has(.bs-report-ready) .bs-next,body:has(.bs-report-ready) .bs-statusline{display:none!important}.bs-print-only{display:block}.bs-report{break-inside:avoid}}
`;
export function studioMarkup(vi, imageUrl){
 const t=(en,v)=>vi?v:en;
 const field=(key,label,placeholder='',help='')=>`<div class="bs-field"><label for="bs-${key}">${label}</label><input id="bs-${key}" name="${key}" inputmode="decimal" autocomplete="off" placeholder="${placeholder}" aria-describedby="bs-help-${key} bs-error-${key}"><small id="bs-help-${key}">${help}</small><small class="bs-error" id="bs-error-${key}" hidden></small></div>`;
 const select=(key,label,opts)=>`<div class="bs-field"><label for="bs-${key}">${label}</label><select id="bs-${key}" name="${key}" aria-describedby="bs-error-${key}">${opts.map(([v,l])=>`<option value="${v}">${l}</option>`).join('')}</select><small class="bs-error" id="bs-error-${key}" hidden></small></div>`;
 return `<style>${studioCss}</style><div class="bs-page" lang="${vi?'vi':'en'}"><div class="bs-wrap">
 <nav class="bs-breadcrumb" aria-label="${t('Breadcrumb','Điều hướng')}"><a href="/">EmviApp</a><span aria-hidden="true">/</span><span>Business Studio</span></nav>
 <header class="bs-hero"><div class="bs-hero-copy"><div class="bs-eyebrow">EmviApp · Business Studio</div><h1>${t('Know what your salon is worth.','Tiệm của bạn đáng giá bao nhiêu?')}</h1><p>${t('Explore your beauty business value, understand the numbers, and plan your next chapter with confidence.','Tính thử giá trị tiệm, hiểu rõ các con số và tự tin chuẩn bị cho bước tiếp theo.')}</p></div><img src="${imageUrl}" alt="${t('Illustrative image of a prospective salon owner touring a warm contemporary beauty salon','Hình minh họa khách tham quan tiệm beauty với nội thất ấm áp')}" width="1000" height="480" fetchpriority="high"></header>
 <div class="bs-trust"><span>${t('Free to use','Miễn phí')}</span><span>${t('No account required','Không cần tài khoản')}</span><span>${t('Your figures stay in this calculator','Công cụ không gửi số liệu bạn nhập')}</span><span>${t('Transparent assumptions','Giả định minh bạch')}</span></div>
 <div class="bs-layout"><section class="bs-card"><div class="bs-head"><div><h2>${t('Tell us about your business','Thông tin về tiệm')}</h2><p class="bs-muted">${t('All financial figures are annual, in US dollars.','Tất cả số liệu tài chính tính theo năm, bằng USD.')}</p></div><button type="button" data-action="example">${t('Try an example','Xem ví dụ')}</button></div>
 <form data-bs-form novalidate autocomplete="off">
 <div class="bs-section"><h3>${t('Business profile','Loại hình kinh doanh')}</h3><div class="bs-fields">
 ${select('category',t('Beauty business type','Loại tiệm'),categoriesList.map(([k,en,v])=>[k,t(en,v)]))}
 ${select('state',t('State (optional)','Tiểu bang (không bắt buộc)'),[['',t('Select a state','Chọn tiểu bang')],...US_STATES.map(s=>[s,s])])}</div></div>
 <div class="bs-section"><h3>${t('Annual financials','Tài chính hằng năm')}</h3>
 ${field('revenue',t('Total revenue ($)','Tổng doanh thu ($)'),'350000',t('Before business expenses; exclude sales tax collected for the state.','Trước khi trừ chi phí; không tính thuế sales tax thu hộ tiểu bang.'))}
 <div class="bs-mode" role="group" aria-label="${t('Earnings entry method','Cách nhập thu nhập')}"><button type="button" data-mode="quick" aria-pressed="true">${t('Quick estimate','Tính nhanh')}</button><button type="button" data-mode="advanced" aria-pressed="false">${t('Detailed earnings','Tính chi tiết')}</button></div>
 <div data-quick>${field('directSde',t('Annual adjusted owner earnings (SDE) ($)','Thu nhập chủ tiệm đã điều chỉnh (SDE) mỗi năm ($)'),'100000',t('One working owner’s documented earnings before interest, depreciation and income tax; include owner pay only if not already included. Do not enter revenue.','Thu nhập đã điều chỉnh của một chủ trực tiếp làm việc, trước lãi vay, khấu hao và thuế thu nhập; chỉ cộng lương chủ nếu chưa tính. Không nhập doanh thu.'))}</div>
 <div data-advanced hidden><div class="bs-info">${t('Start with pretax net profit from your records. Enter 0 for a confirmed non-applicable adjustment. Never add back a cost already excluded.','Bắt đầu từ lợi nhuận trước thuế theo sổ sách. Nhập 0 nếu khoản điều chỉnh chắc chắn không áp dụng. Không cộng lại chi phí đã loại ra.')}</div><div class="bs-fields">
 ${field('profit',t('Pretax net profit','Lợi nhuận trước thuế'),'45000')}
 ${field('ownerPay',t('One owner pay deducted','Lương một chủ đã trừ'),'45000')}
 ${field('interest',t('Business interest deducted','Lãi vay kinh doanh đã trừ'),'3000')}
 ${field('depreciation',t('Depreciation / amortization deducted','Khấu hao đã trừ'),'5000')}
 ${field('addbacks',t('Documented one-time / personal costs deducted','Chi phí cá nhân / một lần đã trừ'),'2000')}
 ${field('subtract',t('Nonrecurring income / replacement costs','Thu nhập bất thường / chi phí thay thế'),'0')}
 </div></div></div>
 <div class="bs-section"><h3>${t('Scenario assumptions','Giả định để tính thử')}</h3>
 <p class="bs-muted">${t('Earnings × multiple = modeled value. These editable multiples are examples, not reported market averages or live comparable sales.','Thu nhập × hệ số = giá trị tính thử. Các hệ số có thể chỉnh sửa, chỉ là ví dụ chứ không phải số liệu thị trường hoặc giá sang tiệm thực tế.')}</p>
 <div class="bs-fields bs-mults" style="margin-top:12px">${field('low',t('Low ×','Thấp ×'),'1')}${field('mid',t('Middle ×','Giữa ×'),'1.5')}${field('high',t('High ×','Cao ×'),'2.5')}</div>
 ${select('evidence',t('Basis for multiples','Cơ sở chọn hệ số'),[['illustrative',t('Illustrative scenarios only','Chỉ là giả định minh họa')],['provided',t('My own assumptions / adviser input','Giả định của tôi / ý kiến chuyên viên')]])}</div>
 <details data-extra><summary>${t('Optional · sale readiness and assets','Tùy chọn · chuẩn bị sang tiệm và tài sản')}</summary><div class="bs-fields">${checksList.map(([k,en,v])=>select(k,t(en,v),[['unknown',t('Not sure','Chưa rõ')],['yes',t('Yes','Có')],['no',t('Not yet','Chưa')]])).join('')}
 ${field('assetValue',t('Separate resale value of assets','Giá bán lại tài sản riêng'),'30000',t('Not added to the operating valuation.','Không cộng vào giá trị hoạt động của tiệm.'))}${field('assetCosts',t('Asset selling costs','Chi phí bán tài sản'),'5000')}${field('improvement',t('What-if: change earnings (%)','Nếu thu nhập thay đổi (%)'),'10')}</div></details>
 <details data-proceeds><summary>${t('Optional · cash after selling','Tùy chọn · tiền còn lại sau khi sang')}</summary><p class="bs-muted">${t('Use amounts from your own adviser. No state or federal tax rate is applied here; your state is for context only.','Dùng số liệu do CPA hoặc chuyên viên cung cấp. Công cụ chưa tính thuế liên bang hay tiểu bang; tiểu bang chỉ để tham khảo.')}</p><div class="bs-fields">
 ${field('debt',t('Debt paid at closing','Nợ trả khi sang tiệm'),'20000')}${field('fees',t('Selling costs','Chi phí sang tiệm'),'10000')}${field('taxReserve',t('Tax reserve you enter','Khoản dự trù thuế bạn nhập'),'25000')}</div></details>
 <div class="bs-actions"><button type="submit" class="bs-primary">${t('Calculate my salon value','Tính giá trị tiệm')} <span aria-hidden="true">→</span></button><button type="button" data-action="reset">${t('Reset','Xóa hết')}</button></div><p class="bs-statusline" data-form-status role="status"></p></form></section>
 <aside class="bs-card bs-report" data-report tabindex="-1"><div class="bs-result"><div class="bs-eyebrow">${t('Your valuation report','Báo cáo giá trị tiệm')}</div><h2 class="bs-display">${t('Your salon, your next chapter.','Tiệm của bạn, bước đi tiếp theo.')}</h2><p data-range class="bs-value">—</p><p data-range-note class="bs-range-label">${t('Enter your figures to model a value range.','Nhập số liệu để tính thử khoảng giá trị.')}</p><div class="bs-range" aria-hidden="true"></div><div class="bs-range-ticks" data-ticks><div>${t('Low','Thấp')}<strong>—</strong></div><div>${t('Middle','Giữa')}<strong>—</strong></div><div>${t('High','Cao')}<strong>—</strong></div></div><p class="bs-example" data-example hidden>${t('Fictional example · reset to enter your own figures','Số liệu minh họa · xóa hết để nhập số liệu của bạn')}</p></div>
 <div data-report-body><h3>${t('Your numbers, explained','Giải thích các con số')}</h3><div class="bs-report-facts"><div><span class="bs-muted">${t('Annual SDE','SDE mỗi năm')}</span><strong>—</strong></div><div><span class="bs-muted">${t('SDE / revenue','SDE / doanh thu')}</span><strong>—</strong></div></div><p class="bs-muted">${t('Results, assumptions and preparation checklist will appear here.','Kết quả, giả định và danh sách chuẩn bị sẽ hiển thị tại đây.')}</p></div>
 <div class="bs-next"><h3>${t('Thinking about your next move?','Bạn đang tính bước đi tiếp theo?')}</h3><p class="bs-muted">${t('Explore selling your salon or browse available businesses. There is no obligation to list.','Tìm hiểu cách sang tiệm hoặc xem các tiệm đang rao bán. Bạn không bắt buộc phải đăng tin.')}</p><a href="/sell-salon" class="bs-cta bs-primary">${t('Sell my salon','Đăng tin sang tiệm')} →</a><a href="/salons" class="bs-cta">${t('Browse salons','Xem tiệm đang sang')}</a></div>
 <div class="bs-report-buttons"><button type="button" data-action="print" disabled>${t('Print / save PDF','In / lưu PDF')}</button><button type="button" data-action="share">${t('Copy tool link','Copy link công cụ')}</button></div><p data-share-status class="bs-statusline" role="status"></p><p class="bs-privacy">${t('Educational scenario, not a formal appraisal or tax calculation. The calculator does not submit your financial inputs or require an email address. Shared link contains no figures.','Chỉ để tham khảo, không phải chứng thư định giá hay tính thuế. Công cụ không gửi số liệu tài chính bạn nhập và không yêu cầu email. Link chia sẻ không có số liệu.')}</p></aside></div>
 <section class="bs-card bs-resources"><h2 class="bs-display">${t('How to value a beauty business','Cách tính giá trị tiệm beauty')}</h2><p>${t('An operating business is not simply its equipment or monthly sales. This salon valuation calculator models annual adjusted earnings (SDE) using three assumptions you can change. An actual transaction depends on transferable earnings, the lease, staff or renters, customer retention and comparable completed sales. It does not use a live database of sale prices.','Giá trị hoạt động của tiệm không chỉ là máy móc hoặc doanh thu hằng tháng. Công cụ dùng thu nhập đã điều chỉnh mỗi năm (SDE) và ba hệ số bạn có thể thay đổi. Giá sang thực tế còn tùy lợi nhuận có thể duy trì, lease, đội ngũ thợ hoặc người thuê booth, khả năng giữ khách và các giao dịch đã hoàn tất tương tự. Công cụ không có dữ liệu giá sang theo thời gian thực.')}</p>
 <details><summary>${t('Can I value a hair salon, nail salon, barbershop or spa?','Có thể tính giá trị hair salon, tiệm nail, barbershop hay spa không?')}</summary><p>${t('Yes, for an owner-operated service business with credible positive adjusted earnings. Salon suite rental facilities require an occupancy and lease cash-flow analysis; this calculator will not generate a business price for that model.','Có, nếu tiệm cung cấp dịch vụ do chủ trực tiếp vận hành và có số liệu thu nhập đã điều chỉnh dương đáng tin cậy. Đơn vị cho thuê salon suite cần phân tích tỷ lệ lấp đầy và dòng tiền từ hợp đồng thuê; công cụ không đưa ra giá sang cho mô hình đó.')}</p></details>
 <details><summary>${t('Why not add equipment and inventory to the result?','Tại sao không cộng tất cả máy móc và hàng tồn kho vào kết quả?')}</summary><p>${t('Equipment needed to produce earnings may already be reflected in an operating-business valuation. Adding it again can overstate value. A separate resale scenario is shown only when you enter asset figures.','Thiết bị dùng để tạo ra thu nhập có thể đã được phản ánh trong giá trị hoạt động của tiệm. Cộng thêm một lần nữa có thể làm giá trị bị thổi phồng. Công cụ chỉ hiển thị riêng giá bán lại tài sản khi bạn nhập số liệu.')}</p></details>
 <details><summary>${t('How much tax will I pay when selling my salon?','Sang tiệm phải đóng bao nhiêu thuế?')}</summary><p>${t('Tax depends on the state, tax year, entity, tax basis, asset allocation and other income. This tool does not compute tax liability. Enter a reserve supplied by your tax professional to model cash after sale.','Thuế phụ thuộc vào tiểu bang, năm thuế, loại hình doanh nghiệp, giá vốn tính thuế, cách phân bổ tài sản và các nguồn thu nhập khác. Công cụ chưa tính số thuế phải đóng. Nhập khoản dự trù theo CPA để tính thử số tiền còn lại sau khi sang.')}</p><a href="https://www.irs.gov/businesses/small-businesses-self-employed/sale-of-a-business" target="_blank" rel="noopener noreferrer">IRS · Sale of a business ↗</a></details>
 <details><summary>${t('Is this a professional appraisal?','Đây có phải kết quả định giá chính thức không?')}</summary><p>${t('No. Use the results as educational scenarios and review your financials, comparable sales and transaction terms with a qualified valuation professional and CPA before agreeing on a price.','Không. Hãy dùng kết quả để tham khảo, sau đó kiểm tra tài chính, các giao dịch tương tự và điều khoản mua bán với chuyên viên định giá và CPA trước khi thỏa thuận giá.')}</p></details>
 <div class="bs-footer-links"><a href="/blog/should-i-sell-my-salon">${t('Should I sell my salon?','Khi nào nên sang tiệm?')}</a><a href="/blog/salon-suite-rental-cost-independent-beauty-business">${t('Understand salon suite costs','Chi phí thuê salon suite')}</a><a href="/blog">${t('EmviApp Journal','EmviApp Journal')}</a><a href="https://www.sba.gov/counseling/manage-your-business/" target="_blank" rel="noopener noreferrer">US Small Business Administration ↗</a></div>
 </section>
 </div></div>`;
}
export function proceeds(input, result) {
  const keys=['debt','fees','taxReserve'];
  const any=keys.some(k=>input[k]!=='' && input[k]!=null);
  const errors={};
  if(!any) return {value:null,errors};
  const values=keys.map(k=>readNumber(input,k,errors));
  if(Object.keys(errors).length || !result?.estimate) return {value:null,errors};
  const total=dollars(values.reduce((sum,v)=>sum+cents(v),0));
  return {value:{total,net:result.estimate.map(v=>dollars(cents(v)-cents(total)))},errors};
}
export function mountStudio(root, vi, model) {
  const t=(en,v)=>vi?v:en;
  const form=root.querySelector('[data-bs-form]');
  const report=root.querySelector('[data-report]');
  const body=root.querySelector('[data-report-body]');
  const originalBody=body.innerHTML;
  const range=root.querySelector('[data-range]');
  const rangeNote=root.querySelector('[data-range-note]');
  const ticks=root.querySelector('[data-ticks]');
  const originalTicks=ticks.innerHTML;
  const status=root.querySelector('[data-form-status]');
  const shareStatus=root.querySelector('[data-share-status]');
  const printButton=root.querySelector('[data-action="print"]');
  const money=n=>new Intl.NumberFormat(vi?'vi-VN':'en-US',{style:'currency',currency:'USD',maximumFractionDigits:0}).format(n);
  const percent=n=>new Intl.NumberFormat(vi?'vi-VN':'en-US',{maximumFractionDigits:1}).format(n)+'%';
  const errorMessage=(code)=>({
    required:t('Enter an amount or 0 if confirmed.','Nhập số tiền hoặc 0 nếu chắc chắn.'),
    positive:t('Enter a number greater than zero.','Nhập số lớn hơn 0.'),
    order:t('Use low ≤ middle ≤ high.','Hệ số thấp ≤ giữa ≤ cao.'),
    number:t('Enter a valid amount (up to 2 decimal places).','Nhập số hợp lệ (tối đa 2 chữ số thập phân).'),
    change:t('Enter a change between −100% and 1,000%.','Nhập mức thay đổi từ −100% đến 1.000%.'),
    choice:t('Select a valid option.','Chọn mục hợp lệ.')
  }[code]||t('Check this field.','Kiểm tra lại mục này.'));
  const labels={directSde:t('Entered SDE','SDE đã nhập'),profit:t('Pretax net profit','Lợi nhuận trước thuế'),ownerPay:t('One owner pay','Lương một chủ'),interest:t('Interest','Lãi vay'),depreciation:t('Depreciation / amortization','Khấu hao'),addbacks:t('Documented add-backs','Chi phí hợp lệ cộng lại'),subtract:t('Replacement costs / other adjustments','Chi phí thay thế / điều chỉnh khác')};
  const field=k=>form.elements.namedItem(k);
  function sync(){
    for (const k of Object.keys(model.input)) if(field(k)) field(k).value=model.input[k];
    root.querySelector('[data-quick]').hidden=model.input.mode!=='quick';
    root.querySelector('[data-advanced]').hidden=model.input.mode!=='advanced';
    for(const btn of root.querySelectorAll('[data-mode]')) btn.setAttribute('aria-pressed',String(btn.dataset.mode===model.input.mode));
  }
  function showErrors(errors, focus=false){
    for(const el of form.querySelectorAll('input,select')){
      const error=root.querySelector('#bs-error-'+el.name);
      if(!error)continue;
      const code=errors[el.name];
      error.hidden=!code;error.textContent=code?errorMessage(code):'';
      if(code) el.setAttribute('aria-invalid','true'); else el.removeAttribute('aria-invalid');
    }
    const first=Object.keys(errors)[0];
    if(focus&&first&&field(first)){const el=field(first);const details=el.closest('details');if(details)details.open=true;el.focus();}
    status.textContent=first?t('Check the highlighted fields.','Vui lòng kiểm tra các mục được đánh dấu.'): '';
  }
  function clear(){
    report.classList.remove('bs-report-ready');printButton.disabled=true;
    range.textContent='—';rangeNote.textContent=t('Enter your figures to model a value range.','Nhập số liệu để tính thử khoảng giá trị.');ticks.innerHTML=originalTicks;body.innerHTML=originalBody;
    root.querySelector('[data-example]').hidden=true;
  }
  function render(focus=false){
    const r=calculate(model.input);
    const p=proceeds(model.input,r.ok?r:null);
    const errors={...(r.ok?{}:r.errors),...p.errors};
    showErrors(errors,focus);
    if(!r.ok){clear();return;}
    const ex=model.example;
    root.querySelector('[data-example]').hidden=!ex;
    report.classList.add('bs-report-ready');printButton.disabled=false;
    range.textContent=r.estimate?money(r.estimate[0])+' – '+money(r.estimate[2]):t('Not estimated','Chưa thể tính');
    rangeNote.textContent=r.estimate?t('Modeled range · not a verified sale price','Khoảng giá trị tính thử · không phải giá giao dịch đã xác minh'):t('This model cannot responsibly price this business.','Mô hình chưa thể đưa ra giá trị đáng tin cậy cho tiệm này.');
    ticks.innerHTML=r.estimate?r.estimate.map((v,i)=>'<div>'+[t('Low','Thấp'),t('Middle','Giữa'),t('High','Cao')][i]+'<strong>'+money(v)+'</strong></div>').join(''):originalTicks;
    const category=categoriesList.find(x=>x[0]===r.category);
    const state=US_STATES.includes(model.input.state)?model.input.state:'';
    const reasonText={nonpositive:t('Zero or negative earnings: use a separate asset or turnaround analysis.','Thu nhập bằng 0 hoặc âm: cần phân tích tài sản hoặc khả năng phục hồi riêng.'),exceedsRevenue:t('Adjusted earnings exceed revenue: reconcile your records before pricing.','Thu nhập đã điều chỉnh cao hơn doanh thu: kiểm tra lại sổ sách trước khi định giá.'),suiteModel:t('Suite operators need a rental occupancy and lease cash-flow model, not this service-business multiple.','Đơn vị cho thuê salon suite cần phân tích tỷ lệ lấp đầy và dòng tiền từ lease, thay vì hệ số của tiệm dịch vụ.')};
    const statusText={yes:t('Reported ready','Đã chuẩn bị'),no:t('Needs attention','Cần chuẩn bị thêm'),unknown:t('Not reviewed','Chưa kiểm tra')};
    const checklist=r.checks.map(c=>{const info=checksList.find(x=>x[0]===c.key);return '<li><span class="bs-status '+c.status+'"></span><div><b>'+t(info[1],info[2])+' · '+statusText[c.status]+'</b>'+(c.status==='yes'?'':t(info[3],info[4]))+'</div></li>';}).join('');
    const rows=r.items.map(item=>'<li><div>'+labels[item.key]+' <b>'+money(item.value)+'</b></div></li>').join('');
    body.innerHTML='<p class="bs-print-only bs-muted">EmviApp Business Studio · '+(ex?t('Fictional example','Số liệu minh họa'):t('User-provided figures','Số liệu do bạn nhập'))+'</p><h3>'+t('Your numbers, explained','Giải thích các con số')+'</h3><p class="bs-note">'+t(category[1],category[2])+(state?' · '+state:'')+' · '+t('Annual revenue','Doanh thu mỗi năm')+' '+money(r.revenue)+'</p><div class="bs-report-facts"><div><span class="bs-muted">'+t('Annual SDE','SDE mỗi năm')+'</span><strong>'+money(r.sde)+'</strong></div><div><span class="bs-muted">'+t('SDE / revenue','SDE / doanh thu')+'</span><strong>'+percent(r.margin)+'</strong></div></div>'
      +(r.reasons.length?'<div class="bs-alert">'+r.reasons.map(k=>reasonText[k]).join('<br>')+'</div>':'')
      +'<p class="bs-note">'+(r.evidence==='provided'?t('Your selected assumptions; not independently verified.','Giả định bạn chọn; chưa được xác minh độc lập.'):t('Illustrative multiples only, not market averages.','Hệ số minh họa, không phải mức trung bình thị trường.'))+' '+t('Multiples:','Hệ số:')+' '+r.multiples.map(x=>x+'×').join(' / ')+'</p>'
      +'<details><summary>'+t('Review the earnings calculation','Xem cách tính thu nhập')+'</summary><ul class="bs-list">'+rows+'</ul><p class="bs-note">'+t('Values rounded to the nearest whole dollar; modeled price rounded to $100.','Số tiền làm tròn đến USD; giá trị tính thử làm tròn đến $100.')+'</p></details>'
      +(r.whatIf?'<div class="bs-section"><h3>'+t('What if earnings change?','Nếu thu nhập thay đổi?')+'</h3><p class="bs-muted">'+t('At the same middle multiple,','Giữ nguyên hệ số giữa,')+' '+percent(r.whatIf.percent)+' '+t('earnings change models','thay đổi thu nhập cho kết quả')+' <strong class="bs-fit">'+money(r.whatIf.value)+'</strong>. '+t('Not a forecast.','Không phải dự báo.')+'</p></div>':'')
      +(r.assets?'<div class="bs-section"><h3>'+t('Separate asset resale scenario','Tính riêng giá bán lại tài sản')+'</h3><p class="bs-muted">'+money(r.assets.gross)+' − '+money(r.assets.costs)+' = <strong class="bs-fit">'+money(r.assets.net)+'</strong>. '+t('Not added to the operating valuation.','Không cộng vào giá trị hoạt động của tiệm.')+'</p></div>':'')
      +(p.value?'<div class="bs-section"><h3>'+t('Cash after selling · scenario','Tiền còn lại sau khi sang · tính thử')+'</h3><div class="bs-report-facts"><div><span class="bs-muted">'+t('Reserve & costs entered','Dự trù và chi phí đã nhập')+'</span><strong>'+money(p.value.total)+'</strong></div><div><span class="bs-muted">'+t('Middle cash scenario','Tiền còn lại (mức giữa)')+'</span><strong>'+money(p.value.net[1])+'</strong></div></div><p class="bs-muted">'+t('Low to high: ','Từ thấp đến cao: ')+money(p.value.net[0])+' – '+money(p.value.net[2])+'. '+t('Assumes a cash sale and expenses entered by you. No tax liability computed.','Giả định bán nhận tiền mặt và chi phí do bạn nhập. Chưa tính số thuế phải đóng.')+'</p></div>':'')
      +'<div class="bs-section"><h3>'+t('Prepare for a real valuation','Chuẩn bị để định giá thực tế')+'</h3><p class="bs-note">'+t('Self-reported checks only; they do not change the multiples.','Các mục do bạn tự đánh giá; không tự thay đổi hệ số.')+'</p><ul class="bs-list">'+checklist+'</ul></div>';
    if(focus&&!Object.keys(errors).length){report.focus({preventScroll:true});if(window.matchMedia('(max-width: 900px)').matches)report.scrollIntoView({block:'start',behavior:'auto'});}
  }
  function inputListener(e){
    const el=e.target;
    if(!el.name||!(el.name in model.input))return;
    let v=el.value.trim();
    if(el.tagName==='INPUT'&&/^\$?\s*-?\d{1,3}(,\d{3})+(\.\d{0,2})?$/.test(v)) v=v.replace(/[$,\s]/g,'');
    model.input={...model.input,[el.name]:v};
    if(!model.submitted)showErrors({});
    else render();
  }
  function submit(e){e.preventDefault(); model.submitted=true; render(true);}
  async function click(e){
    const button=e.target.closest('button');
    if(!button)return;
    if(button.dataset.mode){
      model.input={...model.input,mode:button.dataset.mode}; sync();
      model.submitted=false;clear();showErrors({});return;
    }
    switch(button.dataset.action){
      case 'example':
        model.input={...SAMPLE};model.example=true;model.submitted=true;sync();render();break;
      case 'reset':
        model.input={...DEFAULTS};model.example=false;model.submitted=false;sync();clear();showErrors({});shareStatus.textContent='';break;
      case 'print':if(report.classList.contains('bs-report-ready'))window.print();break;
      case 'share':try{
        await navigator.clipboard.writeText('https://www.emvi.app/salon-worth');shareStatus.textContent=t('Calculator link copied.','Đã copy link công cụ.');
      }catch{shareStatus.textContent='https://www.emvi.app/salon-worth';}break;
    }
  }
  sync();if(model.submitted)render(); else clear();
  form.addEventListener('submit',submit);form.addEventListener('input',inputListener);root.addEventListener('click',click);
  return ()=>{form.removeEventListener('submit',submit);form.removeEventListener('input',inputListener);root.removeEventListener('click',click);};
}
