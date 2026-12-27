
import { useEffect, useState } from "react";

// ISI nomor WhatsApp toko, format 628xxxxxxxxxx (tanpa + atau spasi)
const WA_NUMBER = "";

const products = [
  { id: 1, name: "Original Tea", description: "Teh original yang menyegarkan", price: 5000, emoji: "🍃" },
  { id: 2, name: "Lemon Tea", description: "Perpaduan teh dan lemon segar", price: 7000, emoji: "🍋" },
  { id: 3, name: "Lychee Tea", description: "Manis dan harum buah leci", price: 8000, emoji: "🍑" },
  { id: 4, name: "Milk Tea", description: "Teh creamy dengan susu", price: 8000, emoji: "🥛" }
];

const formatPrice = (price) =>
  new Intl.NumberFormat("id-ID").format(price);

export default function App() {
  const [size, setSize] = useState("Regular");
  const [cart, setCart] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("tehko-cart"));
      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  });
  const [name, setName] = useState("");
  const [note, setNote] = useState("");

  useEffect(() => {
    try {
      localStorage.setItem("tehko-cart", JSON.stringify(cart));
    } catch {}
  }, [cart]);

  const getPrice = (price) =>
    price + (size === "Small" ? -1000 : size === "Large" ? 3000 : 0);

  const addToCart = (product) => {
    const key = `${product.id}-${size}`;
    setCart((current) =>
      current.some((i) => i.key === key)
        ? current.map((i) => (i.key === key ? { ...i, qty: i.qty + 1 } : i))
        : [...current, { key, name: product.name, size, price: getPrice(product.price), qty: 1 }]
    );
  };

  const changeQty = (key, delta) =>
    setCart((current) =>
      current
        .map((i) => (i.key === key ? { ...i, qty: i.qty + delta } : i))
        .filter((i) => i.qty > 0)
    );

  const count = cart.reduce((sum, i) => sum + i.qty, 0);
  const total = cart.reduce((sum, i) => sum + i.price * i.qty, 0);

  const message = [
    "Halo TEH-KO, saya mau pesan:",
    ...cart.map((i) => `- ${i.qty}x ${i.name} (${i.size}) Rp${formatPrice(i.price * i.qty)}`),
    `Total: Rp${formatPrice(total)}`,
    `Nama: ${name}`,
    note && `Catatan: ${note}`
  ].filter(Boolean).join("\n");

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
          {["Small", "Regular", "Large"].map((item) => (
            <button
              key={item}
              className={size === item ? "size active" : "size"}
              onClick={() => setSize(item)}
            >
              {item}
            </button>
          ))}
        </div>

        <div className="product-grid">
          {products.map((product) => (
            <article className="product-card" key={product.id}>
              <div className="product-visual">
                <span>{product.emoji}</span>
              </div>

              <div className="product-info">
                <h3>{product.name}</h3>
                <p>{product.description}</p>

                <div className="product-bottom">
                  <strong>
                    Rp{formatPrice(getPrice(product.price))}
                  </strong>

                  <button
                    className="add-button"
                    onClick={() => addToCart(product)}
                    aria-label={`Tambah ${product.name}`}
                  >
                    +
                  </button>
                </div>
              </div>
            </article>
          ))}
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
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Nama kamu" aria-label="Nama" />
            <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Catatan (es, gula, alamat)" aria-label="Catatan" />
            {WA_NUMBER && name.trim() ? (
              <a className="order-button" href={`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(message)}`} target="_blank" rel="noreferrer">
                Pesan lewat WhatsApp
              </a>
            ) : (
              <button className="order-button" disabled>
                {WA_NUMBER ? "Isi nama dulu" : "Nomor WhatsApp belum diisi"}
              </button>
            )}
          </div>
        )}
      </section>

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
