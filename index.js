require("dotenv").config();

const express = require("express");
const swaggerUi = require("swagger-ui-express");
const swaggerJsdoc = require("swagger-jsdoc");
const connectDB = require("./config/db");
const productRoutes = require("./routes/productroutes");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

const swaggerOptions = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Amuro Product Management API",
      version: "1.0.0",
      description: "RESTful API for managing products (GDG LASU Bootcamp 3.0 Backend Capstone)",
    },
    servers: [
      {
        url: "https://amuro-backend-capstone.onrender.com",
        description: "Production Server (Render)",
      },
      {
        url: `http://localhost:${PORT}`,
        description: "Local Development Server",
      },
    ],
  },
  apis: ["./routes/*.js"],
};

const swaggerSpec = swaggerJsdoc(swaggerOptions);
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.get("/", (req, res) => {
  res.send("Welcome to the Product Management API 🛒");
});

app.use("/api/products", productRoutes);

app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
  });
});
