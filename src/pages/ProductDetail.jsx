import { useParams, Link } from "react-router-dom"
import { useEffect, useState } from "react"
import { Heart } from "lucide-react"

function ProductDetail({ onAddToCart, onToggleWishlist, wishlistItems }) {
  const { id } = useParams()

  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [selectedVariant, setSelectedVariant] = useState(null)
  const [playerId, setPlayerId] = useState("")

  useEffect(() => {
    fetch(`http://127.0.0.1:5001/api/products/${id}`)
      .then((res) => {
        if (!res.ok) {
          throw new Error("Failed to fetch product")
        }
        return res.json()
      })
      .then((data) => {
        setProduct(data)

        if (data.variants && data.variants.length > 0) {
          setSelectedVariant(data.variants[0])
        }

        setLoading(false)
      })
      .catch(() => {
        setError("Could not load product details.")
        setLoading(false)
      })
  }, [id])

  if (loading) {
    return <p className="status-message">Loading product details...</p>
  }

  if (error) {
    return <p className="status-message error-message">{error}</p>
  }

  if (!product) {
    return <p className="status-message">Product not found.</p>
  }

  const imageSrc = product.image.startsWith("http")
    ? product.image
    : `/${product.image}`

  const isWishlisted = wishlistItems.some((item) => item.productId === product.id || item.id === product.id)

  function handleAddSelectedToCart() {
    if (product.requiresPlayerId && !playerId.trim()) {
      alert("Please enter Player ID")
      return
    }

    const cartItem = {
      id: `${product.id}-${selectedVariant ? selectedVariant.id : "default"}`,
      productId: product.id,
      name: product.name,
      image: product.image,
      category: product.category,
      selectedVariant: selectedVariant || null,
      price: selectedVariant ? selectedVariant.price : product.price,
      playerId: product.requiresPlayerId ? playerId.trim() : "",
      quantity: 1,
    }

    onAddToCart(cartItem)
  }

  return (
    <div className="detail-page">
      <Link to="/" className="back-link">← Back to Home</Link>

      <div className="detail-card detail-card-animated">
        <div className="detail-image-box">
          <img src={imageSrc} alt={product.name} className="detail-image" />
        </div>

        <div className="detail-info">
          <span className="detail-top-tag">{product.category}</span>
          <h1>{product.name}</h1>
          <p className="detail-description">{product.description}</p>

          {product.requiresPlayerId && (
            <div className="player-id-box">
              <label htmlFor="playerId">Player ID</label>
              <input
                id="playerId"
                type="text"
                placeholder="Enter your Player ID"
                value={playerId}
                onChange={(e) => setPlayerId(e.target.value)}
              />
            </div>
          )}

          {product.variants && product.variants.length > 0 && (
            <div className="variant-section">
              <h3 className="variant-heading">Select Package</h3>

              <div className="variant-grid">
                {product.variants.map((variant) => (
                  <button
                    key={variant.id}
                    className={`variant-card ${
                      selectedVariant?.id === variant.id ? "active" : ""
                    }`}
                    onClick={() => setSelectedVariant(variant)}
                  >
                    <h4>{variant.label}</h4>
                    <p>Rs. {variant.price}</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="detail-price-box">
            <span className="detail-price-label">Price</span>
            <strong className="detail-price-value">
              Rs. {selectedVariant ? selectedVariant.price : product.price}
            </strong>
          </div>

          <div className="detail-actions">
            <button className="detail-btn" onClick={handleAddSelectedToCart}>
              Add to Cart
            </button>

            <button
              className={`wishlist-btn ${isWishlisted ? "active-wishlist" : ""}`}
              onClick={() => onToggleWishlist(product)}
            >
              <Heart
                size={18}
                strokeWidth={2}
                fill={isWishlisted ? "currentColor" : "none"}
              />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProductDetail