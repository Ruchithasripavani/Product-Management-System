import { useState, useEffect } from "react";
import axios from "axios";
import "./App.css";

function App() {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState({ name: "", category: "", price: "" });

  const API_URL = "http://localhost:5000/api/products"; // <-- Correct URL

  // Fetch products from backend
  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const res = await axios.get(API_URL);
      setProducts(res.data);
    } catch (err) {
      console.error("Error fetching products:", err);
    }
  };

  const addProduct = async () => {
    if (!form.name || !form.category || !form.price) {
      alert("Please fill all fields");
      return;
    }
    try {
      await axios.post(API_URL, form);
      setForm({ name: "", category: "", price: "" });
      fetchProducts();
    } catch (err) {
      console.error("Error adding product:", err);
    }
  };

  const deleteProduct = async (id) => {
    try {
      await axios.delete(`${API_URL}/${id}`);
      fetchProducts();
    } catch (err) {
      console.error("Error deleting product:", err);
    }
  };

  return (
    <div className="container">
      <h1>Interface Product Management System</h1>

      <div className="form">
        <input
          type="text"
          placeholder="Product Name"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
        />
        <input
          type="text"
          placeholder="Category"
          value={form.category}
          onChange={(e) => setForm({ ...form, category: e.target.value })}
        />
        <input
          type="number"
          placeholder="Price"
          value={form.price}
          onChange={(e) => setForm({ ...form, price: e.target.value })}
        />
        <button onClick={addProduct}>Add Product</button>
      </div>

      <h2>Products List</h2>
      <ul>
        {products.map((p) => (
          <li key={p._id}>
            {p.name} - {p.category} - ₹{p.price}
            <button className="delete-btn" onClick={() => deleteProduct(p._id)}>
              Delete
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default App;
