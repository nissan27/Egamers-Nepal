import { Link } from "react-router-dom"
import { useEffect } from "react"

function OrderSuccess({ onClearCart }) {
  useEffect(() => {
    // Clear cart after successful payment
    if (onClearCart) {
      onClearCart()
    } else {
      // fallback (if using localStorage)
      localStorage.removeItem("cartItems")
    }
  }, [])

  return (
    <div className="success-page">
      <div className="success-box">
        <h1>Payment Successful 🎉</h1>
        <p>Your order has been placed successfully.</p>
        <p>Thank you for shopping with Egamers Nepal.</p>

        <Link to="/">
          <button className="checkout-btn">Back to Home</button>
        </Link>
      </div>
    </div>
  )
}

export default OrderSuccess