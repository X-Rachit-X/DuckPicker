import { useState } from "react";
import type { IMenuItem } from "../types";
import { FiEyeOff } from "react-icons/fi";
import { BsCartPlus, BsEye } from "react-icons/bs";
import { BiTrash } from "react-icons/bi";
import { VscLoading } from "react-icons/vsc";
import axios from "axios";
import { restaurantService } from "../main";
import toast from "react-hot-toast";
import { useAppData } from "../context/AppContext";

interface MenuItemsProps {
  items: IMenuItem[];
  onItemDeleted: () => void;
  isSeller: boolean;
}

const MenuItems = ({ items, onItemDeleted, isSeller }: MenuItemsProps) => {
  const [loadingItemId, setLoadingItemId] = useState<string | null>(null);

  const handleDelete = async (itemId: string) => {
    if (!window.confirm("Delete this menu item?")) return;
    try {
      await axios.delete(`${restaurantService}/api/item/${itemId}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      toast.success("Item deleted");
      onItemDeleted();
    } catch { toast.error("Failed to delete item"); }
  };

  const toggleAvailability = async (itemId: string) => {
    try {
      const { data } = await axios.put(`${restaurantService}/api/item/status/${itemId}`, {}, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      toast.success(data.message);
      onItemDeleted();
    } catch { toast.error("Failed to update status"); }
  };

  const { fetchCart } = useAppData();

  const addToCart = async (restaurantId: string, itemId: string) => {
    try {
      setLoadingItemId(itemId);
      const { data } = await axios.post(`${restaurantService}/api/cart/add`,
        { restaurantId, itemId },
        { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } }
      );
      toast.success(data.message);
      fetchCart();
    } catch (error: any) {
      toast.error(error.response.data.message);
    } finally { setLoadingItemId(null); }
  };

  if (items.length === 0) {
    return (
      <div style={{ textAlign: "center", padding: "2rem", color: "#94a3b8" }}>
        <div style={{ fontSize: "2.5rem", marginBottom: "0.5rem" }}>🍽️</div>
        <p style={{ margin: 0, fontSize: "0.9rem" }}>No menu items yet</p>
      </div>
    );
  }

  return (
    <div style={{
      display: "grid",
      gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
      gap: "1rem",
    }}>
      {items.map((item) => {
        const isLoading = loadingItemId === item._id;

        return (
          <div
            key={item._id}
            style={{
              borderRadius: "0.875rem",
              background: "white",
              border: `1px solid ${item.isAvailable ? "#f1f5f9" : "#fecaca"}`,
              overflow: "hidden",
              opacity: item.isAvailable ? 1 : 0.7,
              boxShadow: "0 2px 10px rgba(0,0,0,0.05)",
              transition: "all 0.2s",
            }}
          >
            {/* Image */}
            <div style={{ position: "relative", height: 120, overflow: "hidden" }}>
              <img
                src={item.image}
                alt={item.name}
                style={{
                  width: "100%", height: "100%", objectFit: "cover",
                  filter: item.isAvailable ? "none" : "grayscale(70%) brightness(0.8)",
                  transition: "transform 0.3s ease",
                }}
              />
              {!item.isAvailable && (
                <div style={{
                  position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center",
                  background: "rgba(0,0,0,0.4)",
                }}>
                  <span style={{
                    background: "rgba(0,0,0,0.75)", color: "white",
                    padding: "0.2rem 0.5rem", borderRadius: "9999px",
                    fontSize: "0.7rem", fontWeight: 700,
                  }}>Unavailable</span>
                </div>
              )}
            </div>

            {/* Info */}
            <div style={{ padding: "0.75rem" }}>
              <h3 style={{
                margin: "0 0 0.2rem", fontSize: "0.875rem", fontWeight: 700, color: "#1e293b",
                overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
              }}>
                {item.name}
              </h3>
              {item.description && (
                <p style={{
                  margin: "0 0 0.5rem", fontSize: "0.75rem", color: "#94a3b8",
                  overflow: "hidden", display: "-webkit-box",
                  WebkitLineClamp: 2, WebkitBoxOrient: "vertical",
                }}>
                  {item.description}
                </p>
              )}
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <span style={{ fontWeight: 700, fontSize: "0.95rem", color: "#0d9488" }}>
                  ₹{item.price}
                </span>

                {isSeller ? (
                  <div style={{ display: "flex", gap: "0.35rem" }}>
                    <button
                      onClick={() => toggleAvailability(item._id)}
                      style={{
                        width: 32, height: 32, borderRadius: "0.5rem", border: "none",
                        cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
                        background: "#f8fafc", color: "#475569", transition: "all 0.15s",
                      }}
                      title={item.isAvailable ? "Mark unavailable" : "Mark available"}
                    >
                      {item.isAvailable ? <BsEye size={15} /> : <FiEyeOff size={15} />}
                    </button>
                    <button
                      onClick={() => handleDelete(item._id)}
                      style={{
                        width: 32, height: 32, borderRadius: "0.5rem", border: "none",
                        cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
                        background: "#fef2f2", color: "#dc2626", transition: "all 0.15s",
                      }}
                      title="Delete item"
                    >
                      <BiTrash size={15} />
                    </button>
                  </div>
                ) : (
                  <button
                    disabled={!item.isAvailable || isLoading}
                    onClick={() => addToCart(item.restaurantId, item._id)}
                    style={{
                      width: 32, height: 32, borderRadius: "0.5rem", border: "none",
                      cursor: item.isAvailable && !isLoading ? "pointer" : "not-allowed",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      background: item.isAvailable && !isLoading ? "#0d9488" : "#f1f5f9",
                      color: item.isAvailable && !isLoading ? "white" : "#94a3b8",
                      boxShadow: item.isAvailable ? "0 2px 8px rgba(13,148,136,0.3)" : "none",
                      transition: "all 0.15s",
                    }}
                    title="Add to cart"
                  >
                    {isLoading ? <VscLoading size={15} style={{ animation: "dp-spin 1s linear infinite" }} /> : <BsCartPlus size={15} />}
                  </button>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default MenuItems;
