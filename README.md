# 🌱 AgriChain — Blockchain Agricultural Supply Chain System

A full-stack MERN + Ethereum (Ganache) application for transparent agricultural produce tracking from farmer to consumer.

---

## 📁 Project Structure

```
agri-chain/
├── smart-contracts/        # Solidity + Hardhat
│   ├── contracts/
│   │   └── AgriChain.sol   # Main smart contract
│   ├── scripts/
│   │   └── deploy.js       # Deployment script
│   └── hardhat.config.js
│
├── backend/                # Node.js + Express + MongoDB
│   ├── config/
│   │   ├── blockchain.js   # Ethers.js connection
│   │   ├── contract.json   # Generated after deploy
│   │   └── AgriChain.json  # ABI (generated after deploy)
│   ├── models/
│   │   ├── User.js
│   │   ├── Batch.js
│   │   └── Order.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── batches.js
│   │   ├── orders.js
│   │   ├── admin.js
│   │   └── verify.js
│   ├── middleware/auth.js
│   └── server.js
│
└── frontend/               # React.js
    └── src/
        ├── pages/
        │   ├── Login.js
        │   ├── Register.js
        │   ├── Dashboard.js
        │   ├── Batches.js
        │   ├── BatchDetail.js
        │   ├── Orders.js
        │   ├── OrderDetail.js
        │   ├── Verify.js         # Public QR verification
        │   ├── Profile.js
        │   └── admin/
        │       ├── AdminDashboard.js
        │       ├── AdminUsers.js
        │       ├── AdminBatches.js
        │       └── AdminOrders.js
        ├── components/Layout.js
        ├── context/AuthContext.js
        └── config/api.js
```

---

## 🚀 Setup Instructions

### Prerequisites
- Node.js v18+ & npm
- MongoDB (local or Atlas)
- Ganache GUI or Ganache CLI
- Git

---

### Step 1 — Start Ganache

1. Download and open **Ganache** from https://trufflesuite.com/ganache/
2. Create a new **Workspace** (Quickstart)
3. Note the **RPC Server** URL (usually `http://127.0.0.1:7545`)
4. Note the **Mnemonic** (12-word seed phrase)
5. Copy a **private key** from any account (click the key icon)

---

### Step 2 — Deploy Smart Contract

```bash
cd smart-contracts
npm install

# Edit hardhat.config.js and replace YOUR_GANACHE_MNEMONIC_HERE
# with your Ganache mnemonic

npm run compile
npm run deploy
```

✅ This will:
- Deploy `AgriChain.sol` to your local Ganache
- Save contract address → `backend/config/contract.json`
- Copy ABI → `backend/config/AgriChain.json`
- Copy both → `frontend/src/config/`

---

### Step 3 — Setup Backend

```bash
cd backend
npm install

# Create .env file from template
cp .env.example .env

# Edit .env and set:
# MONGO_URI=mongodb://localhost:27017/agrichain
# JWT_SECRET=your_random_secret_here
# BLOCKCHAIN_RPC_URL=http://127.0.0.1:7545
# DEPLOYER_PRIVATE_KEY=0xYOUR_GANACHE_PRIVATE_KEY

npm run dev
```

Backend will run at: **http://localhost:5000**

---

### Step 4 — Setup Frontend

```bash
cd frontend
npm install
npm start
```

Frontend will run at: **http://localhost:3000**

---

## 👥 User Roles & Workflows

### 👨‍🌾 Farmer
1. Register with role = `farmer`
2. Add your Ganache wallet address in Profile
3. Go to **Batches** → Create New Batch
4. Fill crop details → batch is recorded on blockchain
5. Open batch → Transfer to Distributor

### 🚚 Distributor
1. Register with role = `distributor`
2. View available batches from farmers
3. Accept batch → Transfer to Retailer with your price

### 🏪 Retailer
1. Register with role = `retailer`
2. Receive batches from distributors
3. Set selling price on batch
4. Manage consumer orders: Accept → Ship

### 🛒 Consumer
1. Register with role = `consumer`
2. Browse available produce (with_retailer status)
3. Scan QR code or visit `/verify/:id` to verify blockchain authenticity
4. Place order → Track until delivery

### 🛡 Admin
1. Register with role = `admin`
2. View system-wide dashboard with charts
3. Manage users (activate/deactivate)
4. Monitor all batches and orders

---

## ⛓ Blockchain Architecture

### Smart Contract: `AgriChain.sol`

