import { Link } from "react-router-dom"
import { Heart } from "lucide-react"
import { useState } from "react"

function Product({ product, onAddToCart, onToggleWishlist, wishlistItems }) {
  const isWishlisted = wishlistItems.some((item) => item.id === product.id)
  const hasVariants = product.variants && product.variants.length > 0

  const initialSrc = product.image.startsWith("http")
    ? product.image
    : `/${product.image}`

  const [imgSrc, setImgSrc] = useState(initialSrc)

  return (
    <div className="product-card">
      {hasVariants && <span className="product-badge">Top-up</span>}

      <Link to={`/product/${product.id}`} className="product-title-link">
        <img
          src={imgSrc}
          alt={product.name}
          className="product-image"
          onError={() => {
            if (imgSrc !== "/images/products/fallback.jpg") {
              setImgSrc("/images/products/fallback.jpg")
            }
          }}
        />
      </Link>

      <div className="product-info">
        <Link to={`/product/${product.id}`} className="product-title-link">
          <h3>{product.name}</h3>
        </Link>

        <p className="price">
          {hasVariants ? (
            <>
              <span className="starting-text">Starting from</span>
              <br />
              Rs. {product.variants[0].price}
            </>
          ) : (
            <>Rs. {product.price}</>
          )}
        </p>

        <div className="product-actions">
          {hasVariants ? (
            <Link to={`/product/${product.id}`} className="cart-btn">
              View Options
            </Link>
          ) : (
            <button className="cart-btn" onClick={() => onAddToCart(product)}>
              Add to Cart
            </button>
          )}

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
  )
}

export default Product