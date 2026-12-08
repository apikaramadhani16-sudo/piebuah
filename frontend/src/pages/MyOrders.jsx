import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ClipboardList } from 'lucide-react'
import Navbar from '../components/Navbar'
import OrderCard from '../components/OrderCard'
import { useAuth } from '../context/AuthContext'
import api, { getErrorMessage } from '../lib/api'

export default function MyOrders() {
  const { user } = useAuth()
  const [orders, setOrders] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/orders/mine')
      .then(({ data }) => setOrders(data.orders))
      .catch((requestError) => setError(getErrorMessage(requestError)))
      .finally(() => setLoading(false))
  }, [])

  return (
    <>
      <Navbar />
      <main className="min-h-[calc(100vh-70px)] bg-[#fffdf9] py-12 sm:py-16">
        <div className="page-wrap max-w-5xl">
          <span className="eyebrow">Halo, {user?.name}</span>
          <h1 className="section-title mt-2">Riwayat Pesanan</h1>
          <p className="mt-2 text-sm text-muted">Semua pesanan yang dibuat saat Anda masuk akan tersimpan di sini.</p>
          {error && <p role="alert" className="mt-6 rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</p>}
          {loading ? <p className="py-16 text-center text-sm text-muted">Memuat riwayat pesanan...</p> : orders.length ? (
            <div className="mt-7 grid gap-4 md:grid-cols-2">{orders.map((order) => <OrderCard key={order.id} order={order} />)}</div>
          ) : !error ? (
            <div className="mt-8 rounded-3xl border border-dashed border-cocoa/20 bg-white px-6 py-14 text-center">
              <ClipboardList className="mx-auto text-caramel" size={32} />
              <h2 className="mt-3 font-display text-2xl font-bold text-cocoa">Belum ada pesanan</h2>
              <p className="mt-2 text-sm text-muted">Pesanan yang dibuat setelah masuk ke akun akan muncul di halaman ini.</p>
              <Link className="button button-primary mx-auto mt-5" to="/#pesan">Pesan Pie Buah</Link>
            </div>
          ) : null}
        </div>
      </main>
    </>
  )
}
