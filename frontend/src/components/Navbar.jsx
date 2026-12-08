import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { Menu, X } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { user, signOut } = useAuth()
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()

  async function handleSignOut() {
    await signOut()
    navigate('/')
  }

  const links = [
    ['Beranda', '/'],
    ['Tentang Kami', '/#tentang'],
    ['Pilihan Topping', '/#topping'],
    ['Cara Pemesanan', '/#pesan'],
  ]

  return (
    <header className="sticky top-0 z-40 border-b border-cocoa/10 bg-cream/95 backdrop-blur">
      <div className="page-wrap relative flex h-[70px] items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5" onClick={() => setOpen(false)}>
          <img className="h-[38px] w-[38px] object-contain" src="/images/logonial.png" alt="NIAL KITCHEN" />
          <span className="font-display text-xl font-bold tracking-wide text-cocoa">NIAL KITCHEN</span>
        </Link>
        <button className="rounded-lg p-2 text-cocoa md:hidden" onClick={() => setOpen(!open)} aria-label="Buka menu">
          {open ? <X size={21} /> : <Menu size={21} />}
        </button>
        <nav className={`${open ? 'absolute left-0 right-0 top-[69px] flex border-b border-cocoa/10 bg-cream p-5 shadow-soft' : 'hidden'} flex-col gap-7 md:static md:ml-auto md:flex md:flex-row md:items-center md:justify-end md:border-0 md:bg-transparent md:p-0 md:shadow-none`}>
          <div className="flex flex-col gap-5 md:flex-row md:items-center md:gap-5 lg:absolute lg:left-1/2 lg:top-1/2 lg:-translate-x-1/2 lg:-translate-y-1/2 lg:gap-6">
            {links.map(([label, href]) => (
              <a key={label} href={href} onClick={() => setOpen(false)} className="nav-link">{label}</a>
            ))}
          </div>
          <div className="flex flex-col gap-5 md:flex-row md:items-center md:gap-5">
            {user ? (
              <>
                {user.role === 'admin'
                  ? <NavLink onClick={() => setOpen(false)} className="nav-link" to="/admin">Dashboard</NavLink>
                  : <NavLink onClick={() => setOpen(false)} className="nav-link" to="/my-orders">Pesanan Saya</NavLink>}
                <button onClick={handleSignOut} className="nav-link text-left">Keluar</button>
              </>
            ) : (
              <Link to="/login" onClick={() => setOpen(false)} className="button button-outline !px-5 !py-2">Masuk</Link>
            )}
            <a href="#pesan" onClick={() => setOpen(false)} className="button button-primary !px-5 !py-2">Pesan Sekarang <span aria-hidden="true">→</span></a>
          </div>
        </nav>
      </div>
    </header>
  )
}
