
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import ProductCard from "./ProductCard";

export default function OurProducts() {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);

  useEffect(() => {
    fetch("http://localhost:5000/api/products?category=home")
      .then((response) => {
        if (!response.ok) {
          throw new Error("Could not retrieve products");
        }
        return response.json();
      })
      .then((data) => {
        const formattedProducts = data.products.map((p) => ({
          ...p,
          img: p.image_url
        }));

        setProducts(formattedProducts);
      })
      .catch((error) => {
        console.error("Error loading homepage products:", error);
      });
  }, []);

  return (
    <section>

      <h2>Our Products</h2>

      <div className="products-scroll">
        {products.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>

      <div style={{ textAlign: "center", marginTop: "40px" }}>
        <button
          className="view-all-btn"
          onClick={() => navigate("/shop")}
        >
          View All Products
        </button>
      </div>

    </section>
  );
}
