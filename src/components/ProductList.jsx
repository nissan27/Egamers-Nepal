import Product from "./Product"


function ProductList({
  products,
  onAddToCart,
  onToggleWishlist,
  wishlistItems,
}) {
  return (
    <section className="product-grid">
      {products.map((product) => (
        <Product
          key={product.id}
          product={product}
          onAddToCart={onAddToCart}
          onToggleWishlist={onToggleWishlist}
          wishlistItems={wishlistItems}
        />
      ))}
    </section>
  )
}

export default ProductList