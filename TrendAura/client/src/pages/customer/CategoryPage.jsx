import { Link } from "react-router-dom";
import "./CategoryPage.css";

function CategoryPage({ title, subtitle, banner, products }) {
  return (
    <div className="category-page">

      {/* HERO */}
      <section
        className="category-hero"
        style={{
          backgroundImage: `url(${banner})`,
        }}
      >
        <div className="category-overlay">
          <div className="category-hero-content">
            <span>TrendAura Collection</span>

            <h1>{title}</h1>

            <p>{subtitle}</p>

            <Link to="/products" className="category-btn">
              Shop Collection →
            </Link>
          </div>
        </div>
      </section>

      {/* PRODUCTS */}
      <section className="category-products">

        <div className="category-heading">
          <span>EXPLORE</span>
          <h2>{title} Collection</h2>
          <p>
            Discover premium styles carefully selected for you.
          </p>
        </div>

        <div className="category-grid">

          {products.map((product) => (

            <div className="category-card" key={product.id}>

              <div className="category-image">

                <img
                  src={product.image}
                  alt={product.name}
                />

                <span className="category-badge">
                  NEW
                </span>

              </div>

              <div className="category-info">

                <p>{title}</p>

                <h3>{product.name}</h3>

                <div className="product-bottom">

                  <strong>
                    Rs. {product.price}
                  </strong>

                  <Link
                    to={`/products/${product.id}`}
                    className="view-btn"
                  >
                    View
                  </Link>

                </div>

              </div>

            </div>

          ))}

        </div>

      </section>

    </div>
  );
}

export default CategoryPage;