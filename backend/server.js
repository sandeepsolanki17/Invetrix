require("dotenv").config();
const db = require("./db.js");
const express = require("express");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || "coreinventory_secret";
const REFRESH_SECRET = process.env.REFRESH_SECRET || "coreinventory_refresh_secret";

/* ═══════════════════════════════════════════════════════════════════════════════
   JWT AUTH MIDDLEWARE
═══════════════════════════════════════════════════════════════════════════════ */

function verifyToken(req, res, next) {
  const header = req.headers.authorization;
  if (!header) return res.status(401).json({ message: "No token provided" });

  const token = header.split(" ")[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.userId = decoded.id;
    next();
  } catch {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
}

/* ═══════════════════════════════════════════════════════════════════════════════
   ROOT
═══════════════════════════════════════════════════════════════════════════════ */

app.get("/", (req, res) => {
  res.send("CoreInventory API running 🚀");
});

/* ═══════════════════════════════════════════════════════════════════════════════
   AUTH  —  /api/auth/*
═══════════════════════════════════════════════════════════════════════════════ */

// ── Register ──────────────────────────────────────────────────────────────────
app.post("/api/auth/register", async (req, res) => {
  try {
    const { email, password, role } = req.body;
    if (!email || !password) return res.status(400).json({ message: "Email and password required" });

    const [existing] = await db.query("SELECT id FROM users WHERE email=?", [email]);
    if (existing.length > 0) return res.status(400).json({ message: "User already exists" });

    const hashed = await bcrypt.hash(password, 10);
    const [result] = await db.query(
      "INSERT INTO users (email, password_hash, role) VALUES (?,?,?)",
      [email, hashed, role || "warehouse_staff"]
    );

    res.json({ id: result.insertId, email, role: role || "warehouse_staff" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// ── Login ─────────────────────────────────────────────────────────────────────
app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: "Email and password required" });

    const [rows] = await db.query("SELECT * FROM users WHERE email=?", [email]);
    if (rows.length === 0) return res.status(400).json({ message: "User not found" });

    const user = rows[0];
    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) return res.status(400).json({ message: "Invalid password" });

    const accessToken = jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: "15m" });
    const refreshToken = jwt.sign({ id: user.id }, REFRESH_SECRET, { expiresIn: "7d" });

    // persist refresh token
    await db.query("UPDATE users SET refresh_token=? WHERE id=?", [refreshToken, user.id]);

    res.json({
      accessToken,
      refreshToken,
      user: { id: user.id, email: user.email, role: user.role },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// ── Refresh Tokens ────────────────────────────────────────────────────────────
app.post("/api/auth/refresh", async (req, res) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) return res.status(400).json({ message: "Refresh token required" });

    const decoded = jwt.verify(refreshToken, REFRESH_SECRET);
    const [rows] = await db.query(
      "SELECT * FROM users WHERE id=? AND refresh_token=?",
      [decoded.id, refreshToken]
    );
    if (rows.length === 0) return res.status(401).json({ message: "Invalid refresh token" });

    const user = rows[0];
    const newAccess = jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: "15m" });
    const newRefresh = jwt.sign({ id: user.id }, REFRESH_SECRET, { expiresIn: "7d" });

    await db.query("UPDATE users SET refresh_token=? WHERE id=?", [newRefresh, user.id]);

    res.json({
      accessToken: newAccess,
      refreshToken: newRefresh,
      user: { id: user.id, email: user.email, role: user.role },
    });
  } catch {
    return res.status(401).json({ message: "Invalid or expired refresh token" });
  }
});

