import React from 'react'
import {createRoot} from 'react-dom/client'
import '../../index.css'
import Desk from '../../pages/admin/MarketingDesk'
import {simulation} from './simulation.mjs'

const client=simulation()
createRoot(document.getElementById('root')).render(
  <main className="min-h-screen bg-background text-foreground px-4 py-8">
    <section className="mx-auto mb-6 max-w-6xl rounded-2xl bg-primary p-5 text-primary-foreground">
      <h2 className="text-lg font-semibold">Practice mode · This tab only</h2>
      <p>Use fictional details. Approvals are simulated and reset on reload. No database, uploads or publishing.</p>
      <p className="mt-2">Choose Resume permitted work, check a bilingual draft, then try Stop marketing.</p>
    </section>
    <a className="mx-auto mb-5 block max-w-6xl text-primary underline" href="/phone-test.html">Try phone sign-up and sign-in · Dùng thử bằng số điện thoại</a>
    <Desk uid="practice" supabase={client} sandbox/>
  </main>
)
