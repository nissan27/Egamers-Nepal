import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"

function CheckoutPage({ cartItems, onClearCart }) {
  const navigate = useNavigate()

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    address: "",
  })

  const totalItems = cartItems.reduce((total, item) => total + item.quantity, 0)
  const totalPrice = cartItems.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  )

  function handleChange(e) {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
  
    if (!formData.fullName || !formData.email || !formData.phone || !formData.address) {
      alert("Please fill in all checkout fields.")
      return
    }
  
    if (cartItems.length === 0) {
      alert("Your cart is empty.")
      return
    }
  
    try {
      const orderRes = await fetch("http://127.0.0.1:5001/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...formData,
          cartItems,
        }),
      })
  
      const orderData = await orderRes.json()
  
      if (!orderRes.ok) {
        throw new Error(orderData.message || "Failed to create order")
      }
  
      const payRes = await fetch("http://127.0.0.1:5001/api/payments/khalti/initiate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          orderId: orderData.id,
        }),
      })
  
      const payData = await payRes.json()
  
      if (!payRes.ok) {
        throw new Error(payData.message || "Failed to initiate payment")
      }
  
      window.location.href = payData.paymentUrl
    } catch (err) {
      alert(err.message || "Could not start payment.")
    }
  }

  return (
    <div className="checkout-page">
      <Link to="/cart" className="back-link">← Back to Cart</Link>

      <h1 className="checkout-title">Checkout</h1>

      <div className="checkout-layout">
        <form className="checkout-form" onSubmit={handleSubmit}>
          <h2>Billing Details</h2>

          <input
            type="text"
            name="fullName"
            placeholder="Full Name"
            value={formData.fullName}
            onChange={handleChange}
          />

          <input
            type="email"
            name="email"
            placeholder="Email Address"
            value={formData.email}
            onChange={handleChange}
          />

          <input
            type="text"
            name="phone"
            placeholder="Phone Number"
            value={formData.phone}
            onChange={handleChange}
          />

          <textarea
            name="address"
            placeholder="Full Address"
            rows="4"
            value={formData.address}
            onChange={handleChange}
          ></textarea>

          <button type="submit" className="place-order-btn">
            Place Order
          </button>
        </form>

        <div className="checkout-summary">
          <h2>Order Summary</h2>

          {cartItems.length === 0 ? (
            <p>Your cart is empty.</p>
          ) : (
            <>
              {cartItems.map((item) => (
                <div key={item.id} className="summary-item">
                  <span>{item.name} × {item.quantity}</span>
                  <span>Rs. {item.price * item.quantity}</span>
                </div>
              ))}

              <hr />

              <p><strong>Total Items:</strong> {totalItems}</p>
              <p><strong>Total Price:</strong> Rs. {totalPrice}</p>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

export default CheckoutPage