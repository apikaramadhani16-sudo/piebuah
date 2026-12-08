import { MessageCircle } from 'lucide-react'
import { formatDate, formatRupiah, statusLabels } from '../lib/format'

const adminPhone = (import.meta.env.VITE_ADMIN_WHATSAPP || '6288989815771').replace(/\D/g, '')

export default function OrderCard({ order }) {
  const message = `Halo, saya ingin menanyakan pesanan ${order.public_code} atas nama ${order.customer_name}.`

  return (
    <article className="rounded-2xl border border-cocoa/10 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">ID pesanan #{order.id}</p>
          <h3 className="mt-1 break-all font-bold text-cocoa">{order.public_code.slice(0, 8).toUpperCase()}</h3>
        </div>
        <span className={`status-pill status-${order.status}`}>{statusLabels[order.status] || order.status}</span>
      </div>
      <p className="mt-3 text-xs text-muted">{formatDate(order.created_at)}</p>
      <div className="mt-4 space-y-3 text-sm text-ink">
        {order.items?.map((item) => <div key={item.id}><strong>{item.product?.name || 'Produk'} × {item.quantity}</strong><p className="text-xs text-muted">{item.toppings?.map((topping) => topping.name.replace('Potongan buah ', '')).join(', ') || 'Tanpa topping'}</p></div>)}
        <div className="border-t border-cocoa/10 pt-3 text-xs leading-5 text-muted">
          <p><strong className="text-ink">Pengiriman:</strong> {order.delivery_method === 'pickup' ? 'Diambil sendiri (Pickup)' : 'Diantar (Delivery)'}</p>
          <p>{order.delivery_address || 'Alamat belum tersedia'}</p>
          <p className="mt-1"><strong className="text-ink">Pembayaran:</strong> {order.payment_method === 'cash' ? 'Tunai (Cash)' : order.payment_method === 'bca_transfer' ? 'Transfer Bank BCA' : 'Belum tercatat'}</p>
        </div>
      </div>
      <div className="mt-4 flex items-center justify-between border-t border-cocoa/10 pt-4">
        <strong className="text-lg text-cocoa">{formatRupiah(order.total_amount)}</strong>
        <a className="button button-outline !px-3 !py-2 text-xs" href={`https://wa.me/${adminPhone}?text=${encodeURIComponent(message)}`} target="_blank" rel="noreferrer">
          <MessageCircle size={15} /> Hubungi Admin
        </a>
      </div>
    </article>
  )
}
