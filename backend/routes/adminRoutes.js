
const express = require("express");
const router = express.Router();

const { protect, authorizeRoles } = require("../middleware/authMiddleware");

const Order = require("../models/Order");
const Product = require("../models/Product");
const User = require("../models/User");

// GET: Admin Dashboard Statistics
router.get(
  "/dashboard",
  protect,
  authorizeRoles("admin"),
  async (req, res) => {
    try {
      const [
        totalOrders,
        totalProducts,
        totalCustomers,
        deliveredRevenue,
        recentOrders,
      ] = await Promise.all([
        // Count all orders
        Order.countDocuments(),

        // Count all products
        Product.countDocuments(),

        // Count registered customers (excluding admins)
        User.countDocuments({ role: "user" }),

        // Calculate revenue from delivered orders only
        Order.aggregate([
          {
            $match: { orderStatus: "Delivered" },
          },
          {
            $group: {
              _id: null,
              revenue: { $sum: "$total" },
            },
          },
        ]),

        // Get the five most recent orders
        Order.find()
          .sort({ createdAt: -1 })
          .limit(5)
          .select("customer total orderStatus paymentStatus createdAt"),
      ]);

      res.status(200).json({
        success: true,
        stats: {
          totalRevenue: deliveredRevenue[0]?.revenue || 0,
          totalOrders,
          totalProducts,
          totalCustomers,
        },
        recentOrders,
      });
    } catch (error) {
      console.error("Admin dashboard error:", error);

      res.status(500).json({
        success: false,
        message: "Failed to fetch dashboard statistics",
      });
    }
  }
);

module.exports = router;
