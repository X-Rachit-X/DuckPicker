import { useNavigate } from "react-router-dom";
import { useAppData } from "../context/AppContext";
import { useEffect, useState } from "react";
import type { IRestaurant } from "../types";
import axios from "axios";
import { restaurantService } from "../main";
import RestaurantCard from "../components/RestaurantCard";
import { useSearchParams } from "react-router-dom";
import { BiMapPin } from "react-icons/bi";

const Home = () => {
  const { location, city } = useAppData();
  const [searchParams] = useSearchParams();
  const search = searchParams.get("search") || "";

  const [restaurants, setRestaurants] = useState<IRestaurant[]>([]);
  const [loading, setLoading] = useState(true);

  const getDistanceKm = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
    const R = 6371;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return +(R * c).toFixed(2);
  };

  const fetchRestaurants = async () => {
    if (!location?.latitude || !location?.longitude) return;
    try {
      setLoading(true);
      const { data } = await axios.get(`${restaurantService}/api/restaurant/all`, {
        params: { latitude: location.latitude, longitude: location.longitude, search },
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      setRestaurants(data.restaurants ?? []);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchRestaurants(); }, [location, search]);

  if (loading || !location) {
    return (
      <div style={{ minHeight: "60vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "1rem" }}>
        <div
          style={{
            width: 56, height: 56, borderRadius: "50%",
            background: "linear-gradient(135deg, #0d9488, #14b8a6)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: "1.75rem",
            animation: "dp-float 2s ease-in-out infinite",
          }}
        >
          🦆
        </div>
        <p style={{ color: "#64748b", fontSize: "0.95rem", margin: 0 }}>
          Finding restaurants near you...
        </p>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 1280, margin: "0 auto", padding: "1.5rem 1rem 3rem" }}>
      {/* Hero strip */}
      {!search && (
        <div
          className="dp-fade-in"
          style={{
            borderRadius: "1.25rem",
            background: "linear-gradient(135deg, #0d9488 0%, #0f766e 50%, #134e4a 100%)",
            padding: "1.75rem 2rem",
            marginBottom: "2rem",
            position: "relative",
            overflow: "hidden",
          }}
        >
          {/* BG decoration */}
          <div style={{
            position: "absolute", top: -30, right: -30,
            width: 200, height: 200, borderRadius: "50%",
            background: "rgba(255,255,255,0.06)", pointerEvents: "none",
          }} />
          <div style={{
            position: "absolute", bottom: -50, right: 100,
            width: 150, height: 150, borderRadius: "50%",
            background: "rgba(245,158,11,0.15)", pointerEvents: "none",
          }} />

          <div style={{ position: "relative" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.4rem", marginBottom: "0.5rem" }}>
              <BiMapPin style={{ color: "#5eead4", width: 16, height: 16 }} />
              <span style={{ color: "#99f6e4", fontSize: "0.8rem", fontWeight: 500 }}>{city}</span>
            </div>
            <h1 style={{
              color: "white",
              fontSize: "clamp(1.3rem, 3vw, 1.75rem)",
              fontWeight: 800,
              fontFamily: "'Plus Jakarta Sans', sans-serif",
              margin: "0 0 0.4rem",
              letterSpacing: "-0.03em",
            }}>
              What are you craving? 🍽️
            </h1>
            <p style={{ color: "#99f6e4", margin: 0, fontSize: "0.875rem" }}>
              {restaurants.length} restaurant{restaurants.length !== 1 ? "s" : ""} near you
            </p>
          </div>
        </div>
      )}

      {/* Search results header */}
      {search && (
        <div style={{ marginBottom: "1.5rem" }}>
          <p style={{ color: "#475569", fontSize: "0.9rem", margin: 0 }}>
            Showing results for{" "}
            <strong style={{ color: "#0d9488" }}>"{search}"</strong>
            {" "}— {restaurants.length} found
          </p>
        </div>
      )}

      {/* Restaurant grid */}
      {restaurants.length > 0 ? (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
            gap: "1.25rem",
          }}
        >
          {restaurants.map((res, i) => {
            const [resLng, resLat] = res.autoLocation.coordinates;
            const distance = getDistanceKm(location.latitude, location.longitude, resLat, resLng);
            return (
              <div
                key={res._id}
                className="dp-fade-in"
                style={{ animationDelay: `${i * 40}ms` }}
              >
                <RestaurantCard
                  id={res._id}
                  name={res.name}
                  image={res.image ?? ""}
                  distance={`${distance}`}
                  isOpen={res.isOpen}
                />
              </div>
            );
          })}
        </div>
      ) : (
        <div
          style={{
            textAlign: "center",
            padding: "4rem 2rem",
            color: "#94a3b8",
          }}
        >
          <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>🦆</div>
          <p style={{ fontSize: "1rem", margin: 0 }}>
            No restaurants found{search ? ` for "${search}"` : " near you"}
          </p>
        </div>
      )}
    </div>
  );
};

export default Home;
