import axios from "axios";
import { useState } from "react";
import { restaurantService } from "../main";
import toast from "react-hot-toast";
import { BiUpload } from "react-icons/bi";

const AddMenuItem = ({ onItemAdded }: { onItemAdded: () => void }) => {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);

  const resetForm = () => { setName(""); setDescription(""); setPrice(""); setImage(null); };

  const handleSubmit = async () => {
    if (!name || !price || !image) {
      toast.error("Name, price and image are required");
      return;
    }
    const formData = new FormData();
    formData.append("name", name);
    formData.append("description", description);
    formData.append("price", price);
    formData.append("file", image);

    try {
      setLoading(true);
      await axios.post(`${restaurantService}/api/item/new`, formData, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      toast.success("Menu item added! 🍽️");
      resetForm();
      onItemAdded();
    } catch {
      toast.error("Failed to add item");
    } finally { setLoading(false); }
  };

  const inputStyle: React.CSSProperties = {
    width: "100%", padding: "0.75rem 1rem", borderRadius: "0.75rem",
    border: "1.5px solid #e2e8f0", outline: "none", fontSize: "0.875rem",
    fontFamily: "inherit", transition: "border-color 0.2s, box-shadow 0.2s",
  };

  const focusStyle = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    e.target.style.borderColor = "#0d9488";
    e.target.style.boxShadow = "0 0 0 3px rgba(13,148,136,0.1)";
  };
  const blurStyle = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    e.target.style.borderColor = "#e2e8f0";
    e.target.style.boxShadow = "none";
  };

  return (
    <div style={{ maxWidth: 440, margin: "0 auto", display: "flex", flexDirection: "column", gap: "0.875rem" }}>
      <h2 style={{ margin: "0 0 0.25rem", fontWeight: 700, fontSize: "1rem", color: "#0f172a" }}>
        Add Menu Item
      </h2>

      <input
        type="text"
        placeholder="Item name *"
        value={name}
        onChange={(e) => setName(e.target.value)}
        style={inputStyle}
        onFocus={focusStyle}
        onBlur={blurStyle}
      />
      <textarea
        placeholder="Description (optional)"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        rows={2}
        style={{ ...inputStyle, resize: "vertical" } as React.CSSProperties}
        onFocus={focusStyle as any}
        onBlur={blurStyle as any}
      />
      <input
        type="number"
        placeholder="Price ₹ *"
        value={price}
        onChange={(e) => setPrice(e.target.value)}
        style={inputStyle}
        onFocus={focusStyle}
        onBlur={blurStyle}
      />

      <label style={{
        display: "flex", alignItems: "center", gap: "0.75rem",
        padding: "0.875rem 1rem", borderRadius: "0.75rem",
        border: "1.5px dashed #0d9488", cursor: "pointer",
        background: image ? "#f0fdfa" : "white", color: "#0d9488",
      }}>
        <BiUpload size={16} />
        <span style={{ fontSize: "0.875rem", fontWeight: 500 }}>
          {image ? `✓ ${image.name}` : "Upload item photo *"}
        </span>
        <input type="file" accept="image/*" hidden onChange={(e) => setImage(e.target.files?.[0] || null)} />
      </label>

      <button
        disabled={loading}
        onClick={handleSubmit}
        style={{
          width: "100%", padding: "0.875rem", borderRadius: "0.875rem",
          border: "none", cursor: loading ? "not-allowed" : "pointer",
          background: loading ? "#e2e8f0" : "linear-gradient(135deg, #0d9488, #0f766e)",
          color: loading ? "#94a3b8" : "white",
          fontWeight: 700, fontSize: "0.9rem", fontFamily: "inherit",
          boxShadow: loading ? "none" : "0 4px 14px rgba(13,148,136,0.3)",
          transition: "all 0.2s",
        }}
      >
        {loading ? "Adding..." : "+ Add to Menu"}
      </button>
    </div>
  );
};

export default AddMenuItem;
