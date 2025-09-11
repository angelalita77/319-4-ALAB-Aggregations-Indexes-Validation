// Imports
import express from "express";
import dotenv from "dotenv";
import log from "./middleware/loggingMiddleware.mjs";
import globalErr from "./middleware/globalErr.mjs";

// Setups
dotenv.config();
const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(express.json());
app.use(log);

// Routes

// Err Middleware
app.use(globalErr);

// Listen
app.listen(PORT, () => {
  console.log(`Server Runing on Port: ${PORT}`);
});