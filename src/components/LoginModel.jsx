
import { useState, useContext } from "react";
import { ShopContext } from "../context/ShopContext";

export default function LoginModel() {
  const { showLogin, setShowLogin } = useContext(ShopContext);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  if (!showLogin) return null;

  const handleLogin = async () => {
    if (!email || !password) {
      alert("Fill all fields");
      return;
    }

    try {
      const response = await fetch(
        "http://localhost:5000/api/auth/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({ email, password })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Login failed");
        return;
      }

      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));

      alert("Login successful!");
      setShowLogin(false);

    } catch (error) {
      alert("Could not connect to the server.");
      console.error(error);
    }
  };

  return (
    <div style={overlayStyle}>
      <div style={boxStyle}>
        <h2>Login to continue</h2>

        <input
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <button className="main-btn" onClick={handleLogin}>
          Login
        </button>

        <button onClick={() => setShowLogin(false)}>
          Cancel
        </button>
      </div>
    </div>
  );
}

const overlayStyle = {
  position: "fixed",
  top: 0,
  left: 0,
  width: "100%",
  height: "100%",
  background: "rgba(0,0,0,0.5)",
  display: "flex",
  justifyContent: "center",
  alignItems: "center"
};

const boxStyle = {
  background: "white",
  padding: "30px",
  borderRadius: "12px",
  textAlign: "center",
  width: "300px"
};
