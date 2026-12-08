const toppingCards = [
  {
    name: 'Potongan buah Anggur',
    slug: 'anggur',
    emoji: '🍇',
    image: '/images/anggur.png',
  },
  {
    name: 'Potongan buah Kiwi',
    slug: 'kiwi',
    emoji: '🥝',
    image: '/images/kiwi.jpg',
  },
  {
    name: 'Potongan buah Nanas',
    slug: 'nanas',
    emoji: '🍍',
    image: '/images/nanas.jpg',
  },
  {
    name: 'Potongan buah Strawberry',
    slug: 'strawberry',
    emoji: '🍓',
    image: '/images/strawberry.jpg',
  },
]

export function getToppingVisual(slug) {
  return toppingCards.find((topping) => topping.slug === slug) || toppingCards[0]
}

export default function TopingSelector({ toppings, selected, onChange, limitMessage = true }) {
  const atLimit = selected.length >= 3

  function toggle(id) {
    const isSelected = selected.includes(id)
    if (isSelected) {
      onChange(selected.filter((item) => item !== id))
    } else if (selected.length < 3) {
      onChange([...selected, id])
    }
  }

  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-2">
        <h3 className="text-sm font-bold text-ink">Pilih Topping Buah</h3>
        <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${atLimit ? 'bg-amber-100 text-amber-900' : 'bg-caramel/10 text-caramel'}`}>
          {selected.length}/3 dipilih
        </span>
      </div>
      {limitMessage && <p className="mb-3 text-xs leading-relaxed text-muted">Pilih maksimal 3 dari 4 topping. Harga tetap Rp3.000 per pie.</p>}
      <div className="grid grid-cols-2 gap-2.5">
        {toppings.map((topping) => {
          const visual = getToppingVisual(topping.slug)
          const active = selected.includes(topping.id)
          return (
            <button
              type="button"
              key={topping.id}
              onClick={() => toggle(topping.id)}
              disabled={!active && atLimit}
              aria-pressed={active}
              className={`flex min-h-[62px] items-center gap-2 rounded-xl border p-2.5 text-left transition ${active ? 'border-caramel bg-caramel/5 ring-1 ring-caramel/20' : 'border-cocoa/10 bg-white hover:border-caramel/50'} disabled:cursor-not-allowed disabled:opacity-50`}
            >
              <img src={visual.image} alt="" aria-hidden="true" className="h-10 w-10 shrink-0 rounded-full bg-cream object-cover" />
              <span className="min-w-0 flex-1 text-xs font-semibold leading-snug text-ink">{topping.name.replace('Potongan buah ', '')}</span>
              <span className={`h-4 w-4 shrink-0 rounded-full border ${active ? 'border-caramel bg-caramel text-center text-[10px] leading-[14px] text-white' : 'border-cocoa/20'}`}>{active ? '✓' : ''}</span>
            </button>
          )
        })}
      </div>
      {atLimit && limitMessage && <p role="status" className="mt-2 text-xs font-medium text-caramel">Maksimal 3 topping sudah dipilih. Hapus pilihan untuk mengganti.</p>}
    </div>
  )
}
