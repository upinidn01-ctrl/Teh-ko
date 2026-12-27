
import { useEffect, useState } from "react";
import Admin from "./Admin.jsx";

const DB_URL = "https://wrxpqkrzjixaxxtcjvix.supabase.co/rest/v1/";
const DB_KEY = "sb_publishable_Fbc9sPBM1pfFnWvr-lW9RA_yJEpfA8E";

async function db(path, body) {
  const res = await fetch(DB_URL + path, {
    method: body ? "POST" : "GET",
    headers: { apikey: DB_KEY, "Content-Type": "application/json" },
    body: body && JSON.stringify(body)
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Gagal terhubung ke server");
  return data;
}

const load = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
};
const save = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
};

const STATUS = {
  awaiting_delivery_fee: "Diterima, menunggu ongkir dari admin",
  awaiting_customer_confirmation: "Menunggu persetujuan total",
  pending_payment: "Diterima, menunggu pembayaran",
  confirmed: "Pesanan dikonfirmasi",
  preparing: "Sedang disiapkan",
  ready_for_pickup: "Siap diambil",
  out_for_delivery: "Dalam perjalanan",
  completed: "Selesai",
  cancelled: "Dibatalkan"
};

const formatPrice = (price) =>
  new Intl.NumberFormat("id-ID").format(price);

