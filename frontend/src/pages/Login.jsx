import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, LoaderCircle } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import api, { getErrorMessage } from "../lib/api";

export default function Login() {
  const location = useLocation();
  const [mode, setMode] = useState(
    new URLSearchParams(location.search).get("mode") === "register"
      ? "register"
      : "login",
  );
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    password_confirmation: "",
  });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const { signIn } = useAuth();
  const navigate = useNavigate();

  async function submit(event) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const path = mode === "login" ? "/auth/login" : "/auth/register";
      const payload =
        mode === "login"
          ? { email: form.email, password: form.password }
          : form;
      const { data } = await api.post(path, payload);
      signIn(data);
      navigate(data.user.role === "admin" ? "/admin" : "/my-orders", {
        replace: true,
      });
    } catch (requestError) {
      const validationErrors = requestError.response?.data?.errors;
      setError(
        validationErrors
          ? Object.values(validationErrors).flat().join(" ")
          : getErrorMessage(requestError),
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <main className="auth-background flex min-h-screen items-center justify-center px-4 py-12">
        <section className="w-full max-w-md rounded-3xl border border-cocoa/10 bg-white p-7 shadow-soft sm:p-9">
          <Link
            to="/"
            className="inline-flex items-center gap-1 text-xs font-semibold text-muted hover:text-cocoa"
          >
            <ArrowLeft size={14} /> Kembali ke beranda
          </Link>
          <div className="mt-7 text-center">
            <img
              className="mx-auto h-[40px] w-[40px] object-contain"
              src="/images/logonial.png"
              alt="NIAL KITCHEN"
            />
            <p className="eyebrow mt-4">Selamat datang</p>
            <h1 className="section-title mt-2">
              {mode === "login" ? "Masuk ke Akun" : "Buat Akun Baru"}
            </h1>
            <p className="mt-2 text-sm text-muted">
              Kelola Pie Buah NIAL KITCHEN Anda.
            </p>
          </div>
          <div className="mt-6 grid grid-cols-2 rounded-xl bg-cream p-1 text-xs font-semibold">
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setError("");
              }}
              className={`rounded-lg py-2.5 ${mode === "login" ? "bg-white text-cocoa shadow-sm" : "text-muted"}`}
            >
              Masuk
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("register");
                setError("");
              }}
              className={`rounded-lg py-2.5 ${mode === "register" ? "bg-white text-cocoa shadow-sm" : "text-muted"}`}
            >
              Daftar akun
            </button>
          </div>
          <form onSubmit={submit} className="mt-5 space-y-3">
            {mode === "register" && (
              <label className="field-label">
                Nama lengkap
                <input
                  className="form-input"
                  required
                  maxLength="120"
                  value={form.name}
                  onChange={(event) =>
                    setForm({ ...form, name: event.target.value })
                  }
                  placeholder="Nama Anda"
                />
              </label>
            )}
            <label className="field-label">
              Email
              <input
                className="form-input"
                required
                maxLength="255"
                type="email"
                autoComplete="email"
                value={form.email}
                onChange={(event) =>
                  setForm({ ...form, email: event.target.value })
                }
                placeholder="isikan email Anda"
              />
            </label>
            {mode === "register" && (
              <label className="field-label">
                Nomor telepon untuk WhatsApp
                <input
                  className="form-input"
                  required
                  maxLength="30"
                  type="tel"
                  autoComplete="tel"
                  value={form.phone}
                  onChange={(event) =>
                    setForm({ ...form, phone: event.target.value })
                  }
                  placeholder="08xx xxxx xxxx"
                />
              </label>
            )}
            <label className="field-label">
              Kata sandi
              <input
                className="form-input"
                required
                minLength="8"
                type="password"
                value={form.password}
                onChange={(event) =>
                  setForm({ ...form, password: event.target.value })
                }
                placeholder="Minimal 8 karakter"
              />
            </label>
            {mode === "register" && (
              <label className="field-label">
                Ulangi kata sandi
                <input
                  className="form-input"
                  required
                  minLength="8"
                  type="password"
                  value={form.password_confirmation}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      password_confirmation: event.target.value,
                    })
                  }
                  placeholder="Ulangi kata sandi"
                />
              </label>
            )}
            {error && (
              <p
                role="alert"
                className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700"
              >
                {error}
              </p>
            )}
            <button
              disabled={busy}
              className="button button-primary mt-2 w-full justify-center disabled:opacity-60"
            >
              {busy ? (
                <LoaderCircle className="animate-spin" size={17} />
              ) : null}
              {mode === "login" ? "Masuk" : "Daftar"}
            </button>
          </form>
          <p className="mt-4 text-center text-xs leading-5 text-muted">
            {mode === "login"
              ? "Masuk menggunakan alamat email dan kata sandi Anda."
              : "Email digunakan untuk masuk. Nomor telepon diperlukan untuk menghubungi Anda terkait pesanan."}
          </p>
        </section>
      </main>
    </>
  );
}
