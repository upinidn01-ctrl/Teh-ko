
import { useState } from "react";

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
  const [cart, setCart] = useState([]);

  const getPrice = (price) =>
    price + (size === "Small" ? -1000 : size === "Large" ? 3000 : 0);

  const addToCart = (product) => {
    setCart((current) => [
      ...current,
      {
        ...product,
        size,
        finalPrice: getPrice(product.price)
      }
    ]);
  };

  const total = cart.reduce(
    (sum, item) => sum + item.finalPrice,
    0
  );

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

      <section className="cart-section">
        <div>
          <span className="eyebrow">YOUR ORDER</span>
          <h2>Keranjang Kamu</h2>
          <p>{cart.length} produk dipilih</p>
        </div>

        <div className="cart-total">
          <span>Total sementara</span>
          <strong>Rp{formatPrice(total)}</strong>
        </div>

        <div className="cart-items">
          {cart.map((item, index) => (
            <div className="cart-item" key={`${item.id}-${index}`}>
              <span>{item.name} · {item.size}</span>
              <strong>Rp{formatPrice(item.finalPrice)}</strong>
            </div>
          ))}
        </div>
      </section>

      <footer className="footer">
        <a href="#" className="logo">TEH-KO<span>.</span></a>
        <p>Segarnya Bikin Balik Lagi!</p>
        <small>© 2026 TEH-KO. All rights reserved.</small>
      </footer>
    </main>
  );
}
