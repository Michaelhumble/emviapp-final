import React,{useState} from 'react'
import {createRoot} from 'react-dom/client'
import '../../index.css'
import {Button} from '@/components/ui/button'
import {practicePhone,displaySample} from './phone.mjs'

function Phone(){
  const [demo]=useState(()=>practicePhone())
  const [vi,language]=useState(false)
  const [number,setNumber]=useState('(408) 555-0101')
  const [code,setCode]=useState('')
  const [result,setResult]=useState('')
  const [error,show]=useState('')
  const t=(en,vn)=>vi?vn:en
  function reset(value){
    demo.cancel();setNumber(value);setResult('');setCode('');show('')
  }
  function submit(event){
    event.preventDefault();show('')
    if(!code){
      const next=demo.request(number)
      if(!next){show('number');return}
      setNumber(displaySample(number));setCode(next);return
    }
    const status=demo.verify(new FormData(event.currentTarget).get('code'))
    event.currentTarget.reset()
    if(status==='wrong'){show(status);return}
    setCode('')
    if(status==='expired')show(status)
    else setResult(status)
  }
  const input='mt-2 w-full rounded-xl border bg-background p-3 text-lg'
  return <main lang={vi?'vi':'en'} className="min-h-screen bg-background px-4 py-10 text-foreground">
    <div className="mx-auto max-w-md space-y-5">
      <header className="flex items-center justify-between">
        <strong className="text-xl text-primary">EmviApp</strong>
        <Button variant="outline" onClick={()=>language(!vi)}>{vi?'English':'Tiếng Việt'}</Button>
      </header>
      <p className="rounded-xl bg-muted p-4 text-sm">{t('Practice only. Use a sample number below. No text messages, real accounts or founder access.','Chỉ dùng thử với số mẫu bên dưới. Không gửi tin nhắn, tạo tài khoản thật hay cấp quyền quản trị.')}</p>
      <section className="space-y-5 rounded-2xl border bg-card p-6 shadow-sm">
        {result?<div role="status" className="space-y-4">
          <h1 className="text-2xl font-semibold">{result==='created'?t('Your test account is ready','Đã tạo tài khoản thử'):t('Welcome back!','Mừng bạn quay lại!')}</h1>
          <p>{t('Sign out and use the same number to try signing in again. Refresh to reset this demo.','Đăng xuất rồi dùng lại số này để thử đăng nhập. Tải lại trang để làm lại từ đầu.')}</p>
          <Button onClick={()=>reset(number)}>{t('Sign out','Đăng xuất')}</Button>
        </div>:<form onSubmit={submit} className="space-y-5" autoComplete="off">
          <h1 className="text-2xl font-semibold">{code?t('Enter the practice code','Nhập mã dùng thử'):t('Continue with your phone','Dùng số điện thoại')}</h1>
          {code?<div key="code" className="space-y-4">
            <p>{number}</p>
            <p className="rounded-xl bg-muted p-4">{t('Practice code · 2 minutes','Mã dùng thử · 2 phút')} <strong className="block text-2xl tracking-widest">{code}</strong></p>
            <label className="block">{t('Six digits','6 chữ số')}<input autoFocus required name="code" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} className={input}/></label>
            <Button type="button" variant="outline" onClick={()=>reset(number)}>{t('Change number or restart','Đổi số hoặc thử lại')}</Button>
          </div>:<div key="phone" className="space-y-4">
            <div className="flex flex-wrap gap-2">{['(408) 555-0101','(408) 555-0102'].map((value,i)=><Button type="button" variant={number===value?'default':'outline'} key={value} onClick={()=>reset(value)}>{i?t('Returning · 0102','Đã có · 0102'):t('Try · 0101','Thử · 0101')}</Button>)}</div>
            <label className="block">{t('US phone number · 10 digits','Số điện thoại Mỹ · 10 chữ số')}<input type="tel" inputMode="numeric" placeholder="(408) 555-0101" autoComplete="off" required value={number} onChange={e=>{show('');setNumber(e.target.value)}} maxLength={20} className={input}/></label>
          </div>}
          {error&&<p role="alert" className="text-destructive">{error==='wrong'?t('Try the code shown above.','Nhập lại mã bên trên nha.'):error==='expired'?t('Request a new practice code.','Lấy mã dùng thử mới nha.'):t('Choose a fictional number above.','Chọn số mẫu bên trên nha.')}</p>}
          <Button type="submit" className="w-full">{code?t('Verify','Xác nhận'):t('Get practice code','Lấy mã dùng thử')}</Button>
        </form>}
      </section>
    </div>
  </main>
}
createRoot(document.getElementById('root')).render(<Phone/>)
