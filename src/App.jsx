import { useState, useEffect } from "react"
import { Routes, Route } from "react-router-dom"
import Home from "./pages/Home"
import ProductDetail from "./pages/ProductDetail"
import CartPage from "./pages/CartPage"
import WishlistPage from "./pages/WishlistPage"
import CheckoutPage from "./pages/CheckoutPage"
import OrderSuccess from "./pages/OrderSuccess"
import AdminPage from "./pages/AdminPage"
import LoginPage from "./pages/LoginPage"
import SignupPage from "./pages/SignupPage"
import ProtectedAdminRoute from "./components/ProtectedAdminRoute"
import WhatsAppButton from "./components/WhatsAppButton"

function App() {
  const [cartItems, setCartItems] = useState(() => {
    const savedCart = localStorage.getItem("cartItems")
    return savedCart ? JSON.parse(savedCart) : []
  })

  const [wishlistItems, setWishlistItems] = useState(() => {
    const savedWishlist = localStorage.getItem("wishlistItems")
    return savedWishlist ? JSON.parse(savedWishlist) : []
  })

  const [auth, setAuth] = useState(() => {
    const savedAuth = localStorage.getItem("auth")
    return savedAuth ? JSON.parse(savedAuth) : { token: null, user: null }
  })

  const [toastMessage, setToastMessage] = useState("")

  useEffect(() => {
    localStorage.setItem("cartItems", JSON.stringify(cartItems))
  }, [cartItems])

  useEffect(() => {
    localStorage.setItem("wishlistItems", JSON.stringify(wishlistItems))
  }, [wishlistItems])

  useEffect(() => {
    localStorage.setItem("auth", JSON.stringify(auth))
  }, [auth])

  function showToast(message) {
    setToastMessage(message)

    setTimeout(() => {
      setToastMessage("")
    }, 2000)
  }

  function handleLogin(data) {
    setAuth({
      token: data.token,
      user: data.user,
    })
    showToast("Logged in successfully")
  }

  function handleLogout() {
    setAuth({
      token: null,
      user: null,
    })
    showToast("Logged out successfully")
  }

  function handleAddToCart(product) {
    showToast(`${product.name} added to cart`)

    setCartItems((prevItems) => {
      const existingItem = prevItems.find((item) => item.id === product.id)

      if (existingItem) {
        return prevItems.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      }

      return [...prevItems, { ...product, quantity: 1 }]
    })
  }

  function handleToggleWishlist(product) {
    setWishlistItems((prevItems) => {
      const exists = prevItems.find((item) => item.id === product.id)

      if (exists) {
        showToast(`${product.name} removed from wishlist`)
        return prevItems.filter((item) => item.id !== product.id)
      }

      showToast(`${product.name} added to wishlist`)
      return [...prevItems, product]
    })
  }

  function handleRemoveFromCart(id) {
    setCartItems((prevItems) => prevItems.filter((item) => item.id !== id))
  }

  function handleIncreaseQuantity(id) {
    setCartItems((prevItems) =>
      prevItems.map((item) =>
        item.id === id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      )
    )
  }

  function handleDecreaseQuantity(id) {
    setCartItems((prevItems) =>
      prevItems
        .map((item) =>
          item.id === id
            ? { ...item, quantity: item.quantity - 1 }
            : item
        )
        .filter((item) => item.quantity > 0)
    )
  }

  function handleClearCart() {
    setCartItems([])
  }

  const cartCount = cartItems.reduce((total, item) => total + item.quantity, 0)

  return (
    <>
      {toastMessage && <div className="toast">{toastMessage}</div>}

      <Routes>
        <Route
          path="/"
          element={
            <Home
              cartCount={cartCount}
              wishlistCount={wishlistItems.length}
              onAddToCart={handleAddToCart}
              onToggleWishlist={handleToggleWishlist}
              wishlistItems={wishlistItems}
              auth={auth}
              onLogout={handleLogout}
            />
          }
        />

        <Route
          path="/product/:id"
          element={
            <ProductDetail
              onAddToCart={handleAddToCart}
              onToggleWishlist={handleToggleWishlist}
              wishlistItems={wishlistItems}
            />
          }
        />

        <Route
          path="/cart"
          element={
            <CartPage
              cartItems={cartItems}
              onRemoveFromCart={handleRemoveFromCart}
              onIncreaseQuantity={handleIncreaseQuantity}
              onDecreaseQuantity={handleDecreaseQuantity}
            />
          }
        />

        <Route
          path="/wishlist"
          element={
            <WishlistPage
              wishlistItems={wishlistItems}
              onToggleWishlist={handleToggleWishlist}
              onAddToCart={handleAddToCart}
            />
          }
        />

        <Route
          path="/checkout"
          element={
            <CheckoutPage
              cartItems={cartItems}
              onClearCart={handleClearCart}
            />
          }
        />

        <Route path="/order-success" element={<OrderSuccess />} />
        <Route path="/admin" element={<AdminPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/login" element={<LoginPage onLogin={handleLogin} />} />
      </Routes>

      <WhatsAppButton />
    </>
  )
}

export default App