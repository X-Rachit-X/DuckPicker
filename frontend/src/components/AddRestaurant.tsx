import { useState } from "react";
import { useAppData } from "../context/AppContext";
import toast from "react-hot-toast";
import axios from "axios";
import { restaurantService } from "../main";
import { BiMapPin, BiUpload } from "react-icons/bi";

interface props {
  fetchMyRestaurant: () => Promise<void>;
}

const AddRestaurant = ({ fetchMyRestaurant }: props) => {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [phone, setPhone] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const { loadingLocation, location } = useAppData();

  const handleSubmit = async () => {
    if (!name || !image || !location) {
      toast.error("All fields are required");
      return;
    }
    const formData = new FormData();
    formData.append("name", name);
    formData.append("description", description);
    formData.append("latitude", String(location.latitude));
    formData.append("longitude", String(location.longitude));
    formData.append("formattedAddress", location.formattedAddress);
    formData.append("file", image);
    formData.append("phone", phone);

    try {
      setSubmitting(true);
      await axios.post(`${restaurantService}/api/restaurant/new`, formData, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      toast.success("Restaurant added successfully 🎉");
      fetchMyRestaurant();
    } catch (error: any) {
      toast.error(error.response.data.message);
    } finally { setSubmitting(false); }
  };

  const inputStyle: React.CSSProperties = {
    width: "100%", padding: "0.75rem 1rem", borderRadius: "0.75rem",
    border: "1.5px solid #e2e8f0", outline: "none", fontSize: "0.875rem",
    fontFamily: "inherit", transition: "border-color 0.2s, box-shadow 0.2s",
    background: "white",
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
    <div style={{
      minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center",
      padding: "1rem",
      background: "linear-gradient(135deg, #f0fdfa 0%, #ccfbf1 40%, #f8fafc 100%)",
    }}>
      <div
        className="dp-slide-up"
        style={{
          width: "100%", maxWidth: 480,
          background: "rgba(255,255,255,0.92)",
          backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)",
          borderRadius: "1.5rem", padding: "2rem 1.75rem",
          boxShadow: "0 20px 60px rgba(0,0,0,0.10)",
        }}
      >
        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: "1.75rem" }}>
          <div className="dp-float" style={{ fontSize: "2.5rem", marginBottom: "0.5rem" }}>🍽️</div>
          <h1 style={{
            margin: "0 0 0.3rem", fontSize: "1.3rem", fontWeight: 800, color: "#0f172a",
            fontFamily: "'Plus Jakarta Sans', sans-serif", letterSpacing: "-0.03em",
          }}>
            List Your Restaurant
          </h1>
          <p style={{ margin: 0, fontSize: "0.85rem", color: "#64748b" }}>
            Join DuckPicker and start receiving orders
          </p>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "0.875rem" }}>
          <input
            type="text"
            placeholder="Restaurant Name *"
            value={name}
            onChange={(e) => setName(e.target.value)}
            style={inputStyle}
            onFocus={focusStyle}
            onBlur={blurStyle}
          />
          <input
            type="number"
            placeholder="Contact Number *"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            style={inputStyle}
            onFocus={focusStyle}
            onBlur={blurStyle}
          />
          <textarea
            placeholder="Description (optional)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            style={{
              ...inputStyle,
              resize: "vertical",
            } as React.CSSProperties}
            onFocus={focusStyle as any}
            onBlur={blurStyle as any}
          />

          {/* Image upload */}
          <label style={{
            display: "flex", alignItems: "center", gap: "0.75rem",
            padding: "0.875rem 1rem", borderRadius: "0.75rem",
            border: "1.5px dashed #0d9488", cursor: "pointer",
            background: image ? "#f0fdfa" : "white",
            color: "#0d9488", transition: "all 0.2s",
          }}>
            <BiUpload size={18} />
            <span style={{ fontSize: "0.875rem", fontWeight: 500 }}>
              {image ? `✓ ${image.name}` : "Upload Restaurant Photo *"}
            </span>
            <input type="file" accept="image/*" hidden onChange={(e) => setImage(e.target.files?.[0] || null)} />
          </label>

          {/* Location */}
          <div style={{
            display: "flex", alignItems: "center", gap: "0.625rem",
            padding: "0.75rem 1rem", borderRadius: "0.75rem",
            background: "#f8fafc", border: "1px solid #e2e8f0",
          }}>
            <BiMapPin size={16} style={{ color: "#0d9488", flexShrink: 0 }} />
            <span style={{ fontSize: "0.825rem", color: "#64748b" }}>
              {loadingLocation
                ? "Fetching your location..."
                : location?.formattedAddress || "Location not available"}
            </span>
          </div>

          <button
            onClick={handleSubmit}
            disabled={submitting}
            style={{
              width: "100%", padding: "0.875rem", borderRadius: "0.875rem",
              border: "none", cursor: submitting ? "not-allowed" : "pointer",
              background: submitting ? "#e2e8f0" : "linear-gradient(135deg, #0d9488, #0f766e)",
              color: submitting ? "#94a3b8" : "white",
              fontWeight: 700, fontSize: "0.9rem", fontFamily: "inherit",
              boxShadow: submitting ? "none" : "0 4px 16px rgba(13,148,136,0.35)",
              transition: "all 0.2s",
            }}
          >
            {submitting ? "Submitting..." : "List Restaurant →"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AddRestaurant;
