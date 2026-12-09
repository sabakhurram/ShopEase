
const express = require("express");
const router = express.Router();
const mongoose = require("mongoose");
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
// Admin: Get all customer orders
router.get(
  "/orders",
  protect,
  authorizeRoles("admin"),
  async (req, res) => {
    try {
      const orders = await Order.find()
        .populate("user", "name email")
        .sort({ createdAt: -1 });

      res.status(200).json({
        success: true,
        count: orders.length,
        orders,
      });
    } catch (error) {
      console.error("Fetch all orders error:", error);

      res.status(500).json({
        success: false,
        message: "Unable to retrieve orders.",
      });
    }
  }
);
// Admin: Update order status
router.patch(
  "/orders/:id/status",
  protect,
  authorizeRoles("admin"),
  async (req, res) => {
    try {
      const { orderStatus } = req.body;

      const allowedStatuses = [
        "Pending",
        "Processing",
        "Shipped",
        "Delivered",
        "Cancelled",
      ];

      if (!allowedStatuses.includes(orderStatus)) {
        return res.status(400).json({
          success: false,
          message: "Invalid order status.",
        });
      }

      if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(400).json({
          success: false,
          message: "Invalid order ID.",
        });
      }

      const order = await Order.findByIdAndUpdate(
        req.params.id,
        { orderStatus },
        { new: true, runValidators: true }
      );

      if (!order) {
        return res.status(404).json({
          success: false,
          message: "Order not found.",
        });
      }

      res.status(200).json({
        success: true,
        message: "Order status updated successfully.",
        order,
      });
    } catch (error) {
      console.error("Update order status error:", error);

      res.status(500).json({
        success: false,
        message: "Unable to update order status.",
      });
    }
  }
);
module.exports = router;
