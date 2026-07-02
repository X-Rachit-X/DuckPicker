import { useState } from "react";
import type { IRestaurant } from "../types";
import axios from "axios";
import { restaurantService } from "../main";
import toast from "react-hot-toast";
import { BiEdit, BiMapPin, BiSave, BiLogOut } from "react-icons/bi";
import { useAppData } from "../context/AppContext";

interface props {
  restaurant: IRestaurant;
  isSeller: boolean;
  onUpdate: (restaurant: IRestaurant) => void;
}

const RestaurantProfile = ({ restaurant, isSeller, onUpdate }: props) => {
  const [editMode, setEditMode] = useState(false);
  const [name, setName] = useState(restaurant.name);
  const [description, setDescription] = useState(restaurant.description);
  const [isOpen, setIsOpen] = useState(restaurant.isOpen);
  const [loading, setLoading] = useState(false);

  const toggleOpenStatus = async () => {
    try {
      const { data } = await axios.put(`${restaurantService}/api/restaurant/status`,
        { status: !isOpen },
        { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } }
      );
      toast.success(data.message);
      setIsOpen(data.restaurant.isOpen);
    } catch (error: any) {
      toast.error(error.response.data.message);
    }
  };

  const saveChanges = async () => {
    try {
      setLoading(true);
      const { data } = await axios.put(`${restaurantService}/api/restaurant/edit`,
        { name, description },
        { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } }
      );
      toast.success(data.message);
      onUpdate(data.restaurant);
      setEditMode(false);
    } catch {
      toast.error("Failed to update");
    } finally { setLoading(false); }
  };

  const { setIsAuth, setUser } = useAppData();

  const logoutHandler = async () => {
    await axios.put(`${restaurantService}/api/restaurant/status`, { status: false }, {
      headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
    });
    localStorage.setItem("token", "");
    setIsAuth(false);
    setUser(null);
    toast.success("Logged out successfully");
  };

  return (
    <div style={{
      maxWidth: 580, margin: "0 auto",
      borderRadius: "1.25rem", overflow: "hidden",
      boxShadow: "0 4px 24px rgba(13,148,136,0.10)",
      background: "white", border: "1px solid #f1f5f9",
    }}>
      {/* Cover image */}
      {restaurant.image && (
        <div style={{ position: "relative", height: 180, overflow: "hidden" }}>
          <img src={restaurant.image} alt={restaurant.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          <div style={{
            position: "absolute", inset: 0,
            background: "linear-gradient(to top, rgba(0,0,0,0.45) 0%, transparent 60%)",
          }} />
          {/* Open status pill on image */}
          <div style={{ position: "absolute", bottom: 12, left: 14 }}>
            <span style={{
              display: "inline-flex", alignItems: "center", gap: "0.3rem",
              padding: "0.25rem 0.7rem", borderRadius: "9999px",
              background: isOpen ? "rgba(16,185,129,0.92)" : "rgba(100,116,139,0.88)",
              color: "white", fontSize: "0.75rem", fontWeight: 700,
              backdropFilter: "blur(8px)",
            }}>
              <span style={{ width: 6, height: 6, borderRadius: "50%", background: "currentColor", opacity: 0.8 }} />
              {isOpen ? "OPEN NOW" : "CLOSED"}
            </span>
          </div>
        </div>
      )}

      <div style={{ padding: "1.25rem" }}>
        {/* Name + edit */}
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: "0.5rem" }}>
          <div style={{ flex: 1 }}>
            {editMode ? (
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                style={{
                  width: "100%", padding: "0.5rem 0.75rem", borderRadius: "0.625rem",
                  border: "1.5px solid #0d9488", fontSize: "1rem", fontWeight: 700,
                  outline: "none", fontFamily: "inherit",
                  boxShadow: "0 0 0 3px rgba(13,148,136,0.1)",
                }}
              />
            ) : (
              <h2 style={{ margin: "0 0 0.25rem", fontSize: "1.15rem", fontWeight: 800, color: "#0f172a" }}>
                {restaurant.name}
              </h2>
            )}
            <div style={{ display: "flex", alignItems: "center", gap: "0.3rem" }}>
              <BiMapPin size={13} style={{ color: "#0d9488", flexShrink: 0 }} />
              <p style={{ margin: 0, fontSize: "0.775rem", color: "#94a3b8" }}>
                {restaurant.autoLocation.formattedAddress || "Location unavailable"}
              </p>
            </div>
          </div>

          {isSeller && (
            <button
              onClick={() => setEditMode(!editMode)}
              style={{
                width: 36, height: 36, borderRadius: "0.625rem", border: "1.5px solid #e2e8f0",
                background: editMode ? "#f0fdfa" : "white",
                cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
                color: editMode ? "#0d9488" : "#94a3b8", transition: "all 0.2s", flexShrink: 0,
              }}
            >
              <BiEdit size={16} />
            </button>
          )}
        </div>

        {/* Description */}
        {editMode ? (
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={2}
            style={{
              width: "100%", padding: "0.5rem 0.75rem", borderRadius: "0.625rem",
              border: "1.5px solid #0d9488", fontSize: "0.85rem", resize: "vertical",
              outline: "none", fontFamily: "inherit", marginBottom: "0.75rem",
              boxShadow: "0 0 0 3px rgba(13,148,136,0.1)",
            }}
          />
        ) : (
          <p style={{ margin: "0.5rem 0 0.75rem", fontSize: "0.85rem", color: "#64748b", lineHeight: 1.5 }}>
            {restaurant.description || "No description added"}
          </p>
        )}

        {/* Actions */}
        {isSeller && (
          <div style={{
            display: "flex", gap: "0.5rem", flexWrap: "wrap",
            paddingTop: "0.75rem", borderTop: "1px dashed #e2e8f0",
          }}>
            {editMode && (
              <button
                onClick={saveChanges}
                disabled={loading}
                style={{
                  display: "flex", alignItems: "center", gap: "0.4rem",
                  padding: "0.5rem 1rem", borderRadius: "0.625rem",
                  background: "linear-gradient(135deg, #0d9488, #0f766e)",
                  color: "white", border: "none", cursor: "pointer",
                  fontWeight: 600, fontSize: "0.8rem", fontFamily: "inherit",
                  boxShadow: "0 2px 10px rgba(13,148,136,0.3)",
                }}
              >
                <BiSave size={15} /> {loading ? "Saving..." : "Save"}
              </button>
            )}

            <button
              onClick={toggleOpenStatus}
              style={{
                display: "flex", alignItems: "center", gap: "0.4rem",
                padding: "0.5rem 1rem", borderRadius: "0.625rem",
                background: isOpen ? "#fef2f2" : "#f0fdf4",
                color: isOpen ? "#dc2626" : "#15803d",
                border: `1.5px solid ${isOpen ? "#fecaca" : "#bbf7d0"}`,
                cursor: "pointer", fontWeight: 600, fontSize: "0.8rem", fontFamily: "inherit",
                transition: "all 0.2s",
              }}
            >
              {isOpen ? "Close Restaurant" : "Open Restaurant"}
            </button>

            <button
              onClick={logoutHandler}
              style={{
                display: "flex", alignItems: "center", gap: "0.4rem",
                padding: "0.5rem 1rem", borderRadius: "0.625rem",
                background: "white", color: "#64748b",
                border: "1.5px solid #e2e8f0",
                cursor: "pointer", fontWeight: 600, fontSize: "0.8rem", fontFamily: "inherit",
                transition: "all 0.2s", marginLeft: "auto",
              }}
            >
              <BiLogOut size={14} /> Logout
            </button>
          </div>
        )}

        {/* Created date */}
        {!isSeller && (
          <p style={{ margin: "0.75rem 0 0", fontSize: "0.72rem", color: "#cbd5e1" }}>
            Listed since {new Date(restaurant.createdAt).toLocaleDateString()}
          </p>
        )}
      </div>
    </div>
  );
};

export default RestaurantProfile;
