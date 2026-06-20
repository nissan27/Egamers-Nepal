import { Link } from "react-router-dom"
import { Heart } from "lucide-react"

function WishlistPage({ wishlistItems, onToggleWishlist, onAddToCart }) {
  return (
    <div className="wishlist-page">
      <Link to="/" className="back-link">← Continue Shopping</Link>

      <h1 className="wishlist-title">My Wishlist</h1>

      {wishlistItems.length === 0 ? (
        <p className="status-message">Your wishlist is empty.</p>
      ) : (
        <div className="product-grid">
          {wishlistItems.map((product) => (
            <div key={product.id} className="product-card">
              <img
                src={product.image}
                alt={product.name}
                className="product-image"
              />

              <div className="product-info">
                <h3>{product.name}</h3>
                <p className="price">Rs. {product.price}</p>

                <div className="product-actions">
                  <button
                    className="cart-btn"
                    onClick={() => onAddToCart(product)}
                  >
                    Add to Cart
                  </button>

                  <button
                    className="wishlist-btn active-wishlist"
                    onClick={() => onToggleWishlist(product)}
                  >
                    <Heart size={18} fill="currentColor" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default WishlistPage