**Key Functions:**
| Function | Who | Description |
|----------|-----|-------------|
| `createBatch()` | Farmer | Records produce batch immutably |
| `transferToDistributor()` | Farmer | Ownership transfer on-chain |
| `transferToRetailer()` | Distributor | Ownership transfer with price |
| `setRetailerPrice()` | Retailer | Set consumer price |
| `createOrder()` | Consumer | Place order on-chain |
| `updateOrderStatus()` | Retailer/Consumer | Update status |
| `getBatch()` | Anyone | Read batch data |
| `getOwnershipHistory()` | Anyone | Full audit trail |

**Verification:** The `/verify/:id` page cross-checks MongoDB data against blockchain data, showing:
- ✅ **VERIFIED** — data matches blockchain
- 🚨 **DATA_MISMATCH** — tampering detected
- ⚠️ **BLOCKCHAIN_UNAVAILABLE** — Ganache offline

---

## 🔗 API Endpoints

### Auth
- `POST /api/auth/register` — Register user
- `POST /api/auth/login` — Login
- `GET /api/auth/me` — Get profile (auth required)
- `PUT /api/auth/profile` — Update profile

### Batches
- `GET /api/batches` — List batches (role-filtered)
- `POST /api/batches` — Create batch (farmer)
- `GET /api/batches/:id` — Batch details
- `POST /api/batches/:id/transfer-distributor` — Transfer to distributor
- `POST /api/batches/:id/transfer-retailer` — Transfer to retailer
- `PUT /api/batches/:id/set-price` — Set retail price

### Orders
- `GET /api/orders` — List orders (role-filtered)
- `POST /api/orders` — Create order (consumer)
- `GET /api/orders/:id` — Order details
- `PUT /api/orders/:id/status` — Update order status

### Verification (Public)
- `GET /api/verify/:id` — Verify batch authenticity

### Admin
- `GET /api/admin/dashboard` — System stats
- `GET /api/admin/users` — All users
- `PUT /api/admin/users/:id/toggle` — Toggle user status
- `GET /api/admin/batches` — All batches
- `GET /api/admin/orders` — All orders

---

## 🔒 Security Features

- **JWT Authentication** — Bearer token in Authorization header
- **Role-Based Access Control** — Each endpoint checks user role
- **Password Hashing** — bcrypt with salt rounds 12
- **Input Validation** — Express validator
- **Blockchain Immutability** — All critical data anchored on-chain
- **Fraud Detection** — Cross-chain verification shows mismatches

---

## 📱 QR Code System

Each batch gets a unique QR code generated via `qrcode` npm package.
The QR encodes the URL: `http://localhost:3000/verify/<batch_id>`

When scanned:
1. Opens public verification page (no login needed)
2. Fetches batch from MongoDB
3. Cross-checks with Ganache blockchain data
4. Shows VERIFIED / DATA MISMATCH status
5. Displays full supply chain with price breakdown

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Blockchain | Solidity 0.8.19, Hardhat, Ganache |
| Backend | Node.js, Express.js, Mongoose |
| Database | MongoDB |
| Frontend | React 18, React Router v6 |
| Auth | JWT, bcryptjs |
| Blockchain Client | ethers.js v6 |
| Charts | Recharts |
| Notifications | react-hot-toast |
| QR Code | qrcode (backend), qrcode.react (frontend) |
| Fonts | DM Serif Display + DM Sans (Google Fonts) |

---

## 🐛 Troubleshooting

**Blockchain not connecting:**
- Ensure Ganache is running on port 7545
- Check `DEPLOYER_PRIVATE_KEY` in .env (must start with `0x`)
- Re-run deploy script if contract address is missing

**MongoDB not connecting:**
- Ensure MongoDB service is running: `mongod`
- Check `MONGO_URI` in .env

**Users can't see each other's details for transfers:**
- Admin users list endpoint used internally for selection
- Ensure target user is registered with correct role

**Blockchain tx fails silently:**
- Check Ganache has sufficient ETH in deployer account
- All blockchain calls have try/catch; system works without blockchain (MongoDB only mode)

---

## 📊 Database Schema

### User
```
name, email, password, role, walletAddress, phone, address, isActive
```

### Batch
```
batchId, cropType, harvestDate, quantity, unit
farmerPrice, distributorPrice, retailerPrice
farmer, distributor, retailer, currentOwner
status, blockchainTxHash, ownershipHistory[], qrCode
```

### Order
```
orderId, batch, consumer, retailer
quantity, pricePerUnit, totalPrice
status, blockchainTxHash, deliveryAddress, statusHistory[]
```

---

*Built with ❤️ using MERN Stack + Ethereum Blockchain*
