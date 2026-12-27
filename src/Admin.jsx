import { useCallback, useEffect, useState } from "react";

const URL_ = "https://wrxpqkrzjixaxxtcjvix.supabase.co";
const KEY = "sb_publishable_Fbc9sPBM1pfFnWvr-lW9RA_yJEpfA8E";
const rp = (n) => "Rp" + new Intl.NumberFormat("id-ID").format(n);
const STATUS = {
  awaiting_delivery_fee: "Menunggu ongkir",
  awaiting_customer_confirmation: "Menunggu persetujuan",
  pending_payment: "Menunggu pembayaran",
  confirmed: "Dikonfirmasi",
  preparing: "Disiapkan",
  ready_for_pickup: "Siap diambil",
  out_for_delivery: "Diantar",
  completed: "Selesai",
  cancelled: "Dibatalkan"
};

async function call(path, token, method = "GET", body) {
  const res = await fetch(URL_ + path, {
    method,
    headers: {
      apikey: KEY,
      "Content-Type": "application/json",
      Prefer: "return=representation",
      ...(token && { Authorization: `Bearer ${token}` })
    },
    body: body && JSON.stringify(body)
  });
  const data = await res.json();
  if (!res.ok) {
    const error = new Error(data.message || data.msg || data.error_description || "Gagal");
    error.status = res.status;
    throw error;
  }
  return data;
}

export default function Admin() {
  const [token, setToken] = useState(() => sessionStorage.getItem("tehko-admin"));
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [orders, setOrders] = useState(null);
  const [fees, setFees] = useState({});
  const [error, setError] = useState("");

  const logout = () => {
    sessionStorage.removeItem("tehko-admin");
    setToken(null);
    setOrders(null);
  };

  const fail = (e) => {
    if (e.status === 401) logout();
    setError(e.status === 401 ? "Sesi habis, login lagi." : e.message);
  };

  const refresh = useCallback(() => {
    if (!token) return;
    call("/rest/v1/orders?select=*,order_items(product_name,size,quantity)&order=created_at.desc&limit=50", token)
      .then(setOrders)
      .catch(fail);
  }, [token]);

  useEffect(() => {
    refresh();
    const timer = setInterval(refresh, 15000);
    return () => clearInterval(timer);
  }, [refresh]);

  const login = async () => {
    setError("");
    try {
      const data = await call("/auth/v1/token?grant_type=password", null, "POST", { email: email.trim(), password });
      const profile = await call(`/rest/v1/profiles?id=eq.${data.user.id}&select=role`, data.access_token);
      if (profile[0]?.role !== "admin") throw new Error("Akun ini belum jadi admin.");
      sessionStorage.setItem("tehko-admin", data.access_token);
      setPassword("");
      setToken(data.access_token);
    } catch (e) {
      setError(e.message);
    }
  };

  const update = async (id, changes) => {
    setError("");
    try {
      const rows = await call(`/rest/v1/orders?id=eq.${id}`, token, "PATCH", {
        ...changes,
        updated_at: new Date().toISOString()
      });
      if (!rows.length) throw new Error("Pesanan tidak berubah. Coba login lagi.");
      refresh();
    } catch (e) {
      fail(e);
    }
  };

  const setFee = (o) => {
    const fee = Number(fees[o.id]);
    if (!fees[o.id] || !Number.isInteger(fee) || fee < 0) return setError("Ongkir harus angka, contoh 10000");
    update(o.id, {
      delivery_fee: fee,
      total_amount: o.subtotal - o.discount_amount + fee,
      order_status: "awaiting_customer_confirmation"
    });
  };

  return (
    <main className="app">
      <section className="cart-section">
        <h2>Admin TEH-KO</h2>
        {error && <p className="form-error" role="alert">{error}</p>}

        {!token ? (
          <div className="order-form">
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" />
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" />
            <button className="order-button" onClick={login}>Masuk</button>
          </div>
        ) : (
          <div className="order-form">
            <button className="order-button" onClick={refresh}>Muat ulang</button>
            <button className="size" onClick={logout}>Keluar</button>
            {!orders && <p>Memuat...</p>}
            {orders?.length === 0 && <p>Belum ada pesanan.</p>}
            {orders?.map((o) => (
              <article className="admin-card" key={o.id}>
                <b>{o.order_code} · {o.customer_name}</b>
                <a href={`tel:${o.customer_phone}`}>{o.customer_phone}</a>
                <span>{o.order_type === "delivery" ? `Antar: ${o.delivery_address}` : "Ambil sendiri"}</span>
                {o.order_items.map((i, n) => (
                  <span key={n}>{i.quantity}x {i.product_name} ({i.size})</span>
                ))}
                {o.customer_notes && <span>Catatan: {o.customer_notes}</span>}
                <b>Total {rp(o.total_amount)} · {o.payment_status === "paid" ? "Lunas" : "Belum bayar"}</b>
                {o.order_type === "delivery" && o.payment_status !== "paid" && (
                  <>
                    <input type="number" inputMode="numeric" placeholder="Ongkir" value={fees[o.id] ?? ""} onChange={(e) => setFees({ ...fees, [o.id]: e.target.value })} />
                    <button className="size" onClick={() => setFee(o)}>Simpan ongkir</button>
                  </>
                )}
                <select value={o.order_status} onChange={(e) => update(o.id, { order_status: e.target.value })}>
                  {Object.entries(STATUS).map(([key, label]) => (
                    <option key={key} value={key}>{label}</option>
                  ))}
                </select>
                {o.payment_status !== "paid" && (
                  <button className="size" onClick={() => window.confirm("Uang sudah benar-benar diterima?") && update(o.id, { payment_status: "paid" })}>
                    Tandai lunas
                  </button>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
