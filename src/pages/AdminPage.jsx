import { useEffect, useState } from "react"
import { Link } from "react-router-dom"

const API_URL = "http://127.0.0.1:5001"

function AdminPage() {
  const [products, setProducts] = useState([])
  const [orders, setOrders] = useState([])
  const [giftCodes, setGiftCodes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [editingProduct, setEditingProduct] = useState(null)
  const [toastMessage, setToastMessage] = useState("")
  const [activeTab, setActiveTab] = useState("orders")
  const [activeOrderTab, setActiveOrderTab] = useState("online")
  const [selectedGiftProduct, setSelectedGiftProduct] = useState("")
  const [giftCodeText, setGiftCodeText] = useState("")
  const [categories, setCategories] = useState([])
  const [newCategoryName, setNewCategoryName] = useState("")

  const [formData, setFormData] = useState({
    name: "",
    price: "",
    costPrice: "",
    category: "",
    image: "",
    description: "",
  })

  const [authorized, setAuthorized] = useState(false)
  const [checkedPassword, setCheckedPassword] = useState(false)

  useEffect(() => {
    const password = prompt("Enter admin password")

    if (password === "1234") {
      setAuthorized(true)
    } else {
      alert("Wrong password")
    }

    setCheckedPassword(true)
  }, [])

  useEffect(() => {
    if (authorized) {
      fetchProducts()
      fetchOrders()
      fetchGiftCodes()
      fetchCategories()
    }
  }, [authorized])

  function showToast(message) {
    setToastMessage(message)
    setTimeout(() => setToastMessage(""), 2000)
  }

  function fetchProducts() {
    setLoading(true)

    fetch(`${API_URL}/api/products`)
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch products")
        return res.json()
      })
      .then((data) => {
        setProducts(data)
        setLoading(false)
      })
      .catch(() => {
        setError("Could not load admin products.")
        setLoading(false)
      })
  }

  function fetchCategories() {
    fetch(`${API_URL}/api/products/categories`)
      .then((res) => res.json())
      .then((data) => setCategories(data.filter((cat) => cat !== "All")))
      .catch((err) => console.error("Category fetch error:", err))
  }

  function fetchOrders() {
    fetch(`${API_URL}/api/orders`)
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch orders")
        return res.json()
      })
      .then((data) => setOrders(data))
      .catch((err) => console.error("Order fetch error:", err))
  }

  function fetchGiftCodes() {
    fetch(`${API_URL}/api/gift-codes`)
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch gift codes")
        return res.json()
      })
      .then((data) => setGiftCodes(data))
      .catch((err) => console.error("Gift code fetch error:", err))
  }

  function updateOrderStatus(id, status) {
    fetch(`${API_URL}/api/orders/${id}/status`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    })
      .then((res) => {
        if (!res.ok) throw new Error("Failed")
        return res.json()
      })
      .then(() => {
        showToast("Order status updated")
        fetchOrders()
      })
      .catch(() => alert("Could not update order status."))
  }

  function handleBulkGiftCodeUpload(e) {
    e.preventDefault()

    if (!selectedGiftProduct) {
      alert("Please select a gift card product.")
      return
    }

    const codes = giftCodeText
      .split("\n")
      .map((code) => code.trim())
      .filter(Boolean)

    if (codes.length === 0) {
      alert("Please enter at least one code.")
      return
    }

    fetch(`${API_URL}/api/gift-codes/bulk`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        productId: selectedGiftProduct,
        codes,
      }),
    })
      .then((res) => {
        if (!res.ok) throw new Error("Failed")
        return res.json()
      })
      .then((data) => {
        showToast(`${data.count} gift codes uploaded`)
        setGiftCodeText("")
        fetchGiftCodes()
        fetchProducts()
      })
      .catch(() => alert("Could not upload gift codes."))
  }

  function handleChange(e) {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  function handleSubmit(e) {
    e.preventDefault()

    const url = editingProduct
      ? `${API_URL}/api/products/${editingProduct.id}`
      : `${API_URL}/api/products`

    const method = editingProduct ? "PUT" : "POST"

    fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...formData,
        price: formData.price ? Number(formData.price) : null,
        costPrice: formData.costPrice ? Number(formData.costPrice) : null,
      }),
    })
      .then((res) => {
        if (!res.ok) throw new Error("Failed")
        return res.json()
      })
      .then(() => {
        showToast(
          editingProduct
            ? "Product updated successfully"
            : "Product added successfully"
        )

        setFormData({
          name: "",
          price: "",
          costPrice: "",
          category: "",
          image: "",
          description: "",
        })

        setEditingProduct(null)
        fetchProducts()
      })
      .catch(() => alert("Could not save product."))
  }

  function handleAddCategory(e) {
    e.preventDefault()
  
    if (!newCategoryName.trim()) {
      alert("Please enter a category name.")
      return
    }
  
    fetch(`${API_URL}/api/products/categories`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name: newCategoryName.trim(),
      }),
    })
      .then((res) => {
        if (!res.ok) throw new Error("Failed")
        return res.json()
      })
      .then(() => {
        showToast("Category added successfully")
        setNewCategoryName("")
        fetchCategories()
      })
      .catch(() => alert("Could not add category."))
  }

  function updateProductFulfillmentMode(id, fulfillmentMode) {
    fetch(`${API_URL}/api/products/${id}/fulfillment-mode`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ fulfillmentMode }),
    })
      .then((res) => {
        if (!res.ok) throw new Error("Failed")
        return res.json()
      })
      .then(() => {
        showToast("Fulfillment mode updated")
        fetchProducts()
        fetchOrders()
      })
      .catch(() => alert("Could not update fulfillment mode."))
  }

  function handleEdit(product) {
    setEditingProduct(product)

    setFormData({
      name: product.name,
      price: product.price || "",
      costPrice: product.costPrice || "",
      category: product.category,
      image: product.image,
      description: product.description,
    })

    setActiveTab("products")
  }

  function handleDelete(id) {
    fetch(`${API_URL}/api/products/${id}`, {
      method: "DELETE",
    })
      .then((res) => {
        if (!res.ok) throw new Error("Failed to delete product")
        return res.json()
      })
      .then(() => {
        showToast("Product deleted successfully")
        fetchProducts()
      })
      .catch(() => alert("Could not delete product."))
  }

  function getImageSrc(image) {
    if (!image) return ""
    return image.startsWith("http") ? image : `/${image}`
  }

  if (!checkedPassword) return null

  if (!authorized) {
    return <h2 className="status-message error-message">Access Denied</h2>
  }

  const activeOrders = orders.filter(
    (order) => order.status !== "COMPLETED" && order.status !== "CANCELLED"
  )

  const completedOrders = orders.filter(
    (order) => order.status === "COMPLETED" || order.status === "CANCELLED"
  )

  const onlineOrders = activeOrders.filter((order) =>
    order.items?.some((item) => item.variantLabel || item.playerId)
  )

  const physicalOrders = activeOrders.filter(
    (order) => !order.items?.some((item) => item.variantLabel || item.playerId)
  )

  const visibleOrders =
    activeOrderTab === "online" ? onlineOrders : physicalOrders

  const giftCardProducts = products.filter(
    (product) => product.type === "giftcard"
  )

  const selectedProductCodes = selectedGiftProduct
    ? giftCodes.filter((code) => code.productId === selectedGiftProduct)
    : giftCodes

  const availableGiftCodes = selectedProductCodes.filter(
    (code) => code.status === "AVAILABLE"
  )

  const soldGiftCodes = selectedProductCodes.filter(
    (code) => code.status === "SOLD"
  )

  const disabledGiftCodes = selectedProductCodes.filter(
    (code) => code.status === "DISABLED"
  )

  return (
    <div className="admin-page">
      {toastMessage && <div className="toast">{toastMessage}</div>}

      <Link to="/" className="back-link">
        ← Back to Home
      </Link>

      <h1 className="admin-title">Admin Panel</h1>

      <div className="admin-nav-tabs">
        <button
          className={activeTab === "orders" ? "active" : ""}
          onClick={() => setActiveTab("orders")}
        >
          Order Management
        </button>

        <button
          className={activeTab === "history" ? "active" : ""}
          onClick={() => setActiveTab("history")}
        >
          Completed Orders
        </button>

        <button
          className={activeTab === "products" ? "active" : ""}
          onClick={() => setActiveTab("products")}
        >
          Products
        </button>

        <button
          className={activeTab === "gift-codes" ? "active" : ""}
          onClick={() => setActiveTab("gift-codes")}
        >
          Gift Cards
        </button>
      </div>

      {activeTab === "orders" && (
        <div className="admin-orders">
          <div className="admin-section-header">
            <div>
              <h2>Order Management</h2>
              <p>Manage active digital and shipping orders</p>
            </div>
          </div>

          <div className="admin-tabs">
            <button
              className={activeOrderTab === "online" ? "active" : ""}
              onClick={() => setActiveOrderTab("online")}
            >
              Online Orders
            </button>

            <button
              className={activeOrderTab === "physical" ? "active" : ""}
              onClick={() => setActiveOrderTab("physical")}
            >
              Physical / Shipping Orders
            </button>
          </div>

          <OrderTable
            orders={visibleOrders}
            editable
            updateOrderStatus={updateOrderStatus}
          />
        </div>
      )}

      {activeTab === "history" && (
        <div className="admin-orders history-section">
          <div className="admin-section-header">
            <div>
              <h2>Completed Orders</h2>
              <p>Completed and cancelled order history</p>
            </div>
          </div>

          <OrderTable orders={completedOrders} editable={false} />
        </div>
      )}

      {activeTab === "products" && (
        <div className="admin-layout">
          <form className="admin-form category-form" onSubmit={handleAddCategory}>
            <h2>Add Category</h2>

            <input
              type="text"
              placeholder="Category name"
              value={newCategoryName}
              onChange={(e) => setNewCategoryName(e.target.value)}
            />

            <button type="submit" className="place-order-btn">
              Add Category
            </button>
          </form>
          <form className="admin-form" onSubmit={handleSubmit}>
            <h2>{editingProduct ? "Edit Product" : "Add New Product"}</h2>

            <input
              type="text"
              name="name"
              placeholder="Product Name"
              value={formData.name}
              onChange={handleChange}
            />

            <input
              type="number"
              name="price"
              placeholder="Selling Price"
              value={formData.price}
              onChange={handleChange}
            />

            <input
              type="number"
              name="costPrice"
              placeholder="Cost Price"
              value={formData.costPrice}
              onChange={handleChange}
            />

            <select
              name="category"
              value={formData.category}
              onChange={handleChange}
            >
              <option value="">Select Category</option>
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>

            <input
              type="text"
              name="image"
              placeholder="Image URL"
              value={formData.image}
              onChange={handleChange}
            />

            <textarea
              name="description"
              placeholder="Description"
              rows="4"
              value={formData.description}
              onChange={handleChange}
            ></textarea>

            <button type="submit" className="place-order-btn">
              {editingProduct ? "Update Product" : "Add Product"}
            </button>
          </form>

          <div className="admin-products">
            <h2>Manage Products</h2>

            {loading && <p className="status-message">Loading products...</p>}
            {error && <p className="status-message error-message">{error}</p>}

            {!loading && !error && (
              <div className="admin-product-list">
                {products.map((product) => (
                  <div key={product.id} className="admin-product-item">
                    <img
                      src={getImageSrc(product.image)}
                      alt={product.name}
                      className="admin-product-image"
                    />

                    <div className="admin-product-info">
                      <h3>{product.name}</h3>
                      <p>Sell: Rs. {product.price ?? "Variant based"}</p>
                      <p>
                        Cost:{" "}
                        {product.costPrice != null
                          ? `Rs. ${product.costPrice}`
                          : "Not set"}
                      </p>
                      {product.price != null && product.costPrice != null && (
                        <p className="muted-text">
                          Profit: Rs. {Number(product.price) - Number(product.costPrice)}
                        </p>
                      )}
                      <p>{product.category}</p>
                      <p className="muted-text">Stock: {product.stock ?? 0}</p>
                    </div>

                    <div className="product-fulfillment">
                      <label>Mode</label>

                      {product.automationSupported ? (
                        <select
                          value={product.fulfillmentMode || "MANUAL"}
                          onChange={(e) =>
                            updateProductFulfillmentMode(product.id, e.target.value)
                          }
                          className="order-status-select"
                        >
                          <option value="MANUAL">Manual</option>
                          <option value="AUTO">Auto</option>
                        </select>
                      ) : (
                        <span className="fulfillment-disabled">
                          Automation Not Supported
                        </span>
                      )}
                    </div>

                    <div className="admin-actions">
                      <button
                        type="button"
                        className="edit-btn"
                        onClick={() => handleEdit(product)}
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        className="remove-btn"
                        onClick={() => handleDelete(product.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === "gift-codes" && (
        <div className="admin-orders">
          <div className="admin-section-header">
            <div>
              <h2>Gift Card Management</h2>
              <p>Upload and monitor digital gift card inventory</p>
            </div>
          </div>

          <div className="gift-code-stats">
            <div className="gift-stat-card">
              <h3>{availableGiftCodes.length}</h3>
              <p>Available Codes</p>
            </div>

            <div className="gift-stat-card">
              <h3>{soldGiftCodes.length}</h3>
              <p>Sold Codes</p>
            </div>

            <div className="gift-stat-card">
              <h3>{disabledGiftCodes.length}</h3>
              <p>Disabled Codes</p>
            </div>
          </div>

          <form className="gift-code-form" onSubmit={handleBulkGiftCodeUpload}>
            <h3>Upload Gift Codes</h3>

            <select
              value={selectedGiftProduct}
              onChange={(e) => setSelectedGiftProduct(e.target.value)}
            >
              <option value="">Select Gift Card Product</option>
              {giftCardProducts.map((product) => (
                <option key={product.id} value={product.id}>
                  {product.name}
                </option>
              ))}
            </select>

            <textarea
              rows="7"
              placeholder={`Paste codes here, one per line:\nSTEAM-CODE-1001\nSTEAM-CODE-1002\nSTEAM-CODE-1003`}
              value={giftCodeText}
              onChange={(e) => setGiftCodeText(e.target.value)}
            />

            <button type="submit" className="place-order-btn">
              Upload Codes
            </button>
          </form>

          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Product</th>
                  <th>Status</th>
                  <th>Order</th>
                  <th>Added</th>
                </tr>
              </thead>

              <tbody>
                {selectedProductCodes.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="empty-table">
                      No gift codes found.
                    </td>
                  </tr>
                ) : (
                  selectedProductCodes.map((code) => (
                    <tr key={code.id}>
                      <td>
                        <strong>{code.code}</strong>
                      </td>

                      <td>{code.product?.name || "Unknown Product"}</td>

                      <td>
                        <span
                          className={`status-badge ${code.status?.toLowerCase()}`}
                        >
                          {code.status}
                        </span>
                      </td>

                      <td>
                        {code.order?.orderNumber || (
                          <span className="muted-text">Not sold</span>
                        )}
                      </td>

                      <td>
                        <span className="muted-text">
                          {new Date(code.createdAt).toLocaleDateString()}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}

function OrderTable({ orders, editable, updateOrderStatus }) {
  return (
    <div className="admin-table-wrapper">
      <table className="admin-table">
        <thead>
          <tr>
            <th>Order</th>
            <th>Customer</th>
            <th>Items</th>
            <th>Total</th>
            <th>Payment</th>
            <th>Fulfillment</th>
            <th>Status</th>
            <th>Assigned To</th>
          </tr>
        </thead>

        <tbody>
          {orders.length === 0 ? (
            <tr>
              <td colSpan="8" className="empty-table">
                No orders found.
              </td>
            </tr>
          ) : (
            orders.map((order) => (
              <tr key={order.id}>
                <td>
                  <strong>{order.orderNumber}</strong>
                  <br />
                  <span className="muted-text">
                    {new Date(order.createdAt).toLocaleDateString()}
                  </span>
                </td>

                <td>
                  <strong>{order.fullName}</strong>
                  <br />
                  <span className="muted-text">{order.phone}</span>
                  <br />
                  <span className="muted-text">{order.email}</span>
                </td>

                <td>
                  {order.items?.map((item) => (
                    <div key={item.id} className="order-item-line">
                      {item.productName}
                      {item.variantLabel && (
                        <span className="muted-text">
                          {" "}
                          — {item.variantLabel}
                        </span>
                      )}
                      {item.playerId && (
                        <span className="muted-text">
                          {" "}
                          — ID: {item.playerId}
                        </span>
                      )}
                    </div>
                  ))}
                </td>

                <td>Rs. {order.totalAmount}</td>
                <td>
                  <span
                    className={`status-badge ${order.paymentStatus?.toLowerCase()}`}
                  >
                    {order.paymentStatus || "PENDING"}
                  </span>
                </td>
                <td>
                  <span
                    className={`fulfillment-badge ${
                      order.items?.some(
                        (item) => item.product?.fulfillmentMode === "AUTO"
                      )
                        ? "auto"
                        : "manual"
                    }`}
                  >
                    {order.items?.some(
                      (item) => item.product?.fulfillmentMode === "AUTO"
                    )
                      ? "AUTO"
                      : "MANUAL"}
                  </span>
                </td>

                <td>
                  {editable ? (
                    <select
                      value={order.status}
                      onChange={(e) =>
                        updateOrderStatus(order.id, e.target.value)
                      }
                      className="order-status-select"
                    >
                      <option value="PENDING">Pending</option>
                      <option value="PAID">Paid</option>
                      <option value="PROCESSING">Processing</option>
                      <option value="COMPLETED">Completed</option>
                      <option value="CANCELLED">Cancelled</option>
                    </select>
                  ) : (
                    <span
                      className={`status-badge ${order.status?.toLowerCase()}`}
                    >
                      {order.status}
                    </span>
                  )}
                </td>

                <td>
                  <span className="muted-text">Unassigned</span>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  )
}

export default AdminPage
