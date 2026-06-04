const express = require("express");
const cors = require("cors");

const userRoutes = require("./routes/userRoutes");
const staffRoutes = require("./routes/staffRoutes");
const authRoutes = require("./routes/authRoutes");
const settingRoutes = require("./routes/settingRoutes");
const reviewRoutes = require("./routes/reviewRoutes");
const serviceRoutes = require("./routes/serviceRoutes");
const uploadRoutes = require("./routes/uploadRoutes");
const contactRoutes = require("./routes/contactRoutes");
const appointmentRoutes = require("./routes/appointmentRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");
const apiResponse = require("./utils/apiResponse");
const errorHandler = require("./middlewares/errorHandler");
const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.set("json spaces", 2);
app.use("/uploads", express.static("public/uploads"));
app.use("/seed-uploads", express.static("public/seed-uploads"));

// Test routes
app.get("/", (req, res) => res.send("Hello NodeJS Backend!"));
app.get("/api/status", (req, res) => {
  const time = new Date();
  return apiResponse.success(res, { status: "Running", time }, "OK", 200, {
    status: "Running",
    time,
  });
});

if (process.env.NODE_ENV !== "production") {
  app.post("/api/echo", (req, res) =>
    apiResponse.success(res, { received: req.body }, "Echo", 200, {
      received: req.body,
    })
  );
}

// Main routes
app.use("/api/users", userRoutes);
app.use("/api/staff", staffRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/settings", settingRoutes);
app.use("/api/services", serviceRoutes);
app.use("/api/upload", uploadRoutes);
app.use("/api/contacts", contactRoutes);
app.use("/api/appointments", appointmentRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/dashboard", dashboardRoutes);

app.use((req, res) => {
  return apiResponse.notFound(res, "Endpoint không tồn tại");
});

app.use(errorHandler);

module.exports = app;
