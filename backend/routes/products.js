
const express = require("express");
const db = require("../config/db");
const { verifyToken, verifyAdmin } = require("../middleware/auth");

const router = express.Router();

// READ - Get products, optionally filtered by category
router.get("/", (req, res) => {
    const { category } = req.query;

    let sql = "SELECT * FROM products";
    let params = [];

    if (category === "home" || category === "shop") {
        sql += " WHERE category = ?";
        params.push(category);
    }

    sql += " ORDER BY id ASC";

    db.query(sql, params, (err, results) => {
        if (err) {
            return res.status(500).json({
                success: false,
                message: "Could not retrieve products."
            });
        }

        res.json({
            success: true,
            products: results
        });
    });
});

// CREATE - Add a product (admin only)
router.post("/", verifyToken, verifyAdmin, (req, res) => {
    const {
        name, description, price, stock, image_url, category
    } = req.body;

    if (!name || price === undefined || stock === undefined) {
        return res.status(400).json({
            success: false,
            message: "Name, price and stock are required."
        });
    }

    if (
        !Number.isFinite(Number(price)) ||
        Number(price) < 0 ||
        !Number.isInteger(Number(stock)) ||
        Number(stock) < 0
    ) {
        return res.status(400).json({
            success: false,
            message: "Invalid price or stock value."
        });
    }

    const productCategory =
        category === "home" || category === "shop" ? category : "shop";

    const sql = `
        INSERT INTO products
        (name, description, price, stock, image_url, category)
        VALUES (?, ?, ?, ?, ?, ?)
    `;

    db.query(
        sql,
        [
            name.trim(),
            description || "",
            price,
            stock,
            image_url || null,
            productCategory
        ],
        (err, result) => {
            if (err) {
                return res.status(500).json({
                    success: false,
                    message: "Could not add product."
                });
            }

            res.status(201).json({
                success: true,
                message: "Product added successfully!",
                productId: result.insertId
            });
        }
    );
});

// UPDATE - Edit a product (admin only)
router.put("/:id", verifyToken, verifyAdmin, (req, res) => {
    const {
        name, description, price, stock, image_url, category
    } = req.body;

    const { id } = req.params;

    if (!name || price === undefined || stock === undefined) {
        return res.status(400).json({
            success: false,
            message: "Name, price and stock are required."
        });
    }

    if (
        !Number.isFinite(Number(price)) ||
        Number(price) < 0 ||
        !Number.isInteger(Number(stock)) ||
        Number(stock) < 0
    ) {
        return res.status(400).json({
            success: false,
            message: "Invalid price or stock value."
        });
    }

    const sql = `
        UPDATE products
        SET name = ?, description = ?, price = ?, stock = ?,
            image_url = ?, category = ?
        WHERE id = ?
    `;

    db.query(
        sql,
        [
            name.trim(),
            description || "",
            price,
            stock,
            image_url || null,
            category === "home" || category === "shop" ? category : "shop",
            id
        ],
        (err, result) => {
            if (err) {
                return res.status(500).json({
                    success: false,
                    message: "Could not update product."
                });
            }

            if (result.affectedRows === 0) {
                return res.status(404).json({
                    success: false,
                    message: "Product not found."
                });
            }

            res.json({
                success: true,
                message: "Product updated successfully!"
            });
        }
    );
});

// DELETE - Remove a product (admin only)
router.delete("/:id", verifyToken, verifyAdmin, (req, res) => {
    db.query(
        "DELETE FROM products WHERE id = ?",
        [req.params.id],
        (err, result) => {
            if (err) {
                return res.status(500).json({
                    success: false,
                    message: "Could not delete product. It may be linked to an order."
                });
            }

            if (result.affectedRows === 0) {
                return res.status(404).json({
                    success: false,
                    message: "Product not found."
                });
            }

            res.json({
                success: true,
                message: "Product deleted successfully!"
            });
        }
    );
});

module.exports = router;
