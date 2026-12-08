
const express = require("express");
const util = require("util");
const db = require("../config/db");
const { verifyToken, verifyAdmin } = require("../middleware/auth");

const router = express.Router();

const query = util.promisify(db.query).bind(db);
const beginTransaction = util.promisify(db.beginTransaction).bind(db);
const commit = util.promisify(db.commit).bind(db);
const rollback = util.promisify(db.rollback).bind(db);

// CREATE - Customer places an order
router.post("/", verifyToken, async (req, res) => {
    const { items } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
        return res.status(400).json({
            success: false,
            message: "Your order must contain at least one product."
        });
    }

    const quantities = new Map();

    for (const item of items) {
        const productId = Number(item.product_id);
        const quantity = Number(item.quantity);

        if (
            !Number.isInteger(productId) ||
            productId <= 0 ||
            !Number.isInteger(quantity) ||
            quantity <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid product or quantity."
            });
        }

        quantities.set(
            productId,
            (quantities.get(productId) || 0) + quantity
        );
    }

    let transactionStarted = false;

    try {
        await beginTransaction();
        transactionStarted = true;

        const productIds = [...quantities.keys()];

        const products = await query(
            "SELECT id, name, price, stock FROM products WHERE id IN (?) FOR UPDATE",
            [productIds]
        );

        if (products.length !== productIds.length) {
            throw new Error("One or more products were not found.");
        }

        let total = 0;

        for (const product of products) {
            const quantity = quantities.get(product.id);

            if (product.stock < quantity) {
                throw new Error(`Insufficient stock for ${product.name}.`);
            }

            total += Number(product.price) * quantity;
        }

        const orderResult = await query(
            "INSERT INTO orders (user_id, total_amount) VALUES (?, ?)",
            [req.user.id, total.toFixed(2)]
        );

        const orderId = orderResult.insertId;

        for (const product of products) {
            const quantity = quantities.get(product.id);

            await query(
                `INSERT INTO order_items
                (order_id, product_id, quantity, unit_price)
                VALUES (?, ?, ?, ?)`,
                [orderId, product.id, quantity, product.price]
            );

            await query(
                "UPDATE products SET stock = stock - ? WHERE id = ?",
                [quantity, product.id]
            );
        }

        await commit();

        res.status(201).json({
            success: true,
            message: "Order placed successfully!",
            orderId,
            total: total.toFixed(2)
        });

    } catch (error) {
        if (transactionStarted) {
            await rollback();
        }

        res.status(400).json({
            success: false,
            message: error.message || "Could not place order."
        });
    }
});

// READ - Customer views their own orders
router.get("/", verifyToken, async (req, res) => {
    try {
        const orders = await query(
            "SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC",
            [req.user.id]
        );

        res.json({
            success: true,
            orders
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Could not retrieve your orders."
        });
    }
});

// READ - Admin views all orders
router.get("/all", verifyToken, verifyAdmin, async (req, res) => {
    try {
        const orders = await query(`
            SELECT orders.*, users.name AS customer_name, users.email
            FROM orders
            JOIN users ON orders.user_id = users.id
            ORDER BY orders.created_at DESC
        `);

        res.json({
            success: true,
            orders
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Could not retrieve orders."
        });
    }
});

// UPDATE - Admin changes order status
router.put("/:id/status", verifyToken, verifyAdmin, async (req, res) => {
    const { status } = req.body;

    const allowedStatuses = [
        "pending",
        "processing",
        "shipped",
        "delivered",
        "cancelled"
    ];

    if (!allowedStatuses.includes(status)) {
        return res.status(400).json({
            success: false,
            message: "Invalid order status."
        });
    }

    try {
        const result = await query(
            "UPDATE orders SET status = ? WHERE id = ?",
            [status, req.params.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Order not found."
            });
        }

        res.json({
            success: true,
            message: "Order status updated successfully!"
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Could not update order status."
        });
    }
});

module.exports = router;
