# ⚡ FLASH RESTAURANT – SELF ORDERING SYSTEM WITH ORDER TOKEN VERIFICATION

> A complete, modern, responsive, and production-grade full-stack **MERN** web application for restaurant self-ordering with unique order token generation, table assignment, and staff verification dashboard.

---

## 🍽️ Project Overview

**FLASH RESTAURANT** modernizes restaurant dining by empowering customers to register, browse food items, and self-order from their devices. Upon placing an order:
1. The backend atomically generates a **Unique Order Token** (e.g. `ORD-1025`).
2. An available **Table Number (1 to 20)** is assigned to the customer.
3. The customer receives a **Digital Order Pass** containing their token and table number, along with printable receipt functionality.
4. Customer shows their token to restaurant staff upon arrival.
5. Staff enters the token into their **Staff Dashboard**, verifies customer information and ordered items, and progresses order status (`Pending` ➔ `Confirmed` ➔ `Preparing` ➔ `Ready` ➔ `Delivered`) to ensure meals arrive at the exact assigned table.
6. Customers track order progress in real-time on the **My Order** page and submit **5-Star Reviews**.

---

## 🚀 Key Features

- **Customer Registration**: Validated registration with 10-digit phone verification, AC / Non-AC seating preference, Veg / Non-Veg diet choices, and dining party member count.
- **Interactive Food Menu**: 10 official dishes with high-quality images, category filters, and live total calculation.
- **Orange Highlight Selection**: Selecting food cards highlights them in vibrant orange with active quantity controls.
- **Atomic Order Token Generation**: Concurrency-safe sequential tokens (`ORD-1025`, `ORD-1026`...) managed via atomic MongoDB counter updates.
- **Smart Table Allocation**: Prioritizes available tables from 1 to 20 based on active orders.
- **Digital Order Pass & Printable Receipt**: Displays token prominently with print and text download options.
- **Live 5-Step Order Progress Tracker**: Visual progress stepper (`Pending` ➔ `Confirmed` ➔ `Preparing` ➔ `Ready` ➔ `Delivered`).
- **Staff / Admin Order Verification Dashboard**:
  - Secure JWT authentication & bcrypt password hashing.
  - 6 KPI summary cards (Total, Pending, Confirmed, Preparing, Ready, Delivered).
  - Main Verification Feature: Search order token, view customer contact, diet, items, and prominent "DELIVER TO TABLE XX" tag.
  - Prevents duplicate delivery and alerts if an invalid token is entered.
  - Management table with status filter, sorting, and modal view.
- **Customer Review System**: 5-star interactive rating and feedback submission saved in MongoDB and displayed live.
- **Dual-Mode MongoDB Support**: Connects directly to **MongoDB Atlas**, with automatic development fallback so tests run seamlessly out of the box!

---

## 🛠️ Technology Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 18, React Router DOM v6, Axios, Lucide React, HTML5, CSS3, Vite |
| **Backend** | Node.js, Express.js, Mongoose, JWT (`jsonwebtoken`), `bcryptjs`, CORS, Dotenv |
| **Database** | MongoDB Atlas (with automatic development fallback) |
| **Tools** | Antigravity, npm, VS Code |

---

## 📁 Project Structure

```
flash-restaurant/
├── backend/
│   ├── config/
│   │   └── db.js                 # Database connection (Atlas with auto-fallback)
│   ├── controllers/
│   │   ├── authController.js     # Staff login
│   │   ├── registerController.js # Customer registration
│   │   ├── orderController.js    # Order creation, token lookup, menu
│   │   ├── staffController.js    # Dashboard stats, token verify, status updates
│   │   └── reviewController.js   # Customer reviews submission & listing
│   ├── middleware/
│   │   ├── authMiddleware.js     # Protected staff routes JWT verification
│   │   └── errorHandler.js       # Centralized error handler
│   ├── models/
│   │   ├── Register.js           # registers collection
│   │   ├── Order.js              # orders collection with unique orderToken index
│   │   ├── Review.js             # reviews collection
│   │   ├── Staff.js              # staff collection (hashed passwords)
│   │   └── Counter.js           # Atomic counter for ORD-1000+ tokens
│   ├── routes/
│   │   ├── authRoutes.js         # /api/auth
│   │   ├── registerRoutes.js     # /api/register
│   │   ├── orderRoutes.js        # /api/orders
│   │   ├── staffRoutes.js        # /api/staff
│   │   └── reviewRoutes.js       # /api/reviews
│   ├── utils/
│   │   ├── generateOrderToken.js # Atomic token generator
│   │   ├── assignTable.js        # Table assignment logic (1-20)
│   │   └── seedStaff.js          # Default staff seeder
│   ├── test-workflow.js          # Automated verification script (13 tests)
│   ├── .env.example
│   ├── .env
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx        # Navigation bar
│   │   │   ├── Footer.jsx        # Contact & restaurant footer
│   │   │   ├── FoodCard.jsx      # Card with orange highlight selection
│   │   │   ├── OrderSummary.jsx  # Live calculation order sidebar
│   │   │   ├── StatusBadge.jsx   # Color-coded status badges
│   │   │   ├── StarRating.jsx    # Interactive 5-star rating selector
│   │   │   └── PrintReceipt.jsx  # Printable receipt generator
│   │   ├── context/
│   │   │   ├── CustomerContext.jsx
│   │   │   └── AuthContext.jsx
│   │   ├── pages/
│   │   │   ├── HomePage.jsx
│   │   │   ├── RegisterPage.jsx
│   │   │   ├── MenuPage.jsx
│   │   │   ├── OrderConfirmationPage.jsx
│   │   │   ├── MyOrderPage.jsx
│   │   │   ├── ReviewPage.jsx
│   │   │   ├── StaffLoginPage.jsx
│   │   │   └── StaffDashboardPage.jsx
│   │   ├── services/
│   │   │   └── api.js            # Axios client with JWT interceptor
│   │   ├── styles/
│   │   │   ├── index.css         # Theme variables & base styles
│   │   │   └── components.css    # Responsive layouts & component styles
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
├── package.json
└── README.md
```

