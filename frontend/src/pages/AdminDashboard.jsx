import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, CakeSlice, Wallet } from 'lucide-react'
import Navbar from '../components/Navbar'
import StatCard from '../components/StatCard'
import { formatDate, formatRupiah, statusLabels } from '../lib/format'
import api, { getErrorMessage } from '../lib/api'

export default function AdminDashboard() {
  const [stats, setStats] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    setError('')
    api.get('/admin/stats')
      .then(({ data }) => setStats(data))
      .catch((requestError) => setError(getErrorMessage(requestError)))
  }, [])

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-[#fffdf9] py-10 sm:py-14">
        <div className="page-wrap">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div><span className="eyebrow">Ringkasan toko</span><h1 className="section-title mt-2">Dashboard Admin</h1><p className="mt-2 text-sm text-muted">Pantau penjualan dan pesanan NIAL KITCHEN.</p></div>
            <Link className="button button-outline !px-4 !py-2.5" to="/admin/orders">Semua pesanan <ArrowRight size={15} /></Link>
          </div>
          {error && <p role="alert" className="mt-6 rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</p>}
          <div className="mt-7 grid gap-4 sm:grid-cols-2">
            <StatCard icon={Wallet} label="Total penjualan" value={formatRupiah(stats?.revenue)} />
            <StatCard icon={CakeSlice} label="Pie terjual" value={stats?.pies_sold ?? '—'}  />
          </div>
          <div className="mt-6">
            <section className="overflow-hidden rounded-2xl border border-cocoa/10 bg-white">
              <div className="flex items-center justify-between p-5 sm:px-6"><h2 className="font-display text-xl font-bold text-cocoa">Pesanan Terbaru</h2><Link to="/admin/orders" className="text-xs font-semibold text-caramel hover:underline">Lihat semua</Link></div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[560px] text-left text-xs">
                  <thead className="bg-cream/70 text-muted"><tr><th className="px-5 py-3 font-medium">Pelanggan</th><th className="px-4 py-3 font-medium">Tanggal</th><th className="px-4 py-3 font-medium">Jumlah</th><th className="px-4 py-3 font-medium">Total</th><th className="px-4 py-3 font-medium">Status</th></tr></thead>
                  <tbody className="divide-y divide-cocoa/5">{(stats?.recent_orders || []).map((order) => <tr key={order.id}><td className="px-5 py-3"><strong className="block text-ink">{order.customer_name}</strong><span className="text-[10px] text-muted">{order.public_code.slice(0, 8).toUpperCase()}</span></td><td className="px-4 py-3 text-muted">{formatDate(order.created_at)}</td><td className="px-4 py-3 text-ink">{order.items?.[0]?.quantity || 0} pie</td><td className="px-4 py-3 font-semibold text-cocoa">{formatRupiah(order.total_amount)}</td><td className="px-4 py-3"><span className={`status-pill status-${order.status}`}>{statusLabels[order.status]}</span></td></tr>)}</tbody>
                </table>
                {stats && !stats.recent_orders.length && <p className="py-12 text-center text-sm text-muted">Belum ada pesanan masuk.</p>}
              </div>
            </section>
          </div>
        </div>
      </main>
    </>
  )
}
