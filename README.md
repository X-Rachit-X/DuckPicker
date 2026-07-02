<div align="center">

# 🦆 DuckPicker

### *Quack, order, delivered.*

A full-stack, production-grade **food delivery platform** built with a microservices architecture. Customers discover restaurants, order food, and track deliveries in real time. Restaurant owners manage their menu and orders. Riders accept deliveries and navigate via live maps.

![DuckPicker](https://img.shields.io/badge/DuckPicker-Food%20Delivery-0d9488?style=for-the-badge&logo=data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMDAgMTAwIj48dGV4dCB5PSIuOWVtIiBmb250LXNpemU9IjkwIj7wn6a2PC90ZXh0Pjwvc3ZnPg==)
![React](https://img.shields.io/badge/React_19-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white)
![RabbitMQ](https://img.shields.io/badge/RabbitMQ-FF6600?style=for-the-badge&logo=rabbitmq&logoColor=white)
![Socket.IO](https://img.shields.io/badge/Socket.IO-010101?style=for-the-badge&logo=socketdotio&logoColor=white)

</div>

---

## 📋 Table of Contents

- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [System Architecture](#-system-architecture)
- [Microservices Breakdown](#-microservices-breakdown)
- [Data Flow](#-data-flow)
- [Real-time Architecture](#-real-time-architecture)
- [Payment Flow](#-payment-flow)
- [Database Design](#-database-design)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
- [Environment Variables](#-environment-variables)
- [API Reference](#-api-reference)
- [Architectural Decisions](#-architectural-decisions)

---

## ✨ Features

### For Customers
- 🔐 Google OAuth — one-click login, no passwords
- 📍 Geo-location based restaurant discovery
- 🛒 Multi-item cart with real-time quantity controls
- 💳 Pay via **Razorpay** (UPI, net banking, cards) or **Stripe**
- 📦 Real-time order tracking with live status updates
- 🗺️ Live rider GPS tracking on an interactive map
- 📬 Saved delivery addresses management

### For Restaurant Owners
- 🍽️ Register and manage restaurant profile
- 📋 Menu management (add, remove, toggle item availability)
- 🔔 Real-time order notifications (with sound alerts)
- ✅ Order workflow: Accept → Prepare → Ready for Rider

### For Delivery Riders
- 🏍️ Rider profile registration with document upload
- 🟢 Online/offline toggle with live GPS broadcast
- 📲 Real-time incoming order notifications with 10-second accept timer
- 🗺️ Navigation map showing pickup and drop locations
- 📞 One-tap call to customer

### For Admins
- 🛡️ Verify pending restaurant applications
- ✅ Verify pending rider applications
- 📊 Overview stats

---

## 🛠 Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | React 19, TypeScript, Vite, Tailwind CSS v4 |
| **UI** | Custom CSS design system, Inter + Plus Jakarta Sans fonts |
| **Maps** | Leaflet.js + OpenStreetMap + Leaflet Routing Machine |
| **Real-time** | Socket.IO (client + server) |
| **Auth** | Google OAuth 2.0 + JWT |
| **Payments** | Razorpay + Stripe |
| **Backend** | Node.js + Express + TypeScript (×6 services) |
| **Database** | MongoDB (database-per-service pattern) |
| **Message Broker** | RabbitMQ |
| **Media Storage** | Cloudinary |
| **Containerisation** | Docker (Dockerfile per service) |

---

## 🏗 System Architecture

```
┌────────────────────────────────────────────────────────────────────┐
│                         BROWSER (React/Vite)                        │
│                                                                      │
│   Navbar · Home · Cart · Checkout · Orders · Account · Maps         │
│   RestaurantDashboard · RiderDashboard · AdminPanel                 │
└────────────────────┬───────────────────────┬────────────────────────┘
                     │ HTTP REST (Axios)      │ WebSocket (Socket.IO)
                     ▼                       ▼
      ┌──────────────────────┐   ┌─────────────────────────┐
      │   REST Microservices  │   │   Realtime Service :5004 │
      │                      │   │   (Socket.IO Server)     │
      │  auth      :5000     │   └──────────────┬──────────┘
      │  restaurant:5001     │                  │ Room-based events
      │  utils     :5002     │                  │ order:update
      │  rider     :5005     │                  │ rider:location
      │  admin     :5006     │                  │ order:available
      └──────────┬───────────┘
                 │
      ┌──────────▼───────────┐
      │    INFRASTRUCTURE     │
      │                      │
      │  MongoDB  (per svc)  │
      │  RabbitMQ            │
      │  Cloudinary CDN      │
      └──────────────────────┘
```

---

## 📦 Microservices Breakdown

### 1. Auth Service — Port `5000`

Handles all user identity, authentication, and role assignment.

**Endpoints**

| Method | Route | Description |
|---|---|---|
| `POST` | `/api/auth/login` | Google OAuth login — exchanges code for JWT |
| `GET` | `/api/auth/me` | Verify JWT, return user profile |
| `PUT` | `/api/auth/add/role` | Set user role (customer / seller / rider) |

**Models**: `User { _id, name, email, googleId, image, role, createdAt }`

---

### 2. Restaurant Service — Port `5001`

The core domain service — manages restaurants, menus, cart, addresses, and orders.

**Route Groups**

| Group | Key Endpoints |
|---|---|
| `/api/restaurant` | `GET /all` (geo-query), `GET /:id`, `POST /new`, `PUT /edit`, `PUT /status` |
| `/api/item` | `GET /restaurant/:id`, `POST /new`, `DELETE /:id`, `PUT /status/:id` |
| `/api/cart` | `GET /`, `POST /add`, `PUT /inc`, `PUT /dec`, `DELETE /clear` |
| `/api/address` | `GET /all`, `POST /new`, `DELETE /:id` |
| `/api/order` | `POST /new`, `GET /myorder`, `GET /:id`, `PUT /:id`, `GET /restaurant/:id` |

**Integrations**
- Consumes RabbitMQ `payment_event` → marks order as `paid`
- Emits to RabbitMQ `rider_queue` → notifies riders of ready orders
- Calls realtime service to emit `order:new` to restaurant socket room

---

### 3. Utils / Payment Service — Port `5002`

Payment processing gateway integration (Razorpay + Stripe).

**Endpoints**

| Method | Route | Description |
|---|---|---|
| `POST` | `/api/payment/create` | Create Razorpay order, return `razorpayOrderId` |
| `POST` | `/api/payment/verify` | Verify Razorpay HMAC signature |
| `POST` | `/api/payment/stripe/create` | Create Stripe checkout session, return redirect URL |
| `POST` | `/api/payment/stripe/verify` | Verify Stripe session |

On successful payment verification → publishes `payment_event` to RabbitMQ.

---

### 4. Realtime Service — Port `5004`

Dedicated Socket.IO server for all real-time communication.

**Socket Events**

| Event | Direction | Description |
|---|---|---|
| `order:new` | Server → Restaurant | New paid order arrived |
| `order:update` | Server → Customer | Order status changed |
| `order:rider_assigned` | Server → Customer | Rider accepted the order |
| `order:available` | Server → Rider | New order available for pickup nearby |
| `rider:location` | Rider → Server → Customer | GPS coordinates broadcast |
| `join` / `leave` | Client → Server | Join/leave a room |

**Internal API** (for other services):
- `POST /api/v1/internal/emit` — emit an event to a room (protected by `INTERNAL_SERVICE_KEY`)

---

### 5. Rider Service — Port `5005`

Rider profile management, availability toggle, and order acceptance.

**Endpoints**

| Method | Route | Description |
|---|---|---|
| `POST` | `/api/rider/new` | Register rider profile with photo upload |
| `GET` | `/api/rider/myprofile` | Get own profile |
| `PATCH` | `/api/rider/toggle` | Toggle online/offline + store GPS location |
| `GET` | `/api/rider/order/current` | Get current active delivery |
| `POST` | `/api/rider/accept/:id` | Accept an incoming order |
| `PUT` | `/api/rider/order/update/:id` | Update delivery status (picked_up / delivered) |

**Consumes** RabbitMQ `rider_queue` → receives `order:available` events and broadcasts to nearby riders.

---

### 6. Admin Service — Port `5006`

Platform moderation for verifying restaurants and riders.

**Endpoints**

| Method | Route | Description |
|---|---|---|
| `GET` | `/api/v1/admin/restaurant/pending` | List unverified restaurants |
| `PATCH` | `/api/v1/verify/restaurant/:id` | Approve a restaurant |
| `GET` | `/api/v1/admin/rider/pending` | List unverified riders |
| `PATCH` | `/api/v1/verify/rider/:id` | Approve a rider |

---

## 🔄 Data Flow

### Complete Customer Order Journey

```
1.  Login        → Google OAuth → JWT token stored in localStorage
2.  Location     → Browser geolocation → latitude/longitude
3.  Browse       → GET /api/restaurant/all?lat=&lng= (MongoDB 2dsphere geo-query)
4.  Menu         → GET /api/item/restaurant/:id
5.  Add to Cart  → POST /api/cart/add (atomically linked to restaurant)
6.  Checkout     → Select saved address → Choose payment method
7.  Pay          → utils service → Razorpay/Stripe → HMAC verification
8.  Event        → RabbitMQ: payment_event → restaurant service
9.  Order Paid   → restaurant service marks order paid, emits order:new via realtime
10. Restaurant   → Accepts order → marks preparing → marks ready_for_rider
11. Rider Queue  → RabbitMQ: rider_queue → rider service → Socket: order:available
12. Rider        → Accepts within 10s → rider_assigned → map tracking begins
13. Live GPS     → rider broadcasts every 10s → realtime → customer map
14. Delivered    → Rider marks delivered → order complete
```

### Order Status State Machine

```
placed ──► accepted ──► preparing ──► ready_for_rider ──► rider_assigned ──► picked_up ──► delivered
                                                                                         └──► cancelled
```

---

## ⚡ Real-time Architecture

```
Customer Browser               Rider App               Restaurant Dashboard
       │                            │                          │
       │ socket.emit("join",        │ socket.on(               │ socket.on(
       │   "user:{orderId}")        │   "order:available")     │   "order:new")
       │                            │                          │
       └──────────────┬─────────────┴──────────────────────────┘
                      ▼
              Realtime Service
             (Socket.IO Server)
                      │
         ┌────────────┼─────────────────────┐
         │            │                     │
    Room: user:{id}  Room: rider:{id}   Room: restaurant:{id}
         │
    Events received:
    - order:update
    - order:rider_assigned
    - rider:location
```

---

## 💳 Payment Flow

### Razorpay (Recommended for India — UPI, Cards, Net Banking)
```
1. Frontend  →  POST /api/payment/create  →  utils service
2. utils     →  Razorpay API  →  creates order  →  returns { razorpayOrderId, key }
3. Frontend  →  Opens Razorpay SDK modal (checkout.js)
4. User pays  →  Razorpay calls handler(response)
5. Frontend  →  POST /api/payment/verify  →  utils service
6. utils     →  Verifies HMAC signature (SHA-256)
7. utils     →  Publishes "payment_event" to RabbitMQ
8. restaurant service  →  Consumes event  →  marks order paid
```

### Stripe (International Cards)
```
1. Frontend  →  POST /api/payment/stripe/create  →  utils service
2. utils     →  Stripe API  →  creates checkout session  →  returns { url }
3. Frontend  →  Redirects to Stripe hosted page
4. User pays  →  Stripe redirects to success_url
5. Frontend  →  POST /api/payment/stripe/verify  →  utils service
6. utils     →  Verifies session  →  Publishes "payment_event" to RabbitMQ
7. restaurant service  →  Consumes event  →  marks order paid
```

---

## 🗄 Database Design

Each microservice owns its own dedicated MongoDB database (**database-per-service** pattern). Services never read each other's databases directly — all cross-service data access goes through APIs.

### Users Collection (auth-db)
```json
{
  "_id": "ObjectId",
  "name": "string",
  "email": "string",
  "googleId": "string",
  "image": "string (url)",
  "role": "customer | seller | rider | admin | null",
  "createdAt": "Date"
}
```

### Restaurants Collection (restaurant-db)
```json
{
  "_id": "ObjectId",
  "name": "string",
  "description": "string",
  "image": "string (cloudinary url)",
  "ownerId": "string (userId)",
  "phone": "string",
  "isVerified": "boolean",
  "isOpen": "boolean",
  "autoLocation": {
    "type": "Point",
    "coordinates": ["longitude", "latitude"],
    "formattedAddress": "string"
  },
  "createdAt": "Date"
}
```
> Index: `autoLocation` with `2dsphere` for geo-queries

### Menu Items Collection (restaurant-db)
```json
{
  "_id": "ObjectId",
  "restaurantId": "ObjectId",
  "name": "string",
  "description": "string",
  "image": "string (cloudinary url)",
  "price": "number",
  "isAvailable": "boolean"
}
```

### Cart Collection (restaurant-db)
```json
{
  "_id": "ObjectId",
  "userId": "string",
  "restaurantId": "ObjectId",
  "itemId": "ObjectId",
  "quauntity": "number",
  "createdAt": "Date"
}
```

### Orders Collection (restaurant-db)
```json
{
  "_id": "ObjectId",
  "userId": "string",
  "restaurantId": "ObjectId",
  "restaurantName": "string",
  "riderId": "string | null",
  "riderName": "string | null",
  "riderPhone": "string | null",
  "items": [{ "itemId": "string", "name": "string", "price": "number", "quauntity": "number" }],
  "subtotal": "number",
  "deliveryFee": "number",
  "platfromFee": "number",
  "totalAmount": "number",
  "addressId": "ObjectId",
  "deliveryAddress": {
    "fromattedAddress": "string",
    "mobile": "number",
    "latitude": "number",
    "longitude": "number"
  },
  "status": "placed | accepted | preparing | ready_for_rider | rider_assigned | picked_up | delivered | cancelled",
  "paymentMethod": "razorpay | stripe",
  "paymentStatus": "pending | paid",
  "distance": "number",
  "riderAmount": "number",
  "expiresAt": "Date",
  "createdAt": "Date"
}
```

### Riders Collection (rider-db)
```json
{
  "_id": "ObjectId",
  "userId": "string",
  "phoneNumber": "string",
  "aadharNumber": "string",
  "drivingLicenseNumber": "string",
  "picture": "string (cloudinary url)",
  "isVerified": "boolean",
  "isAvailble": "boolean",
  "location": { "latitude": "number", "longitude": "number" }
}
```

---

## 📁 Project Structure

```
DuckPicker/
├── README.md
├── .gitignore
│
├── frontend/                         # React 19 + Vite + TypeScript
│   ├── index.html
│   ├── package.json
│   ├── vite.config.ts
│   ├── .env.example
│   └── src/
│       ├── main.tsx                  # App entry, service URL exports, providers
│       ├── App.tsx                   # Role-based routing root
│       ├── index.css                 # DuckPicker design system tokens
│       ├── types.ts                  # Shared TypeScript interfaces
│       ├── context/
│       │   ├── AppContext.tsx        # User, cart, location state
│       │   └── SocketContext.tsx     # Socket.IO connection lifecycle
│       ├── pages/
│       │   ├── Login.tsx
│       │   ├── SelectRole.tsx
│       │   ├── Home.tsx
│       │   ├── Cart.tsx
│       │   ├── Checkout.tsx
│       │   ├── OrderPage.tsx
│       │   ├── Orders.tsx
│       │   ├── Account.tsx
│       │   ├── Address.tsx
│       │   ├── PaymentSuccess.tsx
│       │   ├── OrderSuccess.tsx
│       │   ├── Restaurant.tsx        # Seller dashboard
│       │   ├── RiderDashboard.tsx
│       │   └── Admin.tsx
│       ├── components/
│       │   ├── navbar.tsx
│       │   ├── RestaurantCard.tsx
│       │   ├── RestaurantProfile.tsx
│       │   ├── RestaurantOrders.tsx
│       │   ├── MenuItems.tsx
│       │   ├── AddMenuItem.tsx
│       │   ├── AddRestaurant.tsx
│       │   ├── OrderCard.tsx
│       │   ├── RiderOrderRequest.tsx
│       │   ├── RiderCurrentOrder.tsx
│       │   ├── RiderOrderMap.tsx
│       │   ├── UserOrderMap.tsx
│       │   ├── AdminRestaurantCard.tsx
│       │   └── RiderAdmin.tsx
│       └── utils/
│           └── orderflow.ts          # Order status → allowed transitions map
│
└── services/
    ├── auth/                         # Port 5000
    │   ├── Dockerfile
    │   ├── .env.example
    │   ├── package.json
    │   └── src/
    ├── restaurant/                   # Port 5001
    │   ├── Dockerfile
    │   ├── .env.example
    │   ├── package.json
    │   └── src/
    ├── utils/                        # Port 5002 — Payment gateway
    │   ├── Dockerfile
    │   ├── .env.example
    │   ├── package.json
    │   └── src/
    ├── realtime/                     # Port 5004 — Socket.IO
    │   ├── Dockerfile
    │   ├── .env.example
    │   ├── package.json
    │   └── src/
    ├── rider/                        # Port 5005
    │   ├── Dockerfile
    │   ├── .env.example
    │   ├── package.json
    │   └── src/
    └── admin/                        # Port 5006
        ├── Dockerfile
        ├── .env.example
        ├── package.json
        └── src/
```

---

## 🚀 Getting Started

### Prerequisites

- Node.js ≥ 18
- MongoDB (local or Atlas)
- RabbitMQ (`docker run -d --name rabbitmq -p 5672:5672 -p 15672:15672 rabbitmq:3-management`)
- Google OAuth credentials ([console.cloud.google.com](https://console.cloud.google.com))
- Razorpay account ([razorpay.com](https://razorpay.com))
- Stripe account ([stripe.com](https://stripe.com))
- Cloudinary account ([cloudinary.com](https://cloudinary.com))

---

### 1. Clone the Repository

```bash
git clone https://github.com/X-Rachit-X/DuckPicker.git
cd DuckPicker
```

---

### 2. Start RabbitMQ

```bash
docker run -d \
  --name rabbitmq \
  -p 5672:5672 \
  -p 15672:15672 \
  -e RABBITMQ_DEFAULT_USER=admin \
  -e RABBITMQ_DEFAULT_PASS=admin123 \
  rabbitmq:3-management
```

RabbitMQ Management UI: http://localhost:15672 (admin / admin123)

---

### 3. Setup & Run Backend Services

Each service is independent. Run all 6 concurrently:

```bash
# Auth Service
cd services/auth
cp .env.example .env    # Fill in your values
npm install
npm run dev

# Restaurant Service (new terminal)
cd services/restaurant
cp .env.example .env
npm install
npm run dev

# Utils / Payment Service (new terminal)
cd services/utils
cp .env.example .env
npm install
npm run dev

# Realtime Service (new terminal)
cd services/realtime
cp .env.example .env
npm install
npm run dev

# Rider Service (new terminal)
cd services/rider
cp .env.example .env
npm install
npm run dev

# Admin Service (new terminal)
cd services/admin
cp .env.example .env
npm install
npm run dev
```

> **Tip**: Use a process manager like [PM2](https://pm2.keymetrics.io/) or [concurrently](https://www.npmjs.com/package/concurrently) to run all services in one terminal.

---

### 4. Setup & Run the Frontend

```bash
cd frontend
cp .env.example .env    # Fill in your Stripe publishable key etc.
npm install
npm run dev
```

Frontend runs at: **http://localhost:5173**

---

### 5. Service URLs (Default)

| Service | URL |
|---|---|
| Auth | http://localhost:5000 |
| Restaurant | http://localhost:5001 |
| Utils (Payment) | http://localhost:5002 |
| Realtime (Socket.IO) | http://localhost:5004 |
| Rider | http://localhost:5005 |
| Admin | http://localhost:5006 |
| Frontend | http://localhost:5173 |
| RabbitMQ Dashboard | http://localhost:15672 |

---

## 🔐 Environment Variables

### `frontend/.env`

| Variable | Description |
|---|---|
| `VITE_STRIPE_PUBLISHABLE_KEY` | Stripe publishable key (starts with `pk_test_`) |
| `VITE_INTERNAL_SERVICE_KEY` | Shared secret for internal service communication |
| `VITE_GOOGLE_CLIENT_ID` | Google OAuth client ID |

---

### `services/auth/.env`

| Variable | Description |
|---|---|
| `PORT` | Service port (default: 5000) |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SEC` | Secret for signing JWTs (keep long and random) |
| `GOOGLE_CLIENT_ID` | Google OAuth client ID |
| `GOOGLE_CLIENT_SECRET` | Google OAuth client secret |

---

### `services/restaurant/.env`

| Variable | Description |
|---|---|
| `PORT` | Service port (default: 5001) |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SEC` | Same JWT secret as auth service |
| `UTILS_SERVICE` | URL of utils service |
| `REALTIME_SERVICE` | URL of realtime service |
| `INTERNAL_SERVICE_KEY` | Shared secret for internal calls |
| `RABBITMQ_URL` | RabbitMQ connection URL |
| `PAYMENT_QUEUE` | Queue name for payment events |
| `RIDER_QUEUE` | Queue name for rider dispatch |
| `ORDER_READY_QUEUE` | Queue name for order-ready events |

---

### `services/utils/.env`

| Variable | Description |
|---|---|
| `PORT` | Service port (default: 5002) |
| `CLOUD_NAME` | Cloudinary cloud name |
| `CLOUD_API_KEY` | Cloudinary API key |
| `CLOUD_SECRET_KEY` | Cloudinary API secret |
| `STRIPE_SECRET_KEY` | Stripe secret key (starts with `sk_test_`) |
| `FRONTEND_URL` | Frontend URL for Stripe redirect |
| `RESTAURANT_SERVICE` | URL of restaurant service |
| `INTERNAL_SERVICE_KEY` | Shared secret for internal calls |
| `RABBITMQ_URL` | RabbitMQ connection URL |
| `PAYMENT_QUEUE` | Queue name for payment events |
| `RAZORPAY_KEY_ID` | Razorpay key ID |
| `RAZORPAY_KEY_SECRET` | Razorpay key secret |

---

### `services/realtime/.env`

| Variable | Description |
|---|---|
| `PORT` | Service port (default: 5004) |
| `JWT_SEC` | Same JWT secret for socket auth |
| `INTERNAL_SERVICE_KEY` | Shared secret for internal emit API |

---

### `services/rider/.env`

| Variable | Description |
|---|---|
| `PORT` | Service port (default: 5005) |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SEC` | Same JWT secret |
| `UTILS_SERVICE` | URL of utils service |
| `REALTIME_SERVICE` | URL of realtime service |
| `RESTAURANT_SERVICE` | URL of restaurant service |
| `INTERNAL_SERVICE_KEY` | Shared secret for internal calls |
| `RABBITMQ_URL` | RabbitMQ connection URL |
| `RIDER_QUEUE` | Queue name for rider dispatch |
| `ORDER_READY_QUEUE` | Queue name for order-ready events |

---

### `services/admin/.env`

| Variable | Description |
|---|---|
| `PORT` | Service port (default: 5006) |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SEC` | Same JWT secret |
| `DB_NAME` | MongoDB database name |

---

## 📡 API Reference

### Authentication
All protected endpoints require:
```
Authorization: Bearer <jwt_token>
```

### Common Response Format
```json
{ "message": "Success", "data": { ... } }
```

### Error Format
```json
{ "message": "Error description" }
```

---

## 🏛 Architectural Decisions

### Why Microservices?
Each domain (auth, restaurant, payments, real-time, rider, admin) has independent scaling needs and development velocity. A failure in the payment service doesn't bring down order tracking.

### Why RabbitMQ for Payment Events?
Reliability. If the restaurant service is briefly down when payment completes, the message is queued and processed when it recovers. Synchronous HTTP calls would silently fail.

### Why Google OAuth Only?
Eliminates password storage, hashing, and breach risks. Google handles 2FA. One-click login reduces drop-off.

### Why JWT Across All Services?
Stateless auth — no shared session store needed. Each service independently verifies the token without calling the auth service on every request.

### Why Database-per-Service?
Loose coupling. The restaurant service's Order schema can evolve without affecting rider or auth services. Services communicate via APIs, never via shared database reads.

### Why Leaflet + OpenStreetMap?
Free, no API key required (unlike Google Maps which bills per request). Excellent React integration via `react-leaflet`. More than sufficient quality for urban food delivery routing.

### Why Razorpay + Stripe Both?
Razorpay dominates India (UPI, net banking, 200+ payment methods). Stripe is better for international cards. Supporting both maximises payment success rates.

### Why Socket.IO Dedicated Service?
Real-time infrastructure scales independently from REST APIs. Socket.IO's room system maps perfectly to per-order communication. The dedicated service can be horizontally scaled with a Redis adapter.

---

## 📄 License

MIT License — see [LICENSE](LICENSE) for details.

---

<div align="center">
  <p>Built with ❤️ and 🦆 by <a href="https://github.com/X-Rachit-X">X-Rachit-X</a></p>
  <p><em>Quack, order, delivered.</em></p>
</div>