export default function App() {
  const [hash, setHash] = useState(window.location.hash);
  useEffect(() => {
    const onChange = () => setHash(window.location.hash);
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);
  return hash === "#admin" ? <Admin /> : <Shop />;
}

function Shop() {
  const [products, setProducts] = useState(null);
  const [error, setError] = useState("");
  const [size, setSize] = useState("Regular");
  const [cart, setCart] = useState(() => load("tehko-cart-v2", []));
  const [form, setForm] = useState({ name: "", phone: "", type: "pickup", address: "", notes: "" });
  const [sending, setSending] = useState(false);
  const [last, setLast] = useState(() => load("tehko-order", null));
  const [order, setOrder] = useState(null);

  const loadMenu = () => {
    setProducts(null);
    setError("");
    db("products?select=id,name,description,product_variants(id,size,price)&order=sort_order")
      .then(setProducts)
      .catch(() => {
        setProducts([]);
        setError("Menu gagal dimuat. Cek internet kamu.");
      });
  };
  useEffect(loadMenu, []);
  useEffect(() => save("tehko-cart-v2", cart), [cart]);

  useEffect(() => {
    if (!last) return;
    const check = () =>
      db("rpc/get_order", { p_code: last.order_code, p_token: last.token }).then(setOrder).catch(() => {});
    check();
    const timer = setInterval(check, 20000);
    return () => clearInterval(timer);
  }, [last]);

  const sizes = [...new Set((products || []).flatMap((p) => p.product_variants.map((v) => v.size)))];
  const activeSize = sizes.includes(size) ? size : sizes[0];

  const addToCart = (product, variant) =>
    setCart((current) =>
      current.some((i) => i.key === variant.id)
        ? current.map((i) => (i.key === variant.id ? { ...i, qty: Math.min(i.qty + 1, 20) } : i))
        : [...current, { key: variant.id, name: product.name, size: variant.size, price: variant.price, qty: 1 }]
    );

  const changeQty = (key, delta) =>
    setCart((current) =>
      current
        .map((i) => (i.key === key ? { ...i, qty: Math.min(i.qty + delta, 20) } : i))
        .filter((i) => i.qty > 0)
    );

  const count = cart.reduce((sum, i) => sum + i.qty, 0);
  const total = cart.reduce((sum, i) => sum + i.price * i.qty, 0);
  const field = (key) => ({
    value: form[key],
    onChange: (e) => setForm({ ...form, [key]: e.target.value })
  });

  const approve = async () => {
    setSending(true);
    setError("");
    try {
      const key = { p_code: last.order_code, p_token: last.token };
      await db("rpc/approve_order", key);
      setOrder(await db("rpc/get_order", key));
    } catch (e) {
      setError(e.message);
    }
    setSending(false);
  };

  const checkout = async () => {
    setSending(true);
    setError("");
    try {
      const result = await db("rpc/create_order", {
        p_name: form.name,
        p_phone: form.phone.replace(/[\s-]/g, ""),
        p_type: form.type,
        p_address: form.address,
        p_notes: form.notes,
        p_items: cart.map((i) => ({ variant_id: i.key, quantity: i.qty }))
      });
      save("tehko-order", result);
      setOrder(null);
      setLast(result);
      setCart([]);
    } catch (e) {
      setError(e.message);
    }
    setSending(false);
  };

  return (
    <main className="app">
      <nav className="navbar">
        <a href="#" className="logo">TEH-KO<span>.</span></a>
        <a href="#menu" className="nav-link">Menu Kami ↗</a>
      </nav>

      <section className="hero">
        <div className="hero-content">
          <span className="eyebrow">FRESH TEA · MADE WITH CARE</span>

          <h1>
            Segarnya<br />
            Bikin <span>Balik Lagi.</span>
          </h1>

          <p>
            Temukan kesegaran dalam setiap tegukan.
            Dibuat khusus untuk menemani harimu.
          </p>

          <a href="#menu" className="hero-button">
            Pesan Sekarang <span>↗</span>
          </a>
        </div>

        <div className="hero-visual">
          <div className="drink-circle">
            <span>🍹</span>
          </div>
          <span className="visual-caption">A LITTLE SIP OF HAPPINESS</span>
        </div>
      </section>

      <section className="menu-section" id="menu">
        <div className="section-heading">
          <div>
            <span className="eyebrow">OUR SIGNATURE</span>
            <h2>Menu Favorit.</h2>
          </div>
          <p>Kesegaran yang selalu ingin kamu ulang.</p>
        </div>

        <div className="size-selector">
          <span>Ukuran:</span>
          {sizes.map((item) => (
            <button
              key={item}
              className={activeSize === item ? "size active" : "size"}
              onClick={() => setSize(item)}
            >
              {item}
            </button>
          ))}
        </div>

        {!products && <p>Memuat menu...</p>}
        {products?.length === 0 && (
          <p>{error || "Menu belum tersedia."} <button className="size" onClick={loadMenu}>Coba lagi</button></p>
        )}

        <div className="product-grid">
          {(products || []).map((product) => {
            const variant = product.product_variants.find((v) => v.size === activeSize);
            return (
              <article className="product-card" key={product.id}>
                <div className="product-visual"><span>🍹</span></div>
                <div className="product-info">
                  <h3>{product.name}</h3>
                  <p>{product.description}</p>
                  <div className="product-bottom">
                    <strong>{variant ? `Rp${formatPrice(variant.price)}` : "Tidak tersedia"}</strong>
                    {variant && (
                      <button className="add-button" onClick={() => addToCart(product, variant)} aria-label={`Tambah ${product.name}`}>+</button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section className="cart-section" id="keranjang">
        <div>
          <span className="eyebrow">YOUR ORDER</span>
          <h2>Keranjang Kamu</h2>
          <p>{count ? `${count} minuman dipilih` : "Belum ada minuman. Tekan + di menu."}</p>
        </div>

        <div className="cart-total">
          <span>Total sementara</span>
          <strong>Rp{formatPrice(total)}</strong>
        </div>

        <div className="cart-items">
          {cart.map((item) => (
            <div className="cart-item" key={item.key}>
              <span>{item.name} ({item.size})</span>
              <div className="qty">
                <button onClick={() => changeQty(item.key, -1)} aria-label={`Kurangi ${item.name}`}>−</button>
                <b>{item.qty}</b>
                <button onClick={() => changeQty(item.key, 1)} aria-label={`Tambah ${item.name}`}>+</button>
              </div>
              <strong>Rp{formatPrice(item.price * item.qty)}</strong>
            </div>
          ))}
        </div>

        {count > 0 && (
          <div className="order-form">
            <input {...field("name")} placeholder="Nama kamu" aria-label="Nama" />
            <input {...field("phone")} type="tel" placeholder="Nomor HP (08...)" aria-label="Nomor HP" />
            <select {...field("type")} aria-label="Jenis pesanan">
              <option value="pickup">Ambil sendiri</option>
              <option value="delivery">Diantar (ongkir ditentukan admin)</option>
            </select>
            {form.type === "delivery" && <input {...field("address")} placeholder="Alamat lengkap" aria-label="Alamat" />}
            <input {...field("notes")} placeholder="Catatan (es, gula)" aria-label="Catatan" />
            {error && <p className="form-error" role="alert">{error}</p>}
            <button className="order-button" onClick={checkout} disabled={sending}>
              {sending ? "Mengirim..." : "Buat Pesanan"}
            </button>
          </div>
        )}
      </section>

      {order && (
        <section className="cart-section" id="lacak">
          <div>
            <span className="eyebrow">{order.order_code}</span>
            <h2>{STATUS[order.order_status] || order.order_status}</h2>
            {(order.items || []).map((i, n) => (
              <p key={n}>{i.quantity}x {i.name} ({i.size})</p>
            ))}
            {order.delivery_fee > 0 && <p>Ongkir Rp{formatPrice(order.delivery_fee)}</p>}
          </div>
          <div className="cart-total">
            <span>Total</span>
            <strong>Rp{formatPrice(order.total_amount)}</strong>
          </div>
          {order.order_status === "awaiting_customer_confirmation" && (
            <div className="order-form">
              <button className="order-button" onClick={approve} disabled={sending}>
                Setuju dengan total ini
              </button>
              {error && <p className="form-error" role="alert">{error}</p>}
            </div>
          )}
        </section>
      )}

      {count > 0 && (
        <a className="cart-bar" href="#keranjang">
          <span>Lihat keranjang ({count})</span>
          <strong>Rp{formatPrice(total)}</strong>
        </a>
      )}

      <footer className="footer">
        <a href="#" className="logo">TEH-KO<span>.</span></a>
        <p>Segarnya Bikin Balik Lagi!</p>
        <small>© 2026 TEH-KO. All rights reserved.</small>
      </footer>
    </main>
  );
}
