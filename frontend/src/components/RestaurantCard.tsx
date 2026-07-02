import { useNavigate } from "react-router-dom";

type props = {
  id: string;
  image: string;
  name: string;
  distance: string;
  isOpen: boolean;
};

const RestaurantCard = ({ id, image, name, distance, isOpen }: props) => {
  const navigate = useNavigate();

  return (
    <div
      onClick={() => navigate(`/restaurant/${id}`)}
      style={{
        cursor: "pointer",
        borderRadius: "1rem",
        background: "white",
        overflow: "hidden",
        boxShadow: "0 2px 12px rgba(0,0,0,0.07)",
        transition: "all 0.25s cubic-bezier(0.4,0,0.2,1)",
        opacity: isOpen ? 1 : 0.75,
        border: "1px solid #f1f5f9",
      }}
      onMouseEnter={(e) => {
        (e.currentTarget as HTMLElement).style.transform = "translateY(-4px)";
        (e.currentTarget as HTMLElement).style.boxShadow = "0 12px 32px rgba(13,148,136,0.15)";
        (e.currentTarget as HTMLElement).style.borderColor = "#ccfbf1";
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLElement).style.transform = "translateY(0)";
        (e.currentTarget as HTMLElement).style.boxShadow = "0 2px 12px rgba(0,0,0,0.07)";
        (e.currentTarget as HTMLElement).style.borderColor = "#f1f5f9";
      }}
    >
      {/* Image */}
      <div style={{ position: "relative", height: 148, overflow: "hidden" }}>
        <img
          src={image}
          alt={name}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            transition: "transform 0.4s ease",
            filter: isOpen ? "none" : "grayscale(60%) brightness(0.85)",
          }}
          onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.transform = "scale(1.07)"; }}
          onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.transform = "scale(1)"; }}
        />

        {/* Status badge */}
        <div style={{ position: "absolute", top: 8, right: 8 }}>
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              padding: "0.2rem 0.55rem",
              borderRadius: "9999px",
              fontSize: "0.65rem",
              fontWeight: 700,
              letterSpacing: "0.04em",
              backdropFilter: "blur(8px)",
              WebkitBackdropFilter: "blur(8px)",
              background: isOpen ? "rgba(16,185,129,0.92)" : "rgba(100,116,139,0.88)",
              color: "white",
            }}
          >
            {isOpen ? "● OPEN" : "● CLOSED"}
          </span>
        </div>

        {/* Gradient overlay at bottom */}
        <div style={{
          position: "absolute", bottom: 0, left: 0, right: 0, height: 48,
          background: "linear-gradient(to top, rgba(0,0,0,0.25), transparent)",
        }} />
      </div>

      {/* Info */}
      <div style={{ padding: "0.75rem" }}>
        <h3
          style={{
            margin: "0 0 0.3rem",
            fontSize: "0.9rem",
            fontWeight: 700,
            color: "#1e293b",
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
            letterSpacing: "-0.01em",
          }}
        >
          {name}
        </h3>
        <div style={{ display: "flex", alignItems: "center", gap: "0.3rem" }}>
          <span style={{ fontSize: "0.78rem", color: "#94a3b8" }}>📍</span>
          <span style={{ fontSize: "0.78rem", color: "#94a3b8" }}>{distance} km away</span>
        </div>
      </div>
    </div>
  );
};

export default RestaurantCard;
