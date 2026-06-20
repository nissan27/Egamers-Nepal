import { Link } from "react-router-dom"

function CartPage({
  cartItems,
  onRemoveFromCart,
  onIncreaseQuantity,
  onDecreaseQuantity,
}) {
  const totalItems = cartItems.reduce((total, item) => total + item.quantity, 0)

  const totalPrice = cartItems.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  )

  function getImageSrc(image) {
    if (!image) return "/images/products/fallback.jpg"
    return image.startsWith("http") ? image : `/${image}`
  }

  function isDigitalItem(item) {
    return item.selectedVariant || item.playerId || item.category === "Direct Recharge"
  }

  return (
    <div className="cart-page">
      <Link to="/" className="back-link">
        ← Continue Shopping
      </Link>

      <div className="cart-header">
        <div>
          <h1 className="cart-page-title">Shopping Cart</h1>
          <p className="cart-subtitle">
            Review your gaming products before checkout.
          </p>
        </div>

        <span className="cart-count-label">{totalItems} items</span>
      </div>

      {cartItems.length === 0 ? (
        <div className="empty-cart-box">
          <h2>🛒 Your cart is empty</h2>
          <p>Looks like you haven’t added anything yet.</p>

          <Link to="/">
            <button className="checkout-btn">Continue Shopping</button>
          </Link>
        </div>
      ) : (
        <div className="cart-container upgraded-cart-container">
          <div className="cart-list">
            {cartItems.map((item) => (
              <div key={item.id} className="cart-item upgraded-cart-item">
                <div className="cart-image-wrap">
                  <img
                    src={getImageSrc(item.image)}
                    alt={item.name}
                    className="cart-item-image"
                  />

                  <span
                    className={`cart-item-type ${
                      isDigitalItem(item) ? "digital" : "physical"
                    }`}
                  >
                    {isDigitalItem(item) ? "Digital" : "Physical"}
                  </span>
                </div>

                <div className="cart-item-info">
                  <h3>{item.name}</h3>

                  {item.selectedVariant && (
                    <p className="cart-meta">
                      <strong>Package:</strong> {item.selectedVariant.label}
                    </p>
                  )}

                  {item.playerId && (
                    <p className="cart-meta">
                      <strong>Player ID:</strong> {item.playerId}
                    </p>
                  )}

                  <p className="cart-meta">
                    <strong>Delivery:</strong>{" "}
                    {isDigitalItem(item) ? "Instant delivery" : "2–5 days"}
                  </p>

                  <p className="cart-price">Rs. {item.price}</p>

                  <div className="quantity-controls">
                    <button
                      className="qty-btn"
                      onClick={() => onDecreaseQuantity(item.id)}
                    >
                      -
                    </button>

                    <span className="qty-value">{item.quantity}</span>

                    <button
                      className="qty-btn"
                      onClick={() => onIncreaseQuantity(item.id)}
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="cart-item-right">
                  <p className="line-total">
                    Rs. {item.price * item.quantity}
                  </p>

                  <button
                    className="remove-btn"
                    onClick={() => onRemoveFromCart(item.id)}
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>

          <aside className="checkout-box upgraded-checkout-box">
            <h2>Order Summary</h2>

            <div className="summary-row">
              <span>Total Items</span>
              <strong>{totalItems}</strong>
            </div>

            <div className="summary-row">
              <span>Subtotal</span>
              <strong>Rs. {totalPrice}</strong>
            </div>

            <div className="summary-row">
              <span>Discount</span>
              <strong>Rs. 0</strong>
            </div>

            <div className="coupon-box">
              <input type="text" placeholder="Coupon code" />
              <button type="button">Apply</button>
            </div>

            <hr />

            <div className="summary-row grand-total">
              <span>Grand Total</span>
              <strong>Rs. {totalPrice}</strong>
            </div>

            <Link to="/checkout">
              <button className="checkout-btn">Proceed to Checkout</button>
            </Link>

            <p className="secure-note">
              Secure checkout with Khalti / eSewa support.
            </p>
          </aside>
        </div>
      )}
    </div>
  )
}

export default CartPage