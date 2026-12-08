
import { useContext, useState } from "react";
import { ShopContext } from "../context/ShopContext";
import { useNavigate } from "react-router-dom";

export default function Checkout() {
  const { cart, setCart } = useContext(ShopContext);
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    address: ""
  });

  const [loading, setLoading] = useState(false);

  const total = cart.reduce(
    (acc, item) => acc + Number(item.price) * item.qty,
    0
  );

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleOrder = async () => {
    if (!form.name || !form.email || !form.address) {
      alert("Please fill all fields");
      return;
    }

    if (cart.length === 0) {
      alert("Your cart is empty");
      return;
    }

    const token = localStorage.getItem("token");

    if (!token) {
      alert("Please log in before placing an order.");
      navigate("/login");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("http://localhost:5000/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          items: cart.map((item) => ({
            product_id: item.id,
            quantity: item.qty
          }))
        })
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Could not place your order");
        return;
      }

      setCart([]);
      alert("Order placed successfully!");
      navigate("/success");

    } catch (error) {
      console.error("Order error:", error);
      alert("Could not connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="checkout-container">
      <h2>Checkout</h2>

      <div className="checkout-box">

        <div className="checkout-form">
          <input
            type="text"
            name="name"
            placeholder="Full Name"
            value={form.name}
            onChange={handleChange}
          />

          <input
            type="email"
            name="email"
            placeholder="Email"
            value={form.email}
            onChange={handleChange}
          />

          <input
            type="text"
            name="address"
            placeholder="Shipping Address"
            value={form.address}
            onChange={handleChange}
          />

          <p>Demo checkout — no real payment is processed.</p>
        </div>

        <div className="checkout-summary">
          <h3>Order Summary</h3>

          {cart.map((item, index) => (
            <div key={index} className="summary-item">
              <p>{item.name}</p>
              <p>{item.qty} x ${item.price}</p>
            </div>
          ))}

          <h3>Total: ${total.toFixed(2)}</h3>

          <button
            className="main-btn"
            onClick={handleOrder}
            disabled={loading}
          >
            {loading ? "Placing Order..." : "Place Order"}
          </button>
        </div>

      </div>
    </div>
  );
}