// ── Logout ────────────────────────────────────────────────────────────────────
app.post("/api/auth/logout", verifyToken, async (req, res) => {
  try {
    await db.query("UPDATE users SET refresh_token=NULL WHERE id=?", [req.userId]);
    res.json({ message: "Logged out" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// ── Forgot Password (OTP → DB) ───────────────────────────────────────────────
app.post("/api/auth/forgot-password", async (req, res) => {
  try {
    const { email } = req.body;
    const [rows] = await db.query("SELECT id FROM users WHERE email=?", [email]);

    if (rows.length > 0) {
      const otp = Math.floor(100000 + Math.random() * 900000).toString();
      const expiry = new Date(Date.now() + 5 * 60 * 1000);
      await db.query("UPDATE users SET otp_code=?, otp_expiry=? WHERE email=?", [otp, expiry, email]);
      console.log(`OTP for ${email}: ${otp}`);
    }

    // never reveal whether email exists
    res.json({ message: "If email exists, OTP sent" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// ── Reset Password ────────────────────────────────────────────────────────────
app.post("/api/auth/reset-password", async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;
    const [rows] = await db.query(
      "SELECT id FROM users WHERE email=? AND otp_code=? AND otp_expiry > NOW()",
      [email, otp]
    );
    if (rows.length === 0) return res.status(400).json({ message: "Invalid or expired OTP" });

    const hashed = await bcrypt.hash(newPassword, 10);
    await db.query(
      "UPDATE users SET password_hash=?, otp_code=NULL, otp_expiry=NULL WHERE email=?",
      [hashed, email]
    );

    res.json({ message: "Password reset successful" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

/* ═══════════════════════════════════════════════════════════════════════════════
   CATEGORIES  —  /api/categories
═══════════════════════════════════════════════════════════════════════════════ */

app.get("/api/categories", verifyToken, async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM categories ORDER BY name");
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

app.post("/api/categories", verifyToken, async (req, res) => {
  try {
    const { name, description } = req.body;
    if (!name) return res.status(400).json({ message: "Name is required" });

    const [result] = await db.query(
      "INSERT INTO categories (name, description) VALUES (?,?)",
      [name, description || null]
    );
    res.json({ message: "Category created", id: result.insertId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

app.put("/api/categories/:id", verifyToken, async (req, res) => {
  try {
    const { name, description } = req.body;
    await db.query("UPDATE categories SET name=?, description=? WHERE id=?", [name, description, req.params.id]);
    res.json({ message: "Category updated" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

app.delete("/api/categories/:id", verifyToken, async (req, res) => {
  try {
    await db.query("DELETE FROM categories WHERE id=?", [req.params.id]);
    res.json({ message: "Category deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

/* ═══════════════════════════════════════════════════════════════════════════════
   PRODUCTS  —  /api/products
═══════════════════════════════════════════════════════════════════════════════ */

app.get("/api/products", verifyToken, async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT p.*, c.name AS category_name
      FROM products p
      LEFT JOIN categories c ON c.id = p.category_id
      WHERE p.is_active = 1
      ORDER BY p.name
    `);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

app.get("/api/products/:id", verifyToken, async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT p.*, c.name AS category_name
      FROM products p
      LEFT JOIN categories c ON c.id = p.category_id
      WHERE p.id = ?
    `, [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ message: "Product not found" });
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

app.post("/api/products", verifyToken, async (req, res) => {
  try {
    const { name, sku, category_id, unit_of_measure, reorder_min_qty } = req.body;
    if (!name || !sku || !category_id) {
      return res.status(400).json({ message: "name, sku and category_id are required" });
    }

    const [result] = await db.query(
      "INSERT INTO products (name, sku, category_id, unit_of_measure, reorder_min_qty) VALUES (?,?,?,?,?)",
      [name, sku, category_id, unit_of_measure || "pcs", reorder_min_qty || 0]
    );
    res.json({ message: "Product added", id: result.insertId });
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") return res.status(400).json({ message: "SKU already exists" });
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

app.put("/api/products/:id", verifyToken, async (req, res) => {
  try {
    const { name, sku, category_id, unit_of_measure, reorder_min_qty } = req.body;
    await db.query(
      "UPDATE products SET name=?, sku=?, category_id=?, unit_of_measure=?, reorder_min_qty=? WHERE id=?",
      [name, sku, category_id, unit_of_measure, reorder_min_qty, req.params.id]
    );
    res.json({ message: "Product updated" });
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") return res.status(400).json({ message: "SKU already exists" });
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

app.delete("/api/products/:id", verifyToken, async (req, res) => {
  try {
    await db.query("UPDATE products SET is_active=0 WHERE id=?", [req.params.id]);
    res.json({ message: "Product deactivated" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

/* ═══════════════════════════════════════════════════════════════════════════════
   WAREHOUSES  —  /api/warehouses
═══════════════════════════════════════════════════════════════════════════════ */

app.get("/api/warehouses", verifyToken, async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM warehouses WHERE is_active=1 ORDER BY name");
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

app.post("/api/warehouses", verifyToken, async (req, res) => {
  try {
    const { name, address } = req.body;
    if (!name) return res.status(400).json({ message: "Name is required" });

    const [result] = await db.query(
      "INSERT INTO warehouses (name, address) VALUES (?,?)",
      [name, address || null]
    );
    res.json({ message: "Warehouse created", id: result.insertId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

app.put("/api/warehouses/:id", verifyToken, async (req, res) => {
  try {
    const { name, address } = req.body;
    await db.query("UPDATE warehouses SET name=?, address=? WHERE id=?", [name, address, req.params.id]);
    res.json({ message: "Warehouse updated" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

app.delete("/api/warehouses/:id", verifyToken, async (req, res) => {
  try {
    await db.query("UPDATE warehouses SET is_active=0 WHERE id=?", [req.params.id]);
    res.json({ message: "Warehouse deactivated" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

/* ═══════════════════════════════════════════════════════════════════════════════
   SUPPLIERS  —  /api/suppliers
═══════════════════════════════════════════════════════════════════════════════ */

app.get("/api/suppliers", verifyToken, async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM suppliers WHERE is_active=1 ORDER BY name");
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

app.post("/api/suppliers", verifyToken, async (req, res) => {
  try {
    const { name, contact, email, phone } = req.body;
    if (!name) return res.status(400).json({ message: "Name is required" });

    const [result] = await db.query(
      "INSERT INTO suppliers (name, contact, email, phone) VALUES (?,?,?,?)",
      [name, contact || null, email || null, phone || null]
    );
    res.json({ message: "Supplier created", id: result.insertId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

app.put("/api/suppliers/:id", verifyToken, async (req, res) => {
  try {
    const { name, contact, email, phone } = req.body;
    await db.query(
      "UPDATE suppliers SET name=?, contact=?, email=?, phone=? WHERE id=?",
      [name, contact, email, phone, req.params.id]
    );
    res.json({ message: "Supplier updated" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

app.delete("/api/suppliers/:id", verifyToken, async (req, res) => {
  try {
    await db.query("UPDATE suppliers SET is_active=0 WHERE id=?", [req.params.id]);
    res.json({ message: "Supplier deactivated" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

/* ═══════════════════════════════════════════════════════════════════════════════
   STOCK LEVELS  —  /api/stock
═══════════════════════════════════════════════════════════════════════════════ */

app.get("/api/stock", verifyToken, async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT s.id, s.qty_on_hand,
             p.id AS product_id, p.name AS product, p.sku, p.reorder_min_qty,
             w.id AS warehouse_id, w.name AS warehouse
      FROM stock_levels s
      JOIN products p ON p.id = s.product_id
      JOIN warehouses w ON w.id = s.warehouse_id
      WHERE p.is_active = 1
      ORDER BY p.name, w.name
    `);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

app.post("/api/stock/adjust", verifyToken, async (req, res) => {
  try {
    const { product_id, warehouse_id, qty_change, reason } = req.body;
    if (!product_id || !warehouse_id || qty_change == null) {
      return res.status(400).json({ message: "product_id, warehouse_id and qty_change are required" });
    }

    // upsert stock_levels
    await db.query(`
      INSERT INTO stock_levels (product_id, warehouse_id, qty_on_hand)
      VALUES (?, ?, ?)
      ON DUPLICATE KEY UPDATE qty_on_hand = qty_on_hand + ?
    `, [product_id, warehouse_id, qty_change, qty_change]);

    // audit log
    await db.query(
      "INSERT INTO stock_ledger (product_id, warehouse_id, qty_change, type) VALUES (?,?,?,?)",
      [product_id, warehouse_id, qty_change, reason || "manual_adjustment"]
    );

    res.json({ message: "Stock adjusted" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

/* ═══════════════════════════════════════════════════════════════════════════════
   STOCK LEDGER (read-only audit trail)  —  /api/stock-ledger
═══════════════════════════════════════════════════════════════════════════════ */

app.get("/api/stock-ledger", verifyToken, async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT sl.*, p.name AS product, w.name AS warehouse
      FROM stock_ledger sl
      JOIN products p ON p.id = sl.product_id
      JOIN warehouses w ON w.id = sl.warehouse_id
      ORDER BY sl.created_at DESC
      LIMIT 200
    `);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

/* ═══════════════════════════════════════════════════════════════════════════════
   OPERATIONS  —  /api/operations
   types: receipt | delivery | internal
   status: draft → done | cancelled
═══════════════════════════════════════════════════════════════════════════════ */

app.get("/api/operations", verifyToken, async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT o.*,
             u.email  AS created_by_email,
             fw.name  AS from_warehouse_name,
             tw.name  AS to_warehouse_name
      FROM operations o
      JOIN users u ON u.id = o.created_by
      LEFT JOIN warehouses fw ON fw.id = o.from_warehouse_id
      LEFT JOIN warehouses tw ON tw.id = o.to_warehouse_id
      ORDER BY o.created_at DESC
    `);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

app.get("/api/operations/:id", verifyToken, async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT o.*,
             u.email  AS created_by_email,
             fw.name  AS from_warehouse_name,
             tw.name  AS to_warehouse_name
      FROM operations o
      JOIN users u ON u.id = o.created_by
      LEFT JOIN warehouses fw ON fw.id = o.from_warehouse_id
      LEFT JOIN warehouses tw ON tw.id = o.to_warehouse_id
      WHERE o.id = ?
    `, [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ message: "Operation not found" });
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

app.post("/api/operations", verifyToken, async (req, res) => {
  try {
    const { type, from_warehouse_id, to_warehouse_id, ref_number } = req.body;
    if (!type) return res.status(400).json({ message: "type is required (receipt | delivery | internal)" });

    const [result] = await db.query(
      "INSERT INTO operations (type, from_warehouse_id, to_warehouse_id, ref_number, created_by) VALUES (?,?,?,?,?)",
      [type, from_warehouse_id || null, to_warehouse_id || null, ref_number || null, req.userId]
    );
    res.json({ message: "Operation created", id: result.insertId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

/* ═══════════════════════════════════════════════════════════════════════════════
   OPERATION LINES  —  /api/operation-lines
═══════════════════════════════════════════════════════════════════════════════ */

app.get("/api/operations/:id/lines", verifyToken, async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT ol.*, p.name AS product_name, p.sku
      FROM operation_lines ol
      JOIN products p ON p.id = ol.product_id
      WHERE ol.operation_id = ?
    `, [req.params.id]);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

app.post("/api/operation-lines", verifyToken, async (req, res) => {
  try {
    const { operation_id, product_id, qty_expected, qty_done } = req.body;
    if (!operation_id || !product_id) {
      return res.status(400).json({ message: "operation_id and product_id are required" });
    }

    const [result] = await db.query(
      "INSERT INTO operation_lines (operation_id, product_id, qty_expected, qty_done) VALUES (?,?,?,?)",
      [operation_id, product_id, qty_expected || 0, qty_done || 0]
    );
    res.json({ message: "Operation line added", id: result.insertId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

app.put("/api/operation-lines/:id", verifyToken, async (req, res) => {
  try {
    const { qty_expected, qty_done } = req.body;
    await db.query(
      "UPDATE operation_lines SET qty_expected=?, qty_done=? WHERE id=?",
      [qty_expected, qty_done, req.params.id]
    );
    res.json({ message: "Operation line updated" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

app.delete("/api/operation-lines/:id", verifyToken, async (req, res) => {
  try {
    await db.query("DELETE FROM operation_lines WHERE id=?", [req.params.id]);
    res.json({ message: "Operation line deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

/* ═══════════════════════════════════════════════════════════════════════════════
   VALIDATE OPERATION  —  marks done + updates stock_levels + stock_ledger
═══════════════════════════════════════════════════════════════════════════════ */

app.patch("/api/operations/:id/validate", verifyToken, async (req, res) => {
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();

    const [ops] = await conn.query("SELECT * FROM operations WHERE id=?", [req.params.id]);
    if (ops.length === 0) { await conn.rollback(); conn.release(); return res.status(404).json({ message: "Operation not found" }); }

    const op = ops[0];
    if (op.status === "done") { await conn.rollback(); conn.release(); return res.status(400).json({ message: "Already validated" }); }
    if (op.status === "cancelled") { await conn.rollback(); conn.release(); return res.status(400).json({ message: "Cannot validate a cancelled operation" }); }

    const [lines] = await conn.query("SELECT * FROM operation_lines WHERE operation_id=?", [req.params.id]);
    if (lines.length === 0) { await conn.rollback(); conn.release(); return res.status(400).json({ message: "No lines to validate" }); }

    for (const line of lines) {
      const qty = Number(line.qty_done) || Number(line.qty_expected);
      if (qty <= 0) continue;

      if (op.type === "receipt" && op.to_warehouse_id) {
        await conn.query(`
          INSERT INTO stock_levels (product_id, warehouse_id, qty_on_hand)
          VALUES (?,?,?) ON DUPLICATE KEY UPDATE qty_on_hand = qty_on_hand + ?
        `, [line.product_id, op.to_warehouse_id, qty, qty]);

        await conn.query(
          "INSERT INTO stock_ledger (product_id, warehouse_id, qty_change, type, operation_id) VALUES (?,?,?,?,?)",
          [line.product_id, op.to_warehouse_id, qty, "receipt", op.id]
        );

      } else if (op.type === "delivery" && op.from_warehouse_id) {
        await conn.query(`
          INSERT INTO stock_levels (product_id, warehouse_id, qty_on_hand)
          VALUES (?,?,?) ON DUPLICATE KEY UPDATE qty_on_hand = qty_on_hand + ?
        `, [line.product_id, op.from_warehouse_id, -qty, -qty]);

        await conn.query(
          "INSERT INTO stock_ledger (product_id, warehouse_id, qty_change, type, operation_id) VALUES (?,?,?,?,?)",
          [line.product_id, op.from_warehouse_id, -qty, "delivery", op.id]
        );

      } else if (op.type === "internal" && op.from_warehouse_id && op.to_warehouse_id) {
        // subtract from source
        await conn.query(`
          INSERT INTO stock_levels (product_id, warehouse_id, qty_on_hand)
          VALUES (?,?,?) ON DUPLICATE KEY UPDATE qty_on_hand = qty_on_hand + ?
        `, [line.product_id, op.from_warehouse_id, -qty, -qty]);

        // add to destination
        await conn.query(`
          INSERT INTO stock_levels (product_id, warehouse_id, qty_on_hand)
          VALUES (?,?,?) ON DUPLICATE KEY UPDATE qty_on_hand = qty_on_hand + ?
        `, [line.product_id, op.to_warehouse_id, qty, qty]);

        await conn.query(
          "INSERT INTO stock_ledger (product_id, warehouse_id, qty_change, type, operation_id) VALUES (?,?,?,?,?)",
          [line.product_id, op.from_warehouse_id, -qty, "transfer_out", op.id]
        );
        await conn.query(
          "INSERT INTO stock_ledger (product_id, warehouse_id, qty_change, type, operation_id) VALUES (?,?,?,?,?)",
          [line.product_id, op.to_warehouse_id, qty, "transfer_in", op.id]
        );
      }
    }

    await conn.query("UPDATE operations SET status='done' WHERE id=?", [req.params.id]);
    await conn.commit();
    conn.release();

    res.json({ message: "Operation validated — stock updated" });
  } catch (err) {
    await conn.rollback();
    conn.release();
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// ── Cancel operation ──────────────────────────────────────────────────────────
app.patch("/api/operations/:id/cancel", verifyToken, async (req, res) => {
  try {
    const [ops] = await db.query("SELECT status FROM operations WHERE id=?", [req.params.id]);
    if (ops.length === 0) return res.status(404).json({ message: "Operation not found" });
    if (ops[0].status === "done") return res.status(400).json({ message: "Cannot cancel a validated operation" });

    await db.query("UPDATE operations SET status='cancelled' WHERE id=?", [req.params.id]);
    res.json({ message: "Operation cancelled" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

/* ═══════════════════════════════════════════════════════════════════════════════
   DASHBOARD STATS  —  /api/dashboard/stats
═══════════════════════════════════════════════════════════════════════════════ */

app.get("/api/dashboard/stats", verifyToken, async (req, res) => {
  try {
    const [[{ totalProducts }]] = await db.query("SELECT COUNT(*) AS totalProducts FROM products WHERE is_active=1");
    const [[{ totalWarehouses }]] = await db.query("SELECT COUNT(*) AS totalWarehouses FROM warehouses WHERE is_active=1");
    const [[{ totalSuppliers }]] = await db.query("SELECT COUNT(*) AS totalSuppliers FROM suppliers WHERE is_active=1");
    const [[{ totalCategories }]] = await db.query("SELECT COUNT(*) AS totalCategories FROM categories");
    const [[{ pendingOps }]] = await db.query("SELECT COUNT(*) AS pendingOps FROM operations WHERE status='draft'");
    const [[{ lowStock }]] = await db.query(`
      SELECT COUNT(*) AS lowStock
      FROM stock_levels s
      JOIN products p ON p.id = s.product_id
      WHERE s.qty_on_hand <= p.reorder_min_qty AND p.is_active = 1
    `);

    res.json({ totalProducts, totalWarehouses, totalSuppliers, totalCategories, pendingOps, lowStock });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

/* ═══════════════════════════════════════════════════════════════════════════════
   GLOBAL ERROR HANDLER
═══════════════════════════════════════════════════════════════════════════════ */

app.use((err, req, res, next) => {
  console.error("Unhandled error:", err);
  res.status(500).json({ message: "Internal server error" });
});

/* ═══════════════════════════════════════════════════════════════════════════════
   START SERVER
═══════════════════════════════════════════════════════════════════════════════ */

app.listen(PORT, () => {
  console.log(`CoreInventory API running on http://localhost:${PORT}`);
});