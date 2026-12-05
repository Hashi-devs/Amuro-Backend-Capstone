# Amuro Product Management API 🛒

A RESTful backend service for managing product catalogs and inventory, built with **Node.js**, **Express**, and **MongoDB Atlas** for the **GDG LASU Bootcamp 3.0 Backend Capstone**.

Designed with a clean layered architecture (`Routes → Controllers → Services → Models`), this API supports full CRUD operations, case-insensitive query filtering, strict schema validation, and interactive OpenAPI/Swagger documentation.

- **Live Base URL:** `https://amuro-backend-capstone.onrender.com`
- **Interactive API Docs (Swagger UI):** `https://amuro-backend-capstone.onrender.com/api-docs`
- **Source Repository:** `https://github.com/Hashi-devs/amuro-product-management-api`

---

## Table of Contents

1. [Features](#features)
2. [Tech Stack & Architecture](#tech-stack--architecture)
3. [Getting Started Locally](#getting-started-locally)
4. [Environment Variables](#environment-variables)
5. [Product Data Schema](#product-data-schema)
6. [API Endpoints Reference](#api-endpoints-reference)
7. [Error Handling & Status Codes](#error-handling--status-codes)
8. [Testing with cURL](#testing-with-curl)
9. [Deployment Notes](#deployment-notes)

---

## Features

- **Full Product Lifecycle (CRUD):** Create, retrieve, fully replace (`PUT`), partially update (`PATCH`), and delete products.
- **Case-Insensitive Filtering:** Query products by `manufacturer` and/or `size` without worrying about capitalization (`?manufacturer=nike` matches `"Nike"`).
- **Safe Regex Escaping:** Sanitizes query strings before building regular expressions to prevent regex injection or crashes from special characters.
- **Strict Input Validation:** Validates MongoDB `ObjectId` formats before hitting the database and enforces schema rules on creation and updates.
- **Mobile & Restricted-Network Resilience:** Configures explicit public DNS resolvers (`8.8.8.8`, `1.1.1.1`) to prevent `querySrv ENOTFOUND` resolution failures on mobile networks and Android environments (such as Termux).

---

## Tech Stack & Architecture

- **Runtime:** Node.js
- **Web Framework:** Express.js (`^4.21.2`)
- **Database & ODM:** MongoDB Atlas & Mongoose (`^8.9.0`)
- **Configuration:** `dotenv` (`^16.4.5`)
- **API Documentation:** Swagger UI (`swagger-ui-express` & `swagger-jsdoc`)
- **Cloud Hosting:** Render

### Folder Structure

```text
amuro-product-management-api/
├── config/
│   └── db.js                  # MongoDB Atlas connection & DNS configuration
├── controllers/
│   └── productcontroller.js   # HTTP request parsing, ID validation & status responses
├── models/
│   └── productmodel.js        # Mongoose Product schema & field constraints
├── routes/
│   └── productroutes.js       # Express route definitions & OpenAPI annotations
├── services/
│   └── productservice.js      # Database queries & case-insensitive filtering logic
├── .env.example               # Template for required environment variables
├── index.js                   # Application entry point, middleware & server startup
└── package.json               # Dependencies and start scripts
```

---

## Getting Started Locally

Follow these steps to run the project on your local machine (or inside Termux on Android).

### Prerequisites

- **Node.js** (v18 or higher recommended) and **npm**
- A free **MongoDB Atlas** cluster (or a local MongoDB instance)

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/Hashi-devs/amuro-product-management-api.git
   cd amuro-product-management-api
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Set up your environment variables:**
   Copy the example environment file and add your MongoDB Atlas connection string:
   ```bash
   cp .env.example .env
   ```
   Open `.env` and update the values (see [Environment Variables](#environment-variables) below).

4. **Start the server:**
   ```bash
   npm start
   ```
   Once connected to MongoDB Atlas, you will see:
   ```text
   Connected to MongoDB Atlas ✅
   Server is running on http://localhost:3000
   ```

---

## Environment Variables

Create a `.env` file in the root directory based on `.env.example`:

| Variable | Required | Default | Description |
| :--- | :--- | :--- | :--- |
| `MONGO_URI` | **Yes** | — | Your MongoDB Atlas connection string (`mongodb+srv://...`) |
| `PORT` | No | `3000` | Port number the Express server listens on |

Example `.env` file:
```env
MONGO_URI=mongodb+srv://<username>:<password>@<cluster-url>/productdb?retryWrites=true&w=majority
PORT=3000
```

> **Note:** Never commit your `.env` file to version control. Ensure your MongoDB Atlas **Network Access** allows connections from your IP (or `0.0.0.0/0` for cloud deployments like Render).

---

## Product Data Schema

Every product stored in MongoDB adheres to the following Mongoose schema (`models/productmodel.js`):

| Field | Type | Required | Default | Validation / Notes |
| :--- | :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Auto | — | Automatically generated unique MongoDB identifier |
| `name` | `String` | **Yes** | — | Name of the product |
| `manufacturer` | `String` | **Yes** | — | Brand or manufacturer name |
| `size` | `String` | **Yes** | — | Product size or dimension (e.g., `"42"`, `"Large"`, `"500ml"`) |
| `category` | `String` | **Yes** | — | Category classification (e.g., `"Footwear"`, `"Electronics"`) |
| `price` | `Number` | **Yes** | — | Unit price; must be `0` or greater (`min: 0`) |
| `inStock` | `Boolean` | No | `true` | Indicates whether the item is currently available |
| `createdAt` | `Date` | Auto | — | ISO timestamp managed automatically by Mongoose |
| `updatedAt` | `Date` | Auto | — | ISO timestamp updated automatically on modification |

---

## API Endpoints Reference

All product endpoints are prefixed with `/api/products`.

### Quick Summary

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/` | Health check / welcome endpoint |
| `GET` | `/api/products` | Retrieve all products (supports `?manufacturer` and `?size` filters) |
| `POST` | `/api/products` | Create a new product |
| `GET` | `/api/products/:id` | Retrieve a single product by its ID |
| `PUT` | `/api/products/:id` | Replace an entire product document |
| `PATCH` | `/api/products/:id` | Partially update specific fields of a product |
| `DELETE` | `/api/products/:id` | Remove a product from the database |

---

### 1. Health Check
- **URL:** `GET /`
- **Description:** Confirms the API server is awake and reachable.
- **Response (`200 OK`):**
  ```text
  Welcome to the Product Management API 🛒
  ```

---

### 2. Get All Products
- **URL:** `GET /api/products`
- **Query Parameters (Optional):**
  - `manufacturer` *(string)* — Filter products by manufacturer (case-insensitive exact match).
  - `size` *(string)* — Filter products by size (case-insensitive exact match).
- **Example Requests:**
  - `GET /api/products`
  - `GET /api/products?manufacturer=nike`
  - `GET /api/products?manufacturer=nike&size=42`
- **Success Response (`200 OK`):**
  ```json
  [
    {
      "_id": "6751a2b3c4d5e6f7a8b9c0d1",
      "name": "Air Force 1",
      "manufacturer": "Nike",
      "size": "42",
      "category": "Footwear",
      "price": 85000,
      "inStock": true,
      "createdAt": "2026-12-05T12:30:00.000Z",
      "updatedAt": "2026-12-05T12:30:00.000Z",
      "__v": 0
    }
  ]
  ```

---

### 3. Create a Product
- **URL:** `POST /api/products`
- **Headers:** `Content-Type: application/json`
- **Request Body:**
  ```json
  {
    "name": "Air Force 1",
    "manufacturer": "Nike",
    "size": "42",
    "category": "Footwear",
    "price": 85000,
    "inStock": true
  }
  ```
- **Success Response (`201 Created`):**
  ```json
  {
    "_id": "6751a2b3c4d5e6f7a8b9c0d1",
    "name": "Air Force 1",
    "manufacturer": "Nike",
    "size": "42",
    "category": "Footwear",
    "price": 85000,
    "inStock": true,
    "createdAt": "2026-12-05T12:30:00.000Z",
    "updatedAt": "2026-12-05T12:30:00.000Z",
    "__v": 0
  }
  ```
- **Validation Error (`400 Bad Request`):**
  ```json
  {
    "message": "Product validation failed: price: Path `price` is required."
  }
  ```

---

### 4. Get a Single Product
- **URL:** `GET /api/products/:id`
- **Path Parameter:** `id` — Valid 24-character MongoDB `ObjectId`.
- **Success Response (`200 OK`):** Returns the matching product object.
- **Error Responses:**
  - `400 Bad Request` — `{ "message": "Invalid product id" }`
  - `404 Not Found` — `{ "message": "Product not found" }`

---

### 5. Replace a Product (`PUT`)
Replaces the entire product document in MongoDB. Because this is a full replacement, **all required fields** (`name`, `manufacturer`, `size`, `category`, `price`) must be provided.

- **URL:** `PUT /api/products/:id`
- **Headers:** `Content-Type: application/json`
- **Request Body:**
  ```json
  {
    "name": "Air Force 1 Low",
    "manufacturer": "Nike",
    "size": "43",
    "category": "Footwear",
    "price": 90000,
    "inStock": false
  }
  ```
- **Success Response (`200 OK`):** Returns the newly replaced product object.
- **Error Responses:** `400 Bad Request` (invalid ID or missing required fields) | `404 Not Found` (`"Product not found"`).

---

### 6. Partially Update a Product (`PATCH`)
Updates only the specific fields included in the request body while leaving all other fields untouched.

- **URL:** `PATCH /api/products/:id`
- **Headers:** `Content-Type: application/json`
- **Request Body:**
  ```json
  {
    "price": 82000,
    "inStock": false
  }
  ```
- **Success Response (`200 OK`):** Returns the updated product object.
- **Error Responses:** `400 Bad Request` (invalid ID or negative price) | `404 Not Found` (`"Product not found"`).

---

### 7. Delete a Product (`DELETE`)
- **URL:** `DELETE /api/products/:id`
- **Success Response (`200 OK`):**
  ```json
  {
    "message": "Product deleted successfully"
  }
  ```
- **Error Responses:**
  - `400 Bad Request` — `{ "message": "Invalid product id" }`
  - `404 Not Found` — `{ "message": "Product not found" }`

---

## Error Handling & Status Codes

The API uses standard HTTP status codes to communicate outcomes clearly:

| Status Code | Meaning | When It Occurs |
| :--- | :--- | :--- |
| `200 OK` | Success | Successful `GET`, `PUT`, `PATCH`, or `DELETE` request |
| `201 Created` | Created | A new product was successfully created via `POST` |
| `400 Bad Request` | Client / Validation Error | Malformed MongoDB `ObjectId`, missing required fields, or `price < 0` |
| `404 Not Found` | Resource Missing | No product matches the provided valid `ObjectId`, or unknown route |
| `500 Internal Server Error` | Server Error | Unexpected database or runtime exception |

---

## Testing with cURL

You can test the live deployment directly from your terminal:

```bash
# 1. Create a product
curl -X POST https://amuro-backend-capstone.onrender.com/api/products \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Air Force 1",
    "manufacturer": "Nike",
    "size": "42",
    "category": "Footwear",
    "price": 85000,
    "inStock": true
  }'

# 2. Retrieve all products
curl https://amuro-backend-capstone.onrender.com/api/products

# 3. Filter products by manufacturer and size (case-insensitive)
curl "https://amuro-backend-capstone.onrender.com/api/products?manufacturer=nike&size=42"

# 4. Partially update a product (replace <PRODUCT_ID> with a real _id)
curl -X PATCH https://amuro-backend-capstone.onrender.com/api/products/<PRODUCT_ID> \
  -H "Content-Type: application/json" \
  -d '{"price": 80000, "inStock": false}'

# 5. Delete a product
curl -X DELETE https://amuro-backend-capstone.onrender.com/api/products/<PRODUCT_ID>
```

---

## Deployment Notes

This service is hosted on **Render** as a Node Web Service:
- **Build Command:** `npm install`
- **Start Command:** `npm start`
- **Cold Starts:** Because this project runs on Render's free tier, the server automatically spins down after 15 minutes of inactivity. The first request after an idle period may take **30–50 seconds** to wake up; subsequent requests respond immediately.