---

## ⚙️ Installation & Setup Guide

### Prerequisites
- **Node.js** (v18 or higher recommended, tested on Node v25)
- **npm** (v9 or higher)

### 1. Configure MongoDB Atlas (Recommended)

1. Log in to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
2. Create a free shared cluster (e.g. `Cluster0`).
3. Under **Security ➔ Database Access**, create a user (e.g. username `flashAdmin`, password `<your_password>`).
4. Under **Security ➔ Network Access**, click **Add IP Address** and choose **Allow Access from Anywhere** (`0.0.0.0/0`).
5. Under **Database ➔ Connect**, click **Drivers** and copy your connection string:
   ```
   mongodb+srv://flashAdmin:<password>@cluster0.abcde.mongodb.net/flash_restaurant?retryWrites=true&w=majority
   ```
6. Paste this URI into `backend/.env`:
   ```env
   MONGO_URI=mongodb+srv://flashAdmin:YourPassword@cluster0.abcde.mongodb.net/flash_restaurant?retryWrites=true&w=majority
   ```

*(Note: If `MONGO_URI` is left blank, the application automatically uses an embedded development database so you can test immediately without manual configuration!)*

---

### 2. Environment Variables Setup

The file `backend/.env` is already configured for out-of-the-box operation:
```env
PORT=5000
CLIENT_URL=http://localhost:5173
MONGO_URI=
JWT_SECRET=flash_restaurant_jwt_super_secret_key_2026_xyz!
DEFAULT_STAFF_USER=admin
DEFAULT_STAFF_EMAIL=admin@flashrestaurant.com
DEFAULT_STAFF_PASSWORD=admin123
```

---

### 3. Running the Complete Application

#### Option A: Run Both Together (Recommended - Single Command)
Open a terminal in the project folder and run:
```bash
npm run dev
```
*This launches both the Backend (port 5000) and Frontend (port 5173) simultaneously!*

---

#### Option B: Run in Separate Terminals
If you prefer separate terminal windows:

**Terminal 1 (Backend Server):**
```bash
npm run backend
```
*Runs on: `http://localhost:5000`*

**Terminal 2 (Frontend Client):**
```bash
npm run frontend
```
*Runs on: `http://localhost:5173`*

---

### 4. Running the Automated Workflow Test

To verify all 13 required test cases in sequence:
```bash
npm run test-workflow
```

Expected output:
```
======================================================
🧪 RUNNING FLASH RESTAURANT AUTOMATED WORKFLOW TESTS 🧪
======================================================
▶ TEST 1: Customer Registration                      ✅ PASSED
▶ TEST 2: Food Items Selection & Price Calculation   ✅ PASSED
▶ TEST 3: Order Placement                            ✅ PASSED
▶ TEST 4: Backend Saves Order in MongoDB & Generates Token ✅ PASSED (ORD-1025)
▶ TEST 5: Order Confirmation Lookup                  ✅ PASSED
▶ TEST 6: Staff Authentication                       ✅ PASSED
▶ TEST 7: Staff Enters Order Token                   ✅ PASSED
▶ TEST 8: Verification Details Display               ✅ PASSED
▶ TEST 9: Status Progression (Pending -> Delivered)  ✅ PASSED
▶ TEST 10: Customer My Order Live Status             ✅ PASSED
▶ TEST 11: Customer Review Submission                ✅ PASSED
▶ TEST 12: Admin Reviews Retrieval                   ✅ PASSED
▶ TEST 13: Security & Error Handling                 ✅ PASSED
🎉 ALL 13/13 TESTS PASSED SUCCESSFULLY! 🎉
```

---

## 🔐 Staff / Admin Credentials

The system automatically provisions an administrative staff account on first boot:
- **Username**: `admin`
- **Email**: `admin@flashrestaurant.com`
- **Password**: `admin123`
- **Login URL**: `http://localhost:5173/staff-login`

---

## 📡 REST API Reference

### Customer Registration
| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/register` | Register customer name, 10-digit contact, seating, food preference, members count |
| `GET` | `/api/register/:id` | Fetch registered customer details |

### Orders & Menu
| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/orders` | Place order, atomically generate `orderToken` (e.g. `ORD-1025`), assign table (1–20) |
| `GET` | `/api/orders/token/:token` | Fetch order details by order token |
| `GET` | `/api/orders/customer/:customerId` | Retrieve order history for a customer |
| `GET` | `/api/orders/menu` | List all official food items and prices |

### Staff Operations (Protected with JWT)
| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/staff/login` | Staff authentication with JWT issuance |
| `GET` | `/api/staff/dashboard` | Aggregated order counts by status |
| `GET` | `/api/staff/orders` | Query all orders with status filter and search |
| `GET` | `/api/staff/orders/token/:token` | Main token verification lookup |
| `PATCH` | `/api/staff/orders/:id/status` | Update order delivery status |

### Reviews
| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/reviews` | Submit customer review (1–5 stars + feedback) |
| `GET` | `/api/reviews` | List all submitted customer reviews |
