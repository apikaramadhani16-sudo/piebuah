import { useEffect, useState } from 'react'
import { CakeSlice, Wallet } from 'lucide-react'
import Navbar from '../components/Navbar'
import StatCard from '../components/StatCard'
import { formatDate, formatRupiah, statusLabels } from '../lib/format'
import api, { getErrorMessage } from '../lib/api'

const statuses = ['processed', 'completed']

export default function AdminDashboard() {
  const [stats, setStats] = useState(null)
  const [orders, setOrders] = useState([])
  const [page, setPage] = useState(1)
  const [lastPage, setLastPage] = useState(1)
  const [loadingOrders, setLoadingOrders] = useState(true)
  const [loadingId, setLoadingId] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api.get('/admin/stats')
      .then(({ data }) => setStats(data))
      .catch((requestError) => setError(getErrorMessage(requestError)))
  }, [])

  useEffect(() => {
    setLoadingOrders(true)
    api.get('/admin/orders', { params: { page } })
      .then(({ data }) => {
        setOrders(data.orders.data)
        setLastPage(data.orders.last_page)
      })
      .catch((requestError) => setError(getErrorMessage(requestError)))
      .finally(() => setLoadingOrders(false))
  }, [page])

  async function updateStatus(order, status) {
    setError('')
    setLoadingId(order.id)
    try {
      const { data } = await api.patch(`/admin/orders/${order.id}/status`, { status })
      setOrders((current) => current.map((item) => item.id === order.id ? data.order : item))
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    } finally {
      setLoadingId(null)
    }
  }

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-[#fffdf9] py-10 sm:py-14">
        <div className="page-wrap">
          <div>
            <span className="eyebrow">Ringkasan toko</span>
            <h1 className="section-title mt-2">Dashboard Admin</h1>
            <p className="mt-2 text-sm text-muted">Pantau penjualan dan pesanan NIAL KITCHEN.</p>
          </div>
          {error && <p role="alert" className="mt-6 rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</p>}

          <div className="mt-7 grid gap-4 sm:grid-cols-2">
            <StatCard icon={Wallet} label="Total penjualan" value={formatRupiah(stats?.revenue)} />
            <StatCard icon={CakeSlice} label="Pie terjual" value={stats?.pies_sold ?? '—'} />
          </div>

          <section className="mt-6 overflow-hidden rounded-2xl border border-cocoa/10 bg-white">
            <div className="p-5 sm:px-6">
              <h2 className="font-display text-xl font-bold text-cocoa">Riwayat Pesanan</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1150px] text-left text-xs">
                <thead className="bg-cream/70 text-muted">
                  <tr>
                    <th className="px-5 py-4 font-medium">Customer</th>
                    <th className="px-4 py-4 font-medium">Item pesanan</th>
                    <th className="px-4 py-4 font-medium">Total</th>
                    <th className="px-4 py-4 font-medium">Pengiriman & alamat</th>
                    <th className="px-4 py-4 font-medium">Pembayaran</th>
                    <th className="px-4 py-4 font-medium">Waktu</th>
                    <th className="px-4 py-4 font-medium">Status pesanan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-cocoa/5">
                  {orders.map((order) => (
                    <tr key={order.id}>
                      <td className="px-4 py-4">
                        <strong className="block text-ink">{order.customer_name}</strong>
                        <span className="mt-1 block text-muted">{order.customer_phone}</span>
                        <span className="mt-1 block text-muted">{order.user?.email || 'Akun customer tidak tersedia'}</span>
                      </td>
                      <td className="px-4 py-4 text-ink">
                        {order.items?.map((item) => (
                          <p key={item.id} className="mb-1 last:mb-0">
                            {item.product?.name || 'Produk'} × {item.quantity}
                            <span className="block text-[10px] text-muted">
                              {item.toppings?.map((topping) => topping.name.replace('Potongan buah ', '')).join(', ') || 'Tanpa topping'}
                            </span>
                          </p>
                        ))}
                      </td>
                      <td className="px-4 py-4 font-semibold text-cocoa">{formatRupiah(order.total_amount)}</td>
                      <td className="max-w-64 px-4 py-4 text-ink">
                        <strong>
                          {order.delivery_method === 'pickup'
                            ? 'Diambil sendiri (Pickup)'
                            : order.delivery_method === 'delivery'
                              ? 'Diantar (Delivery)'
                              : 'Belum tercatat'}
                        </strong>
                        <p className="mt-1 whitespace-normal text-[10px] leading-4 text-muted">
                          {order.delivery_address || 'Alamat belum tersedia'}
                        </p>
                      </td>
                      <td className="px-4 py-4 text-ink">
                        {order.payment_method === 'cash'
                          ? 'Tunai (Cash)'
                          : order.payment_method === 'bca_transfer'
                            ? 'Transfer Bank BCA'
                            : 'Belum tercatat'}
                      </td>
                      <td className="px-4 py-4 text-muted">{formatDate(order.created_at)}</td>
                      <td className="px-4 py-4">
                        <div className="flex flex-col gap-2">
                          {!statuses.includes(order.status) && (
                            <span className={`status-pill status-${order.status}`}>
                              {statusLabels[order.status] || order.status}
                            </span>
                          )}
                          <select
                            aria-label={`Status pesanan ${order.customer_name}`}
                            disabled={loadingId === order.id}
                            value={statuses.includes(order.status) ? order.status : ''}
                            onChange={(event) => updateStatus(order, event.target.value)}
                            className="form-input !mt-0 min-w-40 bg-white !px-2 !py-2 text-xs"
                          >
                            {!statuses.includes(order.status) && <option value="" disabled>Pilih status</option>}
                            {statuses.map((status) => (
                              <option key={status} value={status}>{statusLabels[status]}</option>
                            ))}
                          </select>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {!loadingOrders && !orders.length && !error && (
                <p className="py-16 text-center text-sm text-muted">Belum ada pesanan.</p>
              )}
              {loadingOrders && (
                <p className="py-16 text-center text-sm text-muted">Memuat riwayat pesanan...</p>
              )}
            </div>
          </section>

          {lastPage > 1 && (
            <div className="mt-5 flex items-center justify-between text-xs text-muted">
              <button
                disabled={page === 1}
                onClick={() => setPage((current) => current - 1)}
                className="button button-outline !px-4 !py-2 disabled:opacity-40"
              >
                Sebelumnya
              </button>
              <span>Halaman {page} dari {lastPage}</span>
              <button
                disabled={page === lastPage}
                onClick={() => setPage((current) => current + 1)}
                className="button button-outline !px-4 !py-2 disabled:opacity-40"
              >
                Berikutnya
              </button>
            </div>
          )}
        </div>
      </main>
    </>
  )
}
