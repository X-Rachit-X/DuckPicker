import axios from "axios";
import { useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { utilsService } from "../main";
import toast from "react-hot-toast";
import { BiCheckCircle } from "react-icons/bi";
import { BsArrowRight } from "react-icons/bs";

const OrderSuccess = () => {
  const [params] = useSearchParams();
  const sessionId = params.get("session_id");
  const navigate = useNavigate();

  useEffect(() => {
    const verifyPayment = async () => {
      if (!sessionId) return;
      try {
        await axios.post(`${utilsService}/api/payment/stripe/verify`, { sessionId });
        toast.success("Payment successful 🎉");
      } catch (error) {
        toast.error("Stripe verification failed");
        console.log(error);
      }
    };
    verifyPayment();
  }, [sessionId]);

  return (
    <div style={{
      minHeight: "80vh", display: "flex", alignItems: "center", justifyContent: "center",
      padding: "1rem",
      background: "linear-gradient(135deg, #f0fdfa 0%, #ccfbf1 50%, #fffbeb 100%)",
    }}>
      <div
        className="dp-bounce-in"
        style={{
          width: "100%", maxWidth: 400,
          background: "rgba(255,255,255,0.92)",
          backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)",
          borderRadius: "1.5rem", padding: "2.5rem 2rem",
          boxShadow: "0 20px 60px rgba(16,185,129,0.15)",
          textAlign: "center",
          display: "flex", flexDirection: "column", gap: "1.25rem", alignItems: "center",
        }}
      >
        <div style={{
          width: 72, height: 72, borderRadius: "50%",
          background: "linear-gradient(135deg, #10b981, #059669)",
          display: "flex", alignItems: "center", justifyContent: "center",
          boxShadow: "0 8px 32px rgba(16,185,129,0.35)",
        }}>
          <BiCheckCircle size={40} color="white" />
        </div>

        <div>
          <h1 style={{
            fontSize: "1.5rem", fontWeight: 800, color: "#0f172a",
            fontFamily: "'Plus Jakarta Sans', sans-serif",
            letterSpacing: "-0.03em", margin: "0 0 0.5rem",
          }}>
            Payment Successful! 🎉
          </h1>
          <p style={{ color: "#64748b", margin: 0, fontSize: "0.875rem" }}>
            Your DuckPicker order is confirmed and being prepared.
          </p>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "0.625rem", width: "100%" }}>
          <button
            onClick={() => navigate("/orders")}
            style={{
              display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem",
              width: "100%", padding: "0.875rem", borderRadius: "0.875rem",
              border: "none", cursor: "pointer", fontFamily: "inherit",
              background: "linear-gradient(135deg, #0d9488, #0f766e)",
              color: "white", fontWeight: 700, fontSize: "0.9rem",
              boxShadow: "0 4px 16px rgba(13,148,136,0.35)",
            }}
          >
            Track Order <BsArrowRight size={16} />
          </button>
          <button
            onClick={() => navigate("/")}
            style={{
              display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem",
              width: "100%", padding: "0.875rem", borderRadius: "0.875rem",
              border: "1.5px solid #e2e8f0", cursor: "pointer", fontFamily: "inherit",
              background: "white", color: "#475569", fontWeight: 600, fontSize: "0.9rem",
            }}
          >
            Continue Browsing
          </button>
        </div>
      </div>
    </div>
  );
};

export default OrderSuccess;
