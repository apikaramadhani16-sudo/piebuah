export function formatRupiah(value) {
  return `Rp${new Intl.NumberFormat('id-ID').format(value || 0)}`
}

export function formatDate(value) {
  return new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value))
}

export const statusLabels = {
  pending: 'Menunggu konfirmasi',
  processed: 'Sedang diproses',
  completed: 'Selesai',
  cancelled: 'Dibatalkan',
}
