import { useEffect, useState } from "react";
import { useAppData } from "../context/AppContext";
import axios from "axios";
import { restaurantService, utilsService } from "../main";
import { useNavigate } from "react-router-dom";
import type { ICart, IMenuItem, IRestaurant } from "../types";
import toast from "react-hot-toast";
import { BiCreditCard, BiLoader, BiMapPin, BiPlus } from "react-icons/bi";
import { loadStripe } from "@stripe/stripe-js";

interface Address {
  _id: string;
  formattedAddress: string;
  mobile: number;
}

const Checkout = () => {
  const { cart, subTotal, quauntity } = useAppData();
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddressId, setselectedAddressId] = useState<string | null>(null);
  const [loadingAddress, setLoadingAddress] = useState(true);
  const [loadingRazorpay, setLoadingRazorpay] = useState(false);
  const [loadingStripe, setLoadingStripe] = useState(false);
  const [creatingOrder, setCreatingOrder] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchAddresses = async () => {
      if (!cart || cart.length === 0) { setLoadingAddress(false); return; }
      try {
        const { data } = await axios.get(`${restaurantService}/api/address/all`, {
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        });
        setAddresses(data || []);
      } catch (error) { console.log(error); }
      finally { setLoadingAddress(false); }
    };
    fetchAddresses();
  }, [cart]);

  if (!cart || cart.length === 0) {
    return (
      <div style={{ minHeight: "60vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <p style={{ color: "#64748b" }}>Your cart is empty</p>
      </div>
    );
  }

  const restaurant = cart[0].restaurantId as IRestaurant;
  const deliveryFee = subTotal < 250 ? 49 : 0;
  const platformFee = 7;
  const grandTotal = subTotal + deliveryFee + platformFee;

  const createOrder = async (paymentMethod: "razorpay" | "stripe") => {
    if (!selectedAddressId) return null;
    setCreatingOrder(true);
    try {
      const { data } = await axios.post(`${restaurantService}/api/order/new`,
        { paymentMethod, addressId: selectedAddressId },
        { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } }
      );
      return data;
    } catch { toast.error("Failed to create order"); }
    finally { setCreatingOrder(false); }
  };

  const payWithRazorpay = async () => {
    try {
      setLoadingRazorpay(true);
      const order = await createOrder("razorpay");
      if (!order) return;
      const { orderId, amount } = order;
      const { data } = await axios.post(`${utilsService}/api/payment/create`, { orderId });
      const { razorpayOrderId, key } = data;
      const options = {
        key, amount: amount * 100, currency: "INR",
        name: "DuckPicker", description: "Food Order Payment",
        order_id: razorpayOrderId,
        handler: async (response: any) => {
          try {
            await axios.post(`${utilsService}/api/payment/verify`, {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              orderId,
            });
            toast.success("Payment successful 🎉");
            navigate("/paymentsuccess/" + response.razorpay_payment_id);
          } catch { toast.error("Payment verification failed"); }
        },
        theme: { color: "#0d9488" },
      };
      const razorpay = new (window as any).Razorpay(options);
      razorpay.open();
    } catch (error) {
      console.log(error);
      toast.error("Payment failed — please refresh page");
    } finally { setLoadingRazorpay(false); }
  };

  const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY);

  const payWithStripe = async () => {
    try {
      setLoadingStripe(true);
      const order = await createOrder("stripe");
      if (!order) return;
      const { orderId } = order;
      await stripePromise;
      const { data } = await axios.post(`${utilsService}/api/payment/stripe/create`, { orderId });
      if (data.url) { window.location.href = data.url; }
      else { toast.error("Failed to create payment session"); }
    } catch { toast.error("Payment failed"); }
    finally { setLoadingStripe(false); }
  };

  const sectionStyle: React.CSSProperties = {
    background: "white", borderRadius: "1rem",
    boxShadow: "0 2px 12px rgba(0,0,0,0.06)",
    border: "1px solid #f1f5f9", overflow: "hidden",
  };

  const sectionHeader = (title: string, step: number) => (
    <div style={{
      padding: "1rem 1.25rem", borderBottom: "1px solid #f1f5f9",
      display: "flex", alignItems: "center", gap: "0.75rem",
      background: "linear-gradient(135deg, #f0fdfa, #f8fafc)",
    }}>
      <span style={{
        width: 28, height: 28, borderRadius: "50%",
        background: "linear-gradient(135deg, #0d9488, #0f766e)",
        color: "white", fontWeight: 700, fontSize: "0.8rem",
        display: "flex", alignItems: "center", justifyContent: "center",
      }}>{step}</span>
      <h2 style={{ margin: 0, fontWeight: 700, fontSize: "0.95rem", color: "#0f172a" }}>{title}</h2>
    </div>
  );

  return (
    <div style={{ maxWidth: 720, margin: "0 auto", padding: "1.5rem 1rem 3rem" }}>
      <h1 style={{
        fontSize: "1.6rem", fontWeight: 800, color: "#0f172a",
        fontFamily: "'Plus Jakarta Sans', sans-serif",
        letterSpacing: "-0.03em", margin: "0 0 1.5rem",
      }}>
        Checkout
      </h1>

      <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
        {/* Restaurant */}
        <div style={sectionStyle}>
          {sectionHeader("Restaurant", 1)}
          <div style={{ padding: "1rem 1.25rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <span style={{ fontSize: "1.25rem" }}>🍽️</span>
            <div>
              <p style={{ margin: 0, fontWeight: 600, fontSize: "0.9rem", color: "#1e293b" }}>{restaurant.name}</p>
              <p style={{ margin: 0, fontSize: "0.775rem", color: "#94a3b8" }}>{restaurant.autoLocation.formattedAddress}</p>
            </div>
          </div>
        </div>

        {/* Delivery address */}
        <div style={sectionStyle}>
          {sectionHeader("Delivery Address", 2)}
          <div style={{ padding: "1rem 1.25rem" }}>
            {loadingAddress ? (
              <p style={{ color: "#94a3b8", fontSize: "0.875rem" }}>Loading addresses...</p>
            ) : addresses.length === 0 ? (
              <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                <p style={{ color: "#94a3b8", fontSize: "0.875rem", margin: 0 }}>No saved addresses.</p>
                <button
                  onClick={() => navigate("/address")}
                  style={{
                    display: "flex", alignItems: "center", gap: "0.5rem",
                    padding: "0.625rem 1rem", borderRadius: "0.625rem",
                    border: "1.5px dashed #0d9488", background: "#f0fdfa",
                    color: "#0d9488", fontWeight: 600, fontSize: "0.825rem",
                    cursor: "pointer", fontFamily: "inherit",
                  }}
                >
                  <BiPlus size={16} /> Add a delivery address
                </button>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                {addresses.map((add) => (
                  <label
                    key={add._id}
                    style={{
                      display: "flex", gap: "0.75rem", padding: "0.875rem",
                      borderRadius: "0.75rem", cursor: "pointer",
                      border: `2px solid ${selectedAddressId === add._id ? "#0d9488" : "#e2e8f0"}`,
                      background: selectedAddressId === add._id ? "#f0fdfa" : "white",
                      transition: "all 0.2s",
                      boxShadow: selectedAddressId === add._id ? "0 0 0 3px rgba(13,148,136,0.1)" : "none",
                    }}
                  >
                    <input
                      type="radio"
                      checked={selectedAddressId === add._id}
                      onChange={() => setselectedAddressId(add._id)}
                      style={{ accentColor: "#0d9488", marginTop: 2 }}
                    />
                    <div>
                      <div style={{ display: "flex", alignItems: "center", gap: "0.3rem", marginBottom: "0.15rem" }}>
                        <BiMapPin size={13} style={{ color: "#0d9488" }} />
                        <p style={{ margin: 0, fontSize: "0.85rem", fontWeight: 600, color: "#1e293b" }}>
                          {add.formattedAddress}
                        </p>
                      </div>
                      <p style={{ margin: 0, fontSize: "0.775rem", color: "#94a3b8" }}>📞 {add.mobile}</p>
                    </div>
                  </label>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Order summary */}
        <div style={sectionStyle}>
          {sectionHeader("Order Summary", 3)}
          <div style={{ padding: "1rem 1.25rem", display: "flex", flexDirection: "column", gap: "0.6rem" }}>
            {cart.map((cartItem: ICart) => {
              const item = cartItem.itemId as IMenuItem;
              return (
                <div key={cartItem._id} style={{ display: "flex", justifyContent: "space-between", fontSize: "0.85rem" }}>
                  <span style={{ color: "#475569" }}>{item.name} × {cartItem.quauntity}</span>
                  <span style={{ fontWeight: 600, color: "#1e293b" }}>₹{item.price * cartItem.quauntity}</span>
                </div>
              );
            })}
            <div style={{ borderTop: "1.5px dashed #e2e8f0", paddingTop: "0.75rem", display: "flex", flexDirection: "column", gap: "0.5rem" }}>
              {[
                { label: `Items (${quauntity})`, value: `₹${subTotal}` },
                { label: "Delivery Fee", value: deliveryFee === 0 ? "🎉 Free" : `₹${deliveryFee}` },
                { label: "Platform Fee", value: `₹${platformFee}` },
              ].map(({ label, value }) => (
                <div key={label} style={{ display: "flex", justifyContent: "space-between", fontSize: "0.85rem" }}>
                  <span style={{ color: "#64748b" }}>{label}</span>
                  <span style={{ fontWeight: 500 }}>{value}</span>
                </div>
              ))}
            </div>
            {subTotal < 250 && (
              <div style={{
                background: "#fffbeb", borderRadius: "0.5rem", padding: "0.5rem 0.75rem",
                fontSize: "0.775rem", color: "#92400e",
              }}>
                🦆 Add ₹{250 - subTotal} more for free delivery!
              </div>
            )}
            <div style={{
              display: "flex", justifyContent: "space-between",
              borderTop: "2px solid #f0fdfa", paddingTop: "0.75rem",
              fontWeight: 800, fontSize: "1.05rem", color: "#0f172a",
            }}>
              <span>Grand Total</span>
              <span style={{ color: "#0d9488" }}>₹{grandTotal}</span>
            </div>
          </div>
        </div>

        {/* Payment */}
        <div style={sectionStyle}>
          {sectionHeader("Payment", 4)}
          <div style={{ padding: "1rem 1.25rem", display: "flex", flexDirection: "column", gap: "0.75rem" }}>
            {!selectedAddressId && (
              <p style={{
                background: "#fffbeb", borderRadius: "0.625rem", padding: "0.625rem 0.875rem",
                fontSize: "0.8rem", color: "#92400e", margin: 0,
                border: "1px solid #fef3c7",
              }}>
                ⚠️ Please select a delivery address first
              </p>
            )}

            <button
              disabled={!selectedAddressId || loadingRazorpay || creatingOrder}
              onClick={payWithRazorpay}
              style={{
                display: "flex", alignItems: "center", justifyContent: "center", gap: "0.625rem",
                width: "100%", padding: "0.875rem", borderRadius: "0.875rem",
                border: "none", cursor: selectedAddressId ? "pointer" : "not-allowed",
                background: "linear-gradient(135deg, #2563eb, #1d4ed8)",
                color: "white", fontWeight: 700, fontSize: "0.9rem", fontFamily: "inherit",
                boxShadow: "0 4px 14px rgba(37,99,235,0.35)",
                opacity: !selectedAddressId || loadingRazorpay ? 0.6 : 1,
                transition: "all 0.2s",
              }}
            >
              {loadingRazorpay ? <BiLoader size={18} style={{ animation: "dp-spin 1s linear infinite" }} /> : <BiCreditCard size={18} />}
              Pay with Razorpay
            </button>

            <button
              disabled={!selectedAddressId || loadingStripe || creatingOrder}
              onClick={payWithStripe}
              style={{
                display: "flex", alignItems: "center", justifyContent: "center", gap: "0.625rem",
                width: "100%", padding: "0.875rem", borderRadius: "0.875rem",
                border: "none", cursor: selectedAddressId ? "pointer" : "not-allowed",
                background: "linear-gradient(135deg, #1e293b, #0f172a)",
                color: "white", fontWeight: 700, fontSize: "0.9rem", fontFamily: "inherit",
                boxShadow: "0 4px 14px rgba(15,23,42,0.3)",
                opacity: !selectedAddressId || loadingStripe ? 0.6 : 1,
                transition: "all 0.2s",
              }}
            >
              {loadingStripe ? <BiLoader size={18} style={{ animation: "dp-spin 1s linear infinite" }} /> : <BiCreditCard size={18} />}
              Pay with Stripe
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
