import { useState, useEffect } from "react"
import Navbar from "../components/Navbar"
import ProductList from "../components/ProductList"

const heroSlides = [
  {
    id: 1,
    title: "Direct Recharge for Gamers",
    subtitle: "Instant topups for PUBG, Free Fire, and more.",
    category: "Direct Recharge",
    image:
      "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=1400&q=80",
  },
  {
    id: 2,
    title: "Gift Cards, Delivered Fast",
    subtitle: "Steam, PlayStation, and digital cards in one place.",
    category: "Gift Cards",
    image:
      "https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=1400&q=80",
  },
  {
    id: 3,
    title: "Premium Consoles & Gear",
    subtitle: "Explore consoles, accessories, and pro-level setup essentials.",
    category: "Consoles",
    image:
      "https://images.unsplash.com/photo-1606144042614-b2417e99c4e3?auto=format&fit=crop&w=1400&q=80",
  },
]

const categoryCards = [
  {
    title: "Direct Recharge",
    description: "Fast topups for in-game credits and diamonds.",
    image: "/images/categories/recharge.jpg",
  },
  {
    title: "Gift Cards",
    description: "Steam, PSN, and other digital wallet cards.",
    image: "/images/categories/giftcard.jpg",
  },
  {
    title: "Consoles",
    description: "PlayStation and other premium gaming devices.",
    image: "/images/categories/consoles.jpg",
  },
  {
    title: "Accessories",
    description: "Headsets, controllers, keyboards, and more.",
    image: "/images/categories/accessories.jpg",
  },
  {
    title: "Subscriptions",
    description: "Netflix and gaming-related digital subscriptions.",
    image: "/images/categories/subscription.jpg",
  },
]

function Home({
  cartCount,
  wishlistCount,
  onAddToCart,
  onToggleWishlist,
  wishlistItems,
  auth,
  onLogout,
}) {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState(["All"])
  const [search, setSearch] = useState("")
  const [category, setCategory] = useState("All")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [activeSlide, setActiveSlide] = useState(0)

  useEffect(() => {
    fetch("http://127.0.0.1:5001/api/products")
      .then((res) => {
        if (!res.ok) {
          throw new Error("Failed to fetch products")
        }
        return res.json()
      })
      .then((data) => {
        setProducts(data)
        setLoading(false)
      })
      .catch(() => {
        setError("Could not load products. Please try again.")
        setLoading(false)
      })
  }, [])

  useEffect(() => {
    fetch("http://127.0.0.1:5001/api/products/categories")
      .then((res) => {
        if (!res.ok) {
          throw new Error("Failed to fetch categories")
        }
        return res.json()
      })
      .then((data) => {
        setCategories(data)
      })
      .catch((err) => {
        console.error("Category fetch error:", err)
      })
  }, [])

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % heroSlides.length)
    }, 4000)

    return () => clearInterval(interval)
  }, [])

  const filteredProducts = products.filter((product) => {
    const matchSearch = product.name
      .toLowerCase()
      .includes(search.toLowerCase())

    const matchCategory = category === "All" || product.category === category

    return matchSearch && matchCategory
  })

  const currentSlide = heroSlides[activeSlide]

  return (
    <div>
      <section className="top-showcase">
        <Navbar
          cartCount={cartCount}
          wishlistCount={wishlistCount}
          auth={auth}
          onLogout={onLogout}
        />

        <div className="search-bar">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            placeholder="Search games, gift cards, subscriptions..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="premium-hero">
          <div className="premium-hero-left">
            <span className="hero-badge">Egamers Nepal</span>
            <h2>{currentSlide.title}</h2>
            <p>{currentSlide.subtitle}</p>

            <div className="hero-cta-group">
              <button
                className="hero-primary-btn"
                onClick={() => setCategory(currentSlide.category)}
              >
                Shop {currentSlide.category}
              </button>

              <button
                className="hero-secondary-btn"
                onClick={() =>
                  window.scrollTo({ top: 760, behavior: "smooth" })
                }
              >
                Browse Products
              </button>
            </div>

            <div className="hero-dots">
              {heroSlides.map((slide, index) => (
                <button
                  key={slide.id}
                  className={`hero-dot ${activeSlide === index ? "active-dot" : ""}`}
                  onClick={() => setActiveSlide(index)}
                ></button>
              ))}
            </div>
          </div>

          <div className="premium-hero-right">
            <div className="hero-slider-card">
              <img
                src={currentSlide.image}
                alt={currentSlide.title}
                className="hero-slider-image"
              />

              <div className="hero-slider-overlay">
                <span className="hero-slider-tag">{currentSlide.category}</span>
                <h3>{currentSlide.title}</h3>
                <p>{currentSlide.subtitle}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="category-showcase-grid">
          {categoryCards.map((item) => (
            <button
              key={item.title}
              className="category-showcase-card image-card"
              onClick={() => setCategory(item.title)}
              style={{ backgroundImage: `url(${item.image})` }}
            >
              <div className="category-showcase-overlay">
                <span className="category-showcase-tag">Category</span>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </div>
            </button>
          ))}
        </div>

        <div className="category-bar">
          {categories.map((cat) => (
            <button
              key={cat}
              className={category === cat ? "active" : ""}
              onClick={() => setCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      </section>

      {loading && (
        <div className="product-grid">
          {Array(8)
            .fill(0)
            .map((_, i) => (
              <div key={i} className="skeleton-card"></div>
            ))}
        </div>
      )}

      {error && <p className="status-message error-message">{error}</p>}

      {!loading && !error && (
        <ProductList
          products={filteredProducts}
          onAddToCart={onAddToCart}
          onToggleWishlist={onToggleWishlist}
          wishlistItems={wishlistItems}
        />
      )}
    </div>
  )
}

export default Home