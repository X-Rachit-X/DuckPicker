import { useEffect, useState } from "react";
import type { IMenuItem, IRestaurant } from "../types";
import axios from "axios";
import { restaurantService } from "../main";
import AddRestaurant from "../components/AddRestaurant";
import RestaurantProfile from "../components/RestaurantProfile";
import MenuItems from "../components/MenuItems";
import AddMenuItem from "../components/AddMenuItem";
import RestaurantOrders from "../components/RestaurantOrders";

type SellerTab = "menu" | "add-item" | "sales";

const Restaurant = () => {
  const [restaurant, setRestaurant] = useState<IRestaurant | null>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<SellerTab>("menu");

  const fetchMyRestaurant = async () => {
    try {
      const { data } = await axios.get(
        `${restaurantService}/api/restaurant/my`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      setRestaurant(data.restaurant || null);

      if (data.token) {
        localStorage.setItem("token", data.token);
        window.location.reload();
      }
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyRestaurant();
  }, []);

  const [menuItems, setMenuItems] = useState<IMenuItem[]>([]);

  const fetchMenuItems = async (restaurantId: string) => {
    try {
      const { data } = await axios.get(
        `${restaurantService}/api/item/all/${restaurantId}`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      setMenuItems(data);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    if (restaurant?._id) {
      fetchMenuItems(restaurant._id);
    }
  }, [restaurant]);

  if (loading)
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-gray-500">Loading your restaurant...</p>
      </div>
    );

  if (!restaurant) {
    return <AddRestaurant fetchMyRestaurant={fetchMyRestaurant} />;
  }
  return (
    <div style={{ minHeight: "100vh", background: "#f8fafc", padding: "1.5rem 1rem 3rem" }}>
      <div style={{ maxWidth: 860, margin: "0 auto", display: "flex", flexDirection: "column", gap: "1.25rem" }}>
        <RestaurantProfile
          restaurant={restaurant}
          onUpdate={setRestaurant}
          isSeller={true}
        />

        {/* Orders section */}
        <div style={{ background: "white", borderRadius: "1rem", boxShadow: "0 2px 12px rgba(0,0,0,0.06)", padding: "1.25rem" }}>
          <h2 style={{ margin: "0 0 1rem", fontWeight: 700, fontSize: "1rem", color: "#0f172a" }}>
            📦 Orders
          </h2>
          <RestaurantOrders restaurantId={restaurant._id} />
        </div>

        {/* Menu management tabs */}
        <div style={{ background: "white", borderRadius: "1rem", boxShadow: "0 2px 12px rgba(0,0,0,0.06)", overflow: "hidden" }}>
          {/* Tabs */}
          <div style={{ display: "flex", borderBottom: "1px solid #f1f5f9", padding: "0.25rem 0.25rem 0" }}>
            {[
              { key: "menu", label: "🍽️ Menu Items" },
              { key: "add-item", label: "➕ Add Item" },
              { key: "sales", label: "📊 Sales" },
            ].map((t) => (
              <button
                key={t.key}
                onClick={() => setTab(t.key as SellerTab)}
                style={{
                  flex: 1, padding: "0.625rem 0.5rem", fontSize: "0.825rem", fontWeight: 600,
                  border: "none", cursor: "pointer", fontFamily: "inherit",
                  background: "transparent", transition: "all 0.2s",
                  borderBottom: tab === t.key ? "2px solid #0d9488" : "2px solid transparent",
                  color: tab === t.key ? "#0d9488" : "#64748b",
                  marginBottom: -1,
                }}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div style={{ padding: "1.25rem" }}>
            {tab === "menu" && (
              <MenuItems
                items={menuItems}
                onItemDeleted={() => fetchMenuItems(restaurant._id)}
                isSeller={true}
              />
            )}
            {tab === "add-item" && (
              <AddMenuItem onItemAdded={() => fetchMenuItems(restaurant._id)} />
            )}
            {tab === "sales" && (
              <div style={{ textAlign: "center", padding: "2rem", color: "#94a3b8" }}>
                <div style={{ fontSize: "2.5rem", marginBottom: "0.5rem" }}>📊</div>
                <p style={{ margin: 0 }}>Sales analytics coming soon</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Restaurant;
