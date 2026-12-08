import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ChefHat,
  Clock3,
  Leaf,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import Navbar from "../components/Navbar";
import OrderForm from "../components/OrderForm";
import { getToppingVisual } from "../components/TopingSelector";
import api, { getErrorMessage } from "../lib/api";

const benefits = [
  {
    icon: ChefHat,
    title: "Kulit Pie Gurih dan Renyah",
    text: "Dibuat dengan resep rumahan yang pas untuk menemani setiap gigitan yang lembut dan nikmat.",
  },
  {
    icon: Sparkles,
    title: "Vla Lembut dan Lumer",
    text: "Isian vla lembut dibuat setiap hari dengan rasa manis yang pas dan tekstur yang memanjakan.",
  },
  {
    icon: Leaf,
    title: "Buah Segar Pilihan",
    text: "Buah segar pilihan untuk topping yang cantik, nikmat, dan menyegarkan.",
  },
];

const toppingDescriptions = {
  anggur: (
    <>
      Manis segar dengan sensasi <em>juicy</em> saat digigit, pas banget
      berpadu dengan lembutnya vla dan renyahnya kulit pie.
    </>
  ),
  kiwi:
    "Perpaduan rasa asam segar dan manis ringan yang bikin setiap gigitan terasa lebih ringan dan nggak bikin enek.",
  nanas:
    "Manis-asam tropis yang segar dan harum, ngasih kejutan rasa yang bikin pie buah makin nagih.",
  strawberry:
    "Segar dengan sentuhan asam manis yang pas, bikin rasa vla yang creamy terasa makin seimbang dan menggoda.",
};

const steps = [
  [
    "01",
    "Pilih Jumlah & Topping",
    "Tentukan jumlah pie dan pilih hingga 3 topping buah favorit.",
  ],
  [
    "02",
    "Pilih Pengiriman & Pembayaran",
    "Pilih pickup atau delivery, lalu tentukan metode pembayaran.",
  ],
  [
    "03",
    "Konfirmasi via WhatsApp",
    "Pesanan tersimpan dan detailnya siap dikirim ke admin.",
  ],
  [
    "04",
    "Nikmati Pie Buah",
    "Admin akan menghubungi untuk konfirmasi dan informasi pesanan.",
  ],
];
const adminPhone = (
  import.meta.env.VITE_ADMIN_WHATSAPP || "6288989815771"
).replace(/\D/g, "");

export default function Home() {
  const [catalog, setCatalog] = useState({ products: [], toppings: [] });
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/products")
      .then(({ data }) => setCatalog(data))
      .catch((requestError) => setError(getErrorMessage(requestError)));
  }, []);

  return (
    <>
      <Navbar />
      <main>
        <section className="hero-section">
          <div className="page-wrap grid min-h-[570px] items-center gap-8 py-14 md:grid-cols-[1fr_0.95fr] md:py-20">
            <div className="relative z-10">
              <h1 className="mt-5 max-w-xl font-display text-5xl font-bold leading-[0.99] text-cocoa sm:text-6xl lg:text-[4.5rem]">
                Manisnya Buah Segar{" "}
                <span className="text-caramel">dalam Setiap Gigitan!</span>
              </h1>
              <p className="mt-5 max-w-lg text-sm leading-7 text-muted sm:text-base">
                Nikmati kelezatan Pie Buah NIAL KITCHEN, perpaduan kulit pie
                yang gurih dan renyah, vla lembut yang lumer, serta potongan
                buah segar pilihan di atasnya.
              </p>
              <div className="mt-5 inline-flex items-center gap-3 rounded-xl border border-cocoa/10 bg-white/70 px-4 py-2.5">
                <span>
                  <span className="block text-[10px] text-muted">
                    Harga spesial per pie
                  </span>
                  <strong className="font-display text-xl text-cocoa">
                    Rp3.000{" "}
                    <small className="font-sans text-xs font-normal text-muted">
                      / pie
                    </small>
                  </strong>
                </span>
              </div>
              <div className="mt-7 flex flex-wrap gap-3">
                <a className="button button-primary" href="#pesan">
                  Pesan Sekarang <ArrowRight size={17} />
                </a>
                <a className="button button-outline" href="#tentang">
                  Kenali Produk Kami
                </a>
              </div>
              <div className="mt-8 flex items-center gap-2 text-xs text-muted">
                <ShieldCheck size={16} className="text-caramel" /> Topping
                gratis hingga 3 pilihan · Harga tetap
              </div>
            </div>
            <div className="relative mx-auto w-full max-w-[560px]">
              <div className="absolute -left-2 top-10 h-48 w-48 rounded-full bg-[#eed9ba]/50 blur-3xl" />
              <div className="absolute bottom-0 right-0 h-56 w-56 rounded-full bg-[#dce3bf]/50 blur-3xl" />

              <img
                className="h-[260px] w-140px object-cover sm:h-[330px]"
                src="/images/2piebuah.png"
                alt="Dua pie buah segar dengan topping buah"
              />
            </div>
          </div>
        </section>

        <section id="tentang" className="section-pad bg-[#fffdf9]">
          <div className="page-wrap">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="section-title mt-3">
                Kenali Kelezatan Pie Buah NIAL KITCHEN
              </h2>
              <p className="section-copy mt-3">
                Pie buah NIAL KITCHEN merupakan camilan rumahan yang memadukan
                tekstur kulit pie yang renyah dengan vla lembut dan creamy.
                Setiap pie dilengkapi potongan buah pilihan yang memberikan
                perpaduan rasa manis, segar, dan nikmat.
              </p>
            </div>
            <div className="mt-9 grid gap-4 md:grid-cols-3">
              {benefits.map(({ icon: Icon, title, text }) => (
                <article key={title} className="feature-card">
                  <span className="feature-icon">
                    <Icon size={20} />
                  </span>
                  <h3 className="mt-4 font-display text-xl font-bold text-cocoa">
                    {title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-muted">{text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="topping" className="section-pad">
          <div className="page-wrap">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="section-title mt-3">Pilihan Topping Buah Segar</h2>
              <p className="section-copy mt-3">
                Setiap pembelian pie buah dapat dilengkapi dengan maksimal 3
                pilihan topping dari 4 jenis buah segar di bawah ini. Ada cita
                rasa yang pas untuk setiap selera!
              </p>
            </div>
            <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {(catalog.toppings || []).map((topping) => {
                const visual = getToppingVisual(topping.slug);
                return (
                  <article key={topping.id} className="topping-card">
                    <img
                      src={visual.image}
                      alt={topping.name}
                      className="h-36 w-full rounded-xl bg-cream object-cover"
                      loading="lazy"
                    />
                    <h3 className="mt-4 font-display text-xl font-bold text-cocoa">
                      {topping.name}
                    </h3>
                    <p className="mt-2 text-xs leading-5 text-muted">
                      {toppingDescriptions[topping.slug]}
                    </p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <section id="pesan" className="section-pad bg-[#fffdf9]">
          <div className="page-wrap">
            <div className="mx-auto mb-9 max-w-2xl text-center">
              <h2 className="section-title mt-3">
                Pesan Pie Buah NIAL KITCHEN Sekarang
              </h2>
              <p className="section-copy mt-3">
                Pilih jumlah pie, topping, metode pengiriman, dan pembayaran.
                Masuk atau daftar sebagai customer sebelum memesan.
              </p>
            </div>
            {error && (
              <p
                role="alert"
                className="mx-auto mb-4 max-w-4xl rounded-xl bg-amber-50 p-4 text-sm text-amber-900"
              >
                {error} Pastikan server backend aktif dan data produk sudah
                di-seed.
              </p>
            )}
            <div className="mx-auto max-w-5xl">
              {catalog.products[0] && (
                <OrderForm
                  product={catalog.products[0]}
                  toppings={catalog.toppings}
                />
              )}
              {!catalog.products[0] && !error && (
                <div className="rounded-2xl bg-white p-10 text-center text-muted">
                  Memuat menu pie buah...
                </div>
              )}
            </div>
          </div>
        </section>

        <section className="section-pad">
          <div className="page-wrap">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="section-title mt-3">
                Cara Pemesanan di NIAL KITCHEN
              </h2>
              <p className="section-copy mt-3">
                Nikmati kemudahan pesan pie buah secara online dan lacak
                pesananmu sampai tiba di rumah.
              </p>
            </div>
            <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {steps.map(([number, title, text]) => (
                <article key={number} className="step-card">
                  <span className="step-number">{number}</span>
                  <h3 className="mt-4 font-display text-lg font-bold text-cocoa">
                    {title}
                  </h3>
                  <p className="mt-2 text-xs leading-5 text-muted">{text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>
      <footer className="bg-cocoa py-10 text-white">
        <div className="page-wrap grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <Link to="/" className="font-display text-xl font-bold">
              NIAL KITCHEN
            </Link>
            <p className="mt-3 max-w-xs text-xs leading-5 text-white/65">
              Pie buah rumahan dengan kulit renyah, vla lembut, dan pilihan
              topping buah segar.
            </p>
          </div>
          <div>
            <h3 className="footer-heading">Navigasi Toko</h3>
            <div className="mt-3 grid gap-2 text-xs text-white/65">
              <a href="#tentang">Tentang Kami</a>
              <a href="#topping">Pilihan Topping</a>
              <a href="#pesan">Cara Pemesanan</a>
              <Link to="/my-orders">Cek Status Pesanan</Link>
            </div>
          </div>
          <div>
            <h3 className="footer-heading">Informasi</h3>
            <p className="mt-3 text-xs leading-5 text-white/65">
              Topping buah maksimal 3 pilihan per pie. Harga tetap Rp3.000 per
              pie, pilihan topping tidak dikenakan biaya tambahan.
            </p>
          </div>
          <div>
            <h3 className="footer-heading">Kontak Kami</h3>
            <p className="mt-3 text-xs leading-5 text-white/65">
              WhatsApp: +{adminPhone}
              <br />
              Instagram: @Nial Kitchen
              <br />
              Tiktok : NIAL KITCHEN
            </p>
          </div>
        </div>
        <div className="page-wrap mt-8 border-t border-white/15 pt-5 text-center text-[15px] text-white/45">
          © 2026 NIAL KITCHEN. Pie buah renyah dengan vla lembut.
        </div>
      </footer>
    </>
  );
}
