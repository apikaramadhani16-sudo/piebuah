export default function StatCard({ icon: Icon, label, value, note }) {
  return (
    <article className="rounded-2xl border border-cocoa/10 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between">
        <div><p className="text-sm text-muted">{label}</p><p className="mt-3 font-display text-3xl font-bold text-cocoa">{value}</p></div>
        <span className="rounded-xl bg-caramel/10 p-2.5 text-caramel"><Icon size={20} /></span>
      </div>
      {note && <p className="mt-3 text-xs text-muted">{note}</p>}
    </article>
  )
}
