import { Link } from "react-router-dom"
import { Heart, ShoppingCart, User, LogOut } from "lucide-react"
import logo from "../assets/egamers-logo.png"

function Navbar({ cartCount, wishlistCount, auth, onLogout }) {
  return (
    <header className="navbar">
      <Link to="/" className="logo-link brand-wrap">
        <img src={logo} alt="Egamers Nepal" className="brand-logo" />

        <div className="brand-text">
          <h1 className="logo">Egamers Nepal</h1>
          <p className="brand-tagline">Digital gaming marketplace</p>
        </div>
      </Link>

      <div className="nav-actions">
        {auth?.user ? (
          <>
            <div className="premium-link user-pill">
              <User size={18} strokeWidth={2} />
              <span>{auth.user.name}</span>
            </div>

            {auth.user.role === "ADMIN" && (
              <Link to="/admin" className="premium-link admin-link">
                <span>Admin</span>
              </Link>
            )}

            <button className="premium-link nav-btn logout-btn" onClick={onLogout}>
              <LogOut size={18} strokeWidth={2} />
              <span>Logout</span>
            </button>
          </>
        ) : (
          <Link to="/login" className="login-btn">
            Login
          </Link>
        )}

        <Link to="/wishlist" className="icon-pill" title="Wishlist">
          <Heart size={18} strokeWidth={2} />
          <span className="count-pill">{wishlistCount}</span>
        </Link>

        <Link to="/cart" className="icon-pill cart-pill" title="Cart">
          <ShoppingCart size={18} strokeWidth={2} />
          <span className="count-pill">{cartCount}</span>
        </Link>
      </div>
    </header>
  )
}

export default Navbar