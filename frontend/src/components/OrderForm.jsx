import { useEffect, useRef, useState } from "react";
import { ArrowRight, LoaderCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";
import api, { getErrorMessage } from "../lib/api";
import { useAuth } from "../context/AuthContext";
import { formatRupiah } from "../lib/format";
import TopingSelector from "./TopingSelector";

const bankAccountNumber = "3310782920";
const adminPhone = (
  import.meta.env.VITE_ADMIN_WHATSAPP || "6288989815771"
).replace(/\D/g, "");
const pickupAddress =
  "Jl. Kresno 44, RT 07 / RW 01, Polehan, Kec. Blimbing, Kota Malang, Jawa Timur, Indonesia";

export default function OrderForm({ product, toppings }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [quantity, setQuantity] = useState(1);
  const [selectedToppings, setSelectedToppings] = useState([]);
  const [deliveryMethod, setDeliveryMethod] = useState("pickup");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [error, setError] = useState("");
  const [copyStatus, setCopyStatus] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const copyTimer = useRef(null);
  const total = (product?.price || 3000) * quantity;

  useEffect(() => () => window.clearTimeout(copyTimer.current), []);

  async function copyBankAccount() {
    try {
      await navigator.clipboard.writeText(bankAccountNumber);
      setCopyStatus("Berhasil Disalin ✓");
      window.clearTimeout(copyTimer.current);
      copyTimer.current = window.setTimeout(() => setCopyStatus(""), 2500);
    } catch {
      setCopyStatus("Gagal menyalin nomor rekening");
    }
  }

  async function submitOrder(event) {
    event.preventDefault();
    setError("");
    if (!user) {
      navigate("/login?mode=register");
      return;
    }
    if (user.role !== "customer") {
      setError("Hanya akun customer yang dapat membuat pesanan.");
      return;
    }

    setSubmitting(true);
    const whatsappWindow = window.open("", "_blank");
    let order;
    try {
      const { data } = await api.post("/orders", {
        quantity,
        topping_ids: selectedToppings,
        delivery_method: deliveryMethod,
        ...(deliveryMethod === "delivery"
          ? { delivery_address: deliveryAddress }
          : {}),
        payment_method: paymentMethod,
      });
      order = data.order;
    } catch (requestError) {
      whatsappWindow?.close();
      const validationErrors = requestError.response?.data?.errors;
      setError(
        validationErrors
          ? Object.values(validationErrors).flat().join(" ")
          : getErrorMessage(requestError),
      );
      setSubmitting(false);
      return;
    }

    const orderItems = order.items
      .map((item) => {
        const selectedToppings = item.toppings
          ?.map((topping) => topping.name)
          .join(", ");
        return `- ${item.product?.name || "Pie Buah"} x ${item.quantity}${selectedToppings ? ` (Topping: ${selectedToppings})` : ""}`;
      })
      .join("\n");
    const message = [
      "Halo, saya ingin memesan Pie Buah NIAL KITCHEN.",
      `Nama Customer: ${order.customer_name}`,
      `No. HP / WhatsApp: ${order.customer_phone}`,
      "Daftar Pesanan:",
      orderItems,
      `Total Harga: ${formatRupiah(order.total_amount)}`,
      `Metode Pengiriman: ${order.delivery_method === "pickup" ? "Diambil Sendiri (Pickup)" : "Diantar (Delivery)"}`,
      `Alamat: ${order.delivery_address || pickupAddress}`,
      `Metode Pembayaran: ${order.payment_method === "cash" ? "Tunai (Cash)" : `Transfer BCA - ${bankAccountNumber}`}`,
      order.payment_method === "bca_transfer"
        ? "Setelah transfer, saya akan mengirim bukti transfer di chat WhatsApp ini."
        : "",
    ]
      .filter(Boolean)
      .join("\n");
    const whatsappUrl = `https://wa.me/${adminPhone}?text=${encodeURIComponent(message)}`;

    if (whatsappWindow) {
      whatsappWindow.opener = null;
      whatsappWindow.location.href = whatsappUrl;
    } else {
      window.location.assign(whatsappUrl);
    }
    setSubmitted(true);
    setSubmitting(false);
  }

  return (
    <form
      onSubmit={submitOrder}
      className="grid overflow-hidden rounded-[26px] border border-cocoa/5 bg-white shadow-soft lg:grid-cols-[0.86fr_1.14fr]"
    >
      <aside className="flex flex-col justify-between bg-[#fffdf9] p-6 sm:p-8">
        <div>
          <h3 className="mt-2 font-display text-3xl font-bold text-cocoa">
            {product?.name || "Pie Buah NIAL KITCHEN"}
          </h3>
          <p className="mt-2 max-w-sm text-sm leading-6 text-muted">
            Pie buah rumahan dengan kulit pie renyah, vla lembut, dan topping
            buah segar pilihan.
          </p>
        </div>
        <div className="relative my-7 overflow-hidden rounded-2xl bg-cream">
          <img
            src="/images/piebuah2.jpeg"
            alt="Pie buah segar"
            className="h-52 w-full object-cover sm:h-60"
          />
        </div>
        <ul className="space-y-2.5 text-xs text-muted">
          <li>✓ Kulit pie renyah, vla lembut</li>
          <li>✓ Buah segar pilihan setiap hari</li>
          <li>✓ Harga tetap, topping gratis hingga 3 pilihan</li>
        </ul>
      </aside>
      <div className="p-6 sm:p-8">
        <div className="form-step">
          <span>1</span>
          <label htmlFor="quantity">Tentukan Jumlah Pie Buah</label>
        </div>
        <div className="mt-3 flex max-w-[190px] items-center justify-between rounded-xl border border-cocoa/10 bg-[#fffdf9] p-1.5">
          <button
            type="button"
            className="quantity-button"
            onClick={() => setQuantity(Math.max(1, quantity - 1))}
            aria-label="Kurangi jumlah"
          >
            −
          </button>
          <input
            id="quantity"
            type="number"
            min="1"
            max="100"
            value={quantity}
            onChange={(event) =>
              setQuantity(
                Math.min(100, Math.max(1, Number(event.target.value) || 1)),
              )
            }
            className="w-16 border-0 bg-transparent text-center text-sm font-bold text-ink outline-none"
          />
          <button
            type="button"
            className="quantity-button"
            onClick={() => setQuantity(Math.min(100, quantity + 1))}
            aria-label="Tambah jumlah"
          >
            +
          </button>
        </div>

        <div className="form-step mt-7">
          <span>2</span>
          <span>Pilih Topping Buah</span>
        </div>
        <div className="mt-3">
          <TopingSelector
            toppings={toppings}
            selected={selectedToppings}
            onChange={setSelectedToppings}
          />
        </div>

        <div className="mt-7 rounded-xl bg-cream/60 p-4">
          <p className="text-xs font-semibold text-cocoa">Data customer</p>
          <p className="mt-2 text-sm text-ink">
            {user
              ? `${user.name} · ${user.phone}`
              : "Anda dapat memilih pesanan terlebih dahulu; masuk atau daftar saat melanjutkan."}
          </p>
        </div>
        <label className="field-label mt-4 block">
          Metode pengiriman
          <select
            className="form-input"
            value={deliveryMethod}
            onChange={(event) => setDeliveryMethod(event.target.value)}
          >
            <option value="pickup">Diambil Sendiri (Pickup)</option>
            <option value="delivery">Diantar (Delivery)</option>
          </select>
        </label>
        {deliveryMethod === "pickup" ? (
          <div className="mt-3 rounded-xl border border-cocoa/10 bg-cream/50 p-4 text-xs leading-5 text-ink">
            <strong className="block text-cocoa">Alamat pengambilan</strong>Jl.
            Kresno 44, RT 07 / RW 01, Polehan, Kec. Blimbing, Kota Malang, Jawa
            Timur, Indonesia
          </div>
        ) : (
          <label className="field-label mt-3 block">
            Alamat lengkap tujuan pengantaran
            <textarea
              className="form-input min-h-[90px] resize-y"
              required={user?.role === "customer"}
              maxLength="1000"
              value={deliveryAddress}
              onChange={(event) => setDeliveryAddress(event.target.value)}
              placeholder="Jalan, nomor rumah, RT/RW, kelurahan, kecamatan, kota, provinsi"
            />
          </label>
        )}
        <label className="field-label mt-4 block">
          Metode pembayaran
          <select
            className="form-input"
            value={paymentMethod}
            onChange={(event) => setPaymentMethod(event.target.value)}
          >
            <option value="cash">Tunai (Cash)</option>
            <option value="bca_transfer">Transfer Bank BCA</option>
          </select>
        </label>
        <div className="mt-3 rounded-xl border border-cocoa/10 bg-cream/50 p-4 text-xs leading-5 text-ink">
          {paymentMethod === "cash" ? (
            "Pembayaran tunai dilakukan saat pesanan diambil di lokasi atau saat pesanan sudah sampai di alamat tujuan."
          ) : (
            <>
              <strong className="block text-cocoa">Transfer Bank BCA</strong>
              <span className="mt-1 flex flex-wrap items-center gap-2">
                <strong className="text-sm tracking-wider">
                  {bankAccountNumber}
                </strong>
                <button
                  type="button"
                  onClick={copyBankAccount}
                  className="button button-outline !px-3 !py-1.5 text-[11px]"
                >
                  {copyStatus || "Salin Nomor Rekening"}
                </button>
              </span>
              {copyStatus.startsWith("Gagal") && (
                <span role="alert" className="mt-1 block text-red-700">
                  {copyStatus}
                </span>
              )}
              <span className="mt-2 block">
                Setelah pembayaran, kirimkan bukti transfer melalui WhatsApp.
              </span>
            </>
          )}
        </div>
        {error && (
          <p
            role="alert"
            className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700"
          >
            {error}
          </p>
        )}

        <div className="mt-6 flex items-end justify-between border-t border-cocoa/10 pt-5">
          <div>
            <p className="text-xs text-muted">
              Total harga{" "}
              <span className="block pt-1 text-[10px]">
                Harga tidak berubah oleh pilihan topping
              </span>
            </p>
          </div>
          <strong className="font-display text-3xl font-bold text-cocoa">
            {formatRupiah(total)}
          </strong>
        </div>
        <button
          disabled={submitting || submitted || !product}
          className="button button-primary mt-4 w-full justify-center disabled:cursor-wait disabled:opacity-60"
        >
          {submitting ? (
            <>
              <LoaderCircle className="animate-spin" size={17} /> Menyimpan
              pesanan...
            </>
          ) : submitted ? (
            "Pesanan tersimpan · WhatsApp dibuka"
          ) : (
            <>
              Pesan Sekarang / Kirim ke WhatsApp <ArrowRight size={17} />
            </>
          )}
        </button>
        <p className="mt-3 text-center text-[11px] text-muted">
          Pesanan disimpan terlebih dahulu, lalu WhatsApp terbuka dengan detail
          pesanan.
        </p>
      </div>
    </form>
  );
}
