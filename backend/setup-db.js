/**
 * One-time setup script:
 *  1. Adds refresh_token column to users (if missing)
 *  2. Registers a test admin user (test@test.com / password123)
 *  3. Seeds some demo data for categories, warehouses, suppliers, products
 */

require("dotenv").config();
const mysql = require("mysql2/promise");
const bcrypt = require("bcryptjs");

async function main() {
  const db = mysql.createPool({
    host: process.env.DB_HOST || "localhost",
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "root",
    database: process.env.DB_NAME || "inventory_db",
  });

  console.log("🔌 Connected to inventory_db\n");

  // ── 1. Add refresh_token column if missing ─────────────────────────────────
  try {
    const [cols] = await db.query(
      "SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA='inventory_db' AND TABLE_NAME='users' AND COLUMN_NAME='refresh_token'"
    );
    if (cols.length === 0) {
      await db.query("ALTER TABLE users ADD COLUMN refresh_token VARCHAR(500) DEFAULT NULL");
      console.log("✅ Added refresh_token column to users table");
    } else {
      console.log("✅ refresh_token column already exists");
    }
  } catch (err) {
    console.error("❌ Error checking/adding refresh_token column:", err.message);
  }

  // ── 2. Register test admin user ────────────────────────────────────────────
  try {
    const [existing] = await db.query("SELECT id FROM users WHERE email='test@test.com'");
    if (existing.length === 0) {
      const hash = await bcrypt.hash("password123", 10);
      await db.query(
        "INSERT INTO users (email, password_hash, role) VALUES (?,?,?)",
        ["test@test.com", hash, "admin"]
      );
      console.log("✅ Created test user  →  email: test@test.com  |  password: password123  |  role: admin");
    } else {
      console.log("✅ Test user already exists (test@test.com)");
    }
  } catch (err) {
    console.error("❌ Error creating test user:", err.message);
  }

  // ── 3. Seed categories ─────────────────────────────────────────────────────
  const categories = [
    ["Electronics", "Electronic devices and components"],
    ["Furniture", "Office and warehouse furniture"],
    ["Raw Materials", "Metals, plastics, fabrics"],
    ["Packaging", "Boxes, tape, bubble wrap"],
  ];

  for (const [name, desc] of categories) {
    try {
      const [ex] = await db.query("SELECT id FROM categories WHERE name=?", [name]);
      if (ex.length === 0) {
        await db.query("INSERT INTO categories (name, description) VALUES (?,?)", [name, desc]);
        console.log(`✅ Category: ${name}`);
      }
    } catch (err) {
      console.error(`❌ Category "${name}":`, err.message);
    }
  }

  // ── 4. Seed warehouses ─────────────────────────────────────────────────────
  const warehouses = [
    ["Main Warehouse", "123 Industrial Rd, City Center"],
    ["East Wing Storage", "456 East Blvd, Dock Area"],
    ["Cold Storage", "789 Refrigeration Ave"],
  ];

  for (const [name, addr] of warehouses) {
    try {
      const [ex] = await db.query("SELECT id FROM warehouses WHERE name=?", [name]);
      if (ex.length === 0) {
        await db.query("INSERT INTO warehouses (name, address) VALUES (?,?)", [name, addr]);
        console.log(`✅ Warehouse: ${name}`);
      }
    } catch (err) {
      console.error(`❌ Warehouse "${name}":`, err.message);
    }
  }

  // ── 5. Seed suppliers ──────────────────────────────────────────────────────
  const suppliers = [
    ["TechParts Inc.", "John Smith", "john@techparts.com", "+1-555-0101"],
    ["GlobalPack Ltd.", "Sarah Lee", "sarah@globalpack.com", "+1-555-0202"],
    ["MetalWorks Co.", "Mike Chen", "mike@metalworks.com", "+1-555-0303"],
  ];

  for (const [name, contact, email, phone] of suppliers) {
    try {
      const [ex] = await db.query("SELECT id FROM suppliers WHERE name=?", [name]);
      if (ex.length === 0) {
        await db.query("INSERT INTO suppliers (name, contact, email, phone) VALUES (?,?,?,?)", [name, contact, email, phone]);
        console.log(`✅ Supplier: ${name}`);
      }
    } catch (err) {
      console.error(`❌ Supplier "${name}":`, err.message);
    }
  }

  // ── 6. Seed products ───────────────────────────────────────────────────────
  try {
    const [[{ cnt }]] = await db.query("SELECT COUNT(*) as cnt FROM products");
    if (cnt === 0) {
      // get category IDs
      const [cats] = await db.query("SELECT id, name FROM categories ORDER BY id");
      const catMap = {};
      for (const c of cats) catMap[c.name] = c.id;

      const products = [
        ["Laptop Stand", "SKU-001", catMap["Electronics"] || 1, "pcs", 10],
        ["USB-C Hub", "SKU-002", catMap["Electronics"] || 1, "pcs", 25],
        ["LED Monitor 24\"", "SKU-003", catMap["Electronics"] || 1, "pcs", 5],
        ["Office Desk", "SKU-004", catMap["Furniture"] || 2, "pcs", 3],
        ["Ergonomic Chair", "SKU-005", catMap["Furniture"] || 2, "pcs", 5],
        ["Steel Sheets", "SKU-006", catMap["Raw Materials"] || 3, "kg", 100],
        ["Copper Wire", "SKU-007", catMap["Raw Materials"] || 3, "m", 200],
        ["Cardboard Boxes (L)", "SKU-008", catMap["Packaging"] || 4, "pcs", 50],
        ["Bubble Wrap Roll", "SKU-009", catMap["Packaging"] || 4, "m", 30],
        ["Shipping Tape", "SKU-010", catMap["Packaging"] || 4, "pcs", 100],
      ];

      for (const [name, sku, cat_id, uom, reorder] of products) {
        await db.query(
          "INSERT INTO products (name, sku, category_id, unit_of_measure, reorder_min_qty) VALUES (?,?,?,?,?)",
          [name, sku, cat_id, uom, reorder]
        );
        console.log(`✅ Product: ${name} (${sku})`);
      }
    } else {
      console.log(`✅ Products already seeded (${cnt} found)`);
    }
  } catch (err) {
    console.error("❌ Error seeding products:", err.message);
  }

  // ── 7. Seed stock levels ───────────────────────────────────────────────────
  try {
    const [[{ cnt }]] = await db.query("SELECT COUNT(*) as cnt FROM stock_levels");
    if (cnt === 0) {
      const [products] = await db.query("SELECT id, reorder_min_qty FROM products WHERE is_active=1");
      const [whs] = await db.query("SELECT id FROM warehouses WHERE is_active=1");

      for (const p of products) {
        // put stock in the first warehouse
        const qty = Math.floor(Math.random() * 80) + 5;
        await db.query(
          "INSERT INTO stock_levels (product_id, warehouse_id, qty_on_hand) VALUES (?,?,?)",
          [p.id, whs[0].id, qty]
        );
      }
      console.log(`✅ Stock levels seeded for ${products.length} products`);
    } else {
      console.log(`✅ Stock levels already seeded (${cnt} rows)`);
    }
  } catch (err) {
    console.error("❌ Error seeding stock:", err.message);
  }

  console.log("\n🎉 Setup complete! You can now login with:");
  console.log("   Email:    test@test.com");
  console.log("   Password: password123\n");

  await db.end();
  process.exit(0);
}

main().catch(console.error);
