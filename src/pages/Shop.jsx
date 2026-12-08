
import { useContext, useEffect, useState } from "react";
import { ShopContext } from "../context/ShopContext";
import ProductCard from "../components/ProductCard";

export default function Shop() {
  const { cart, setCart, wishlist, setWishlist, search } =
    useContext(ShopContext);

  const [products, setProducts] = useState([]);

  // Get Shop products from the MySQL database
  useEffect(() => {
    fetch("http://localhost:5000/api/products?category=shop")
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
        console.error("Error loading products:", error);
      });
  }, []);

  // SEARCH FILTER LOGIC
  const filteredProducts = products.filter((p) =>
    p.name.toLowerCase().includes((search || "").toLowerCase())
  );

  const addToCart = (product, qty) => {
    setCart([...cart, { ...product, qty }]);
  };

  const toggleWishlist = (product) => {
    if (wishlist.find((p) => p.id === product.id)) {
      setWishlist(wishlist.filter((p) => p.id !== product.id));
    } else {
      setWishlist([...wishlist, product]);
    }
  };

  return (
    <div style={{ padding: "40px" }}>

      <h2 style={{ textAlign: "center", marginBottom: "30px" }}>
        Our Products
      </h2>

      <div className="products-grid">

        {filteredProducts.map((p) => (
          <ProductCard
            key={p.id}
            product={p}
            addToCart={addToCart}
            toggleWishlist={toggleWishlist}
          />
        ))}

      </div>

    </div>
  );
}
