import { useNavigate } from "react-router-dom";
import { useAppData } from "../context/AppContext";
import { useState } from "react";
import type { ICart, IMenuItem, IRestaurant } from "../types";
import axios from "axios";
import { restaurantService } from "../main";
import toast from "react-hot-toast";
import { VscLoading } from "react-icons/vsc";
import { BiMinus, BiPlus } from "react-icons/bi";
import { TbTrash } from "react-icons/tb";

const Cart = () => {
  const { cart, subTotal, quauntity, fetchCart } = useAppData();
  const navigate = useNavigate();
  const [loadingItemId, setLoadingItemId] = useState<string | null>(null);
  const [clearingCart, setClearingCart] = useState(false);

  if (!cart || cart.length === 0) {
    return (
      <div style={{ minHeight: "60vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "1rem" }}>
        <div style={{ fontSize: "4rem" }}>🛒</div>
        <p style={{ color: "#64748b", fontSize: "1rem", margin: 0 }}>Your cart is empty</p>
        <button
          onClick={() => navigate("/")}
          style={{
            padding: "0.625rem 1.5rem", borderRadius: "0.75rem",
            background: "linear-gradient(135deg, #0d9488, #0f766e)",
            color: "white", border: "none", cursor: "pointer",
            fontWeight: 600, fontSize: "0.875rem", fontFamily: "inherit",
            boxShadow: "0 4px 14px rgba(13,148,136,0.35)",
          }}
        >
          Explore Restaurants
        </button>
      </div>
    );
  }

  const restaurant = cart[0].restaurantId as IRestaurant;
  const deliveryFee = subTotal < 250 ? 49 : 0;
  const platfromFee = 7;
  const grandTotal = subTotal + deliveryFee + platfromFee;

  const increaseQty = async (itemId: string) => {
    try {
      setLoadingItemId(itemId);
      await axios.put(`${restaurantService}/api/cart/inc`, { itemId }, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      await fetchCart();
    } catch { toast.error("Something went wrong"); }
    finally { setLoadingItemId(null); }
  };

  const decreaseQty = async (itemId: string) => {
    try {
      setLoadingItemId(itemId);
      await axios.put(`${restaurantService}/api/cart/dec`, { itemId }, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      await fetchCart();
    } catch { toast.error("Something went wrong"); }
    finally { setLoadingItemId(null); }
  };

  const clearCart = async () => {
    if (!window.confirm("Clear all items from cart?")) return;
    try {
      setClearingCart(true);
      await axios.delete(`${restaurantService}/api/cart/clear`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      await fetchCart();
    } catch { toast.error("Something went wrong"); }
    finally { setClearingCart(false); }
  };

  return (
    <div style={{ maxWidth: 860, margin: "0 auto", padding: "1.5rem 1rem 3rem" }}>
      {/* Header */}
      <div style={{ marginBottom: "1.5rem" }}>
        <h1 style={{
          fontSize: "1.6rem", fontWeight: 800, color: "#0f172a",
          fontFamily: "'Plus Jakarta Sans', sans-serif",
          letterSpacing: "-0.03em", margin: "0 0 0.25rem",
        }}>
          Your Cart 🛒
        </h1>
        <p style={{ color: "#64748b", margin: 0, fontSize: "0.875rem" }}>
          {quauntity} item{quauntity !== 1 ? "s" : ""} from{" "}
          <strong style={{ color: "#0d9488" }}>{restaurant.name}</strong>
        </p>
      </div>

      <div style={{ display: "grid", gap: "1rem", gridTemplateColumns: "1fr" }}>
        {/* Items */}
        <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
          {cart.map((cartItem: ICart) => {
            const item = cartItem.itemId as IMenuItem;
            const isLoading = loadingItemId === item._id;

            return (
              <div
                key={item._id}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "1rem",
                  background: "white",
                  borderRadius: "1rem",
                  padding: "0.875rem",
                  boxShadow: "0 2px 12px rgba(0,0,0,0.06)",
                  border: "1px solid #f1f5f9",
                }}
              >
                <img
                  src={item.image}
                  alt={item.name}
                  style={{ width: 72, height: 72, borderRadius: "0.625rem", objectFit: "cover", flexShrink: 0 }}
                />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <h3 style={{ margin: "0 0 0.15rem", fontSize: "0.9rem", fontWeight: 700, color: "#1e293b" }}>
                    {item.name}
                  </h3>
                  <p style={{ margin: 0, color: "#64748b", fontSize: "0.8rem" }}>₹{item.price} each</p>
                </div>

                {/* Qty controls */}
                <div style={{
                  display: "flex", alignItems: "center", gap: "0.5rem",
                  background: "#f8fafc", borderRadius: "0.625rem", padding: "0.25rem",
                  border: "1px solid #e2e8f0",
                }}>
                  <button
                    onClick={() => decreaseQty(item._id)}
                    disabled={isLoading}
                    style={{
                      width: 28, height: 28, display: "flex", alignItems: "center", justifyContent: "center",
                      borderRadius: "0.375rem", border: "none", cursor: "pointer",
                      background: isLoading ? "#f1f5f9" : "white", color: "#475569",
                      boxShadow: "0 1px 4px rgba(0,0,0,0.08)", transition: "all 0.15s",
                    }}
                  >
                    {isLoading ? <VscLoading size={12} className="animate-spin" /> : <BiMinus size={13} />}
                  </button>
                  <span style={{ fontWeight: 700, fontSize: "0.875rem", minWidth: 20, textAlign: "center", color: "#0f172a" }}>
                    {cartItem.quauntity}
                  </span>
                  <button
                    onClick={() => increaseQty(item._id)}
                    disabled={isLoading}
                    style={{
                      width: 28, height: 28, display: "flex", alignItems: "center", justifyContent: "center",
                      borderRadius: "0.375rem", border: "none", cursor: "pointer",
                      background: isLoading ? "#f1f5f9" : "#0d9488", color: "white",
                      boxShadow: "0 1px 4px rgba(13,148,136,0.3)", transition: "all 0.15s",
                    }}
                  >
                    {isLoading ? <VscLoading size={12} className="animate-spin" /> : <BiPlus size={13} />}
                  </button>
                </div>

                <p style={{ minWidth: 60, textAlign: "right", fontWeight: 700, color: "#0f172a", fontSize: "0.9rem" }}>
                  ₹{item.price * cartItem.quauntity}
                </p>
              </div>
            );
          })}
        </div>

        {/* Bill summary */}
        <div style={{
          background: "white", borderRadius: "1rem",
          boxShadow: "0 2px 12px rgba(0,0,0,0.06)", border: "1px solid #f1f5f9", overflow: "hidden",
        }}>
          <div style={{
            background: "linear-gradient(135deg, #f0fdfa, #ccfbf1)",
            padding: "1rem 1.25rem", borderBottom: "1px solid #ccfbf1",
          }}>
            <h2 style={{ margin: 0, fontWeight: 700, fontSize: "1rem", color: "#0f766e" }}>
              Bill Summary
            </h2>
          </div>
          <div style={{ padding: "1.25rem", display: "flex", flexDirection: "column", gap: "0.75rem" }}>
            {[
              { label: "Subtotal", value: `₹${subTotal}` },
              { label: "Delivery Fee", value: deliveryFee === 0 ? "🎉 Free" : `₹${deliveryFee}` },
              { label: "Platform Fee", value: `₹${platfromFee}` },
            ].map(({ label, value }) => (
              <div key={label} style={{ display: "flex", justifyContent: "space-between", fontSize: "0.875rem" }}>
                <span style={{ color: "#64748b" }}>{label}</span>
                <span style={{ fontWeight: 500, color: "#1e293b" }}>{value}</span>
              </div>
            ))}

            {subTotal < 250 && (
              <div style={{
                background: "#fffbeb", borderRadius: "0.5rem", padding: "0.5rem 0.75rem",
                fontSize: "0.775rem", color: "#92400e", border: "1px solid #fef3c7",
              }}>
                🦆 Add ₹{250 - subTotal} more for free delivery!
              </div>
            )}

            <div style={{
              display: "flex", justifyContent: "space-between",
              borderTop: "2px dashed #e2e8f0", paddingTop: "0.75rem",
              fontWeight: 800, fontSize: "1rem", color: "#0f172a",
            }}>
              <span>Grand Total</span>
              <span style={{ color: "#0d9488" }}>₹{grandTotal}</span>
            </div>

            <button
              onClick={() => navigate("/checkout")}
              disabled={!restaurant.isOpen}
              style={{
                width: "100%", padding: "0.875rem", borderRadius: "0.875rem",
                border: "none", cursor: restaurant.isOpen ? "pointer" : "not-allowed",
                background: restaurant.isOpen
                  ? "linear-gradient(135deg, #0d9488, #0f766e)"
                  : "#e2e8f0",
                color: restaurant.isOpen ? "white" : "#94a3b8",
                fontWeight: 700, fontSize: "0.9rem", fontFamily: "inherit",
                boxShadow: restaurant.isOpen ? "0 4px 16px rgba(13,148,136,0.35)" : "none",
                transition: "all 0.2s",
              }}
            >
              {restaurant.isOpen ? "Proceed to Checkout →" : "Restaurant is Closed"}
            </button>

            <button
              onClick={clearCart}
              disabled={clearingCart}
              style={{
                width: "100%", padding: "0.75rem", borderRadius: "0.875rem",
                border: "1.5px solid #fecaca", cursor: "pointer",
                background: "white", color: "#dc2626",
                fontWeight: 600, fontSize: "0.85rem", fontFamily: "inherit",
                display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem",
                transition: "all 0.2s",
              }}
              onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = "#fef2f2"; }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = "white"; }}
            >
              <TbTrash size={15} /> Clear Cart
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;
