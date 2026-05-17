import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";

const db = new Database("app.db");

// Optimize SQLite database configuration
db.pragma('journal_mode = WAL');     // Write-Ahead Logging for better concurrency
db.pragma('synchronous = NORMAL');   // Safe with WAL, faster than FULL
db.pragma('cache_size = -20000');    // Increase cache size to ~20MB
db.pragma('temp_store = MEMORY');    // Store temp tables and indices in RAM
db.pragma('foreign_keys = ON');      // Enforce foreign key constraints

// Initialize database schema
db.exec(`
  CREATE TABLE IF NOT EXISTS restaurants (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    description TEXT,
    image_url TEXT,
    delivery_fee REAL DEFAULT 0,
    rating REAL DEFAULT 5.0
  );

  CREATE TABLE IF NOT EXISTS categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    image_url TEXT
  );

  CREATE TABLE IF NOT EXISTS zones (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    price REAL
  );

  CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT
  );

  CREATE TABLE IF NOT EXISTS menu_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    description TEXT,
    price REAL,
    image_url TEXT,
    category TEXT DEFAULT 'الوجبات الرئيسية',
    available BOOLEAN DEFAULT 1,
    restaurant_id INTEGER REFERENCES restaurants(id)
  );

  CREATE TABLE IF NOT EXISTS orders (
    id TEXT PRIMARY KEY,
    customer_name TEXT,
    address TEXT,
    lat REAL,
    lng REAL,
    status TEXT,
    total REAL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS order_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id TEXT,
    menu_item_id INTEGER,
    quantity INTEGER,
    price REAL,
    FOREIGN KEY(order_id) REFERENCES orders(id),
    FOREIGN KEY(menu_item_id) REFERENCES menu_items(id)
  );

  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    name TEXT,
    email TEXT UNIQUE,
    role TEXT DEFAULT 'client',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS drivers (
    id TEXT PRIMARY KEY,
    name TEXT,
    is_online BOOLEAN DEFAULT 0,
    lat REAL,
    lng REAL,
    last_updated DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(id) REFERENCES users(id)
  );

  INSERT OR IGNORE INTO users (id, name, email, role) VALUES ('admin-1', 'Admin User', 'admin@quickbite.com', 'admin');
  INSERT OR IGNORE INTO users (id, name, email, role) VALUES ('driver-1', 'Dave Driver', 'driver@quickbite.com', 'driver');
  INSERT OR IGNORE INTO users (id, name, email, role) VALUES ('client-1', 'Jane Client', 'client@quickbite.com', 'client');

  INSERT OR IGNORE INTO drivers (id, name, is_online, lat, lng) VALUES ('driver-1', 'Dave Driver', 0, 30.044, 31.235);

`);

  // Migrations for schema updates
  try { db.exec("ALTER TABLE orders ADD COLUMN is_custom BOOLEAN DEFAULT 0"); } catch(e) {}
  try { db.exec("ALTER TABLE orders ADD COLUMN custom_details TEXT"); } catch(e) {}
  try { db.exec("ALTER TABLE menu_items ADD COLUMN restaurant_id INTEGER REFERENCES restaurants(id)"); } catch(e) {}
  try { db.exec("ALTER TABLE orders ADD COLUMN assigned_driver_id TEXT REFERENCES drivers(id)"); } catch(e) {}
  try { db.exec("ALTER TABLE orders ADD COLUMN is_accepted BOOLEAN DEFAULT 0"); } catch(e) {}
  try { db.exec("ALTER TABLE orders ADD COLUMN updated_at DATETIME DEFAULT CURRENT_TIMESTAMP"); } catch(e) {}
  try { db.exec("ALTER TABLE orders ADD COLUMN cancelled_at DATETIME"); } catch(e) {}
  try { db.exec("ALTER TABLE users ADD COLUMN phone TEXT"); } catch(e) {}
  try { db.exec("ALTER TABLE users ADD COLUMN address TEXT"); } catch(e) {}
  try { db.exec("ALTER TABLE restaurants ADD COLUMN is_featured BOOLEAN DEFAULT 0"); } catch(e) {}
  try { db.exec("ALTER TABLE restaurants ADD COLUMN category_id INTEGER REFERENCES categories(id)"); } catch(e) {}
  try { db.exec("ALTER TABLE orders ADD COLUMN zone_id INTEGER REFERENCES zones(id)"); } catch(e) {}
  try { db.exec("ALTER TABLE drivers ADD COLUMN phone TEXT"); } catch(e) {}
  try { db.exec("ALTER TABLE drivers ADD COLUMN vehicle TEXT"); } catch(e) {}

  try { db.exec("ALTER TABLE orders ADD COLUMN user_id TEXT REFERENCES users(id)"); } catch(e) {}
    db.exec(`
      CREATE TABLE IF NOT EXISTS notifications (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        order_id TEXT,
        title TEXT,
        message TEXT,
        time DATETIME DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS messages (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        order_id TEXT,
        sender TEXT,
        text TEXT,
        time DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(order_id) REFERENCES orders(id)
      );

      -- Insert default settings if empty
      INSERT OR IGNORE INTO settings (key, value) VALUES ('brand_name', 'QuickBite Delivery');
      INSERT OR IGNORE INTO settings (key, value) VALUES ('brand_color', '#84cc16');
      INSERT OR IGNORE INTO settings (key, value) VALUES ('brand_logo', 'https://cdn-icons-png.flaticon.com/512/3448/3448555.png');
      INSERT OR IGNORE INTO settings (key, value) VALUES ('delivery_fee_type', 'fixed'); -- fixed or calculated
      INSERT OR IGNORE INTO settings (key, value) VALUES ('delivery_fee', '15.00');
      INSERT OR IGNORE INTO settings (key, value) VALUES ('banner_image_1', 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1200&q=80');
      INSERT OR IGNORE INTO settings (key, value) VALUES ('banner_image_2', 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=1200&q=80');
      INSERT OR IGNORE INTO settings (key, value) VALUES ('banner_image_3', 'https://images.unsplash.com/photo-1493770348161-369560ae357d?auto=format&fit=crop&w=1200&q=80');
      INSERT OR IGNORE INTO settings (key, value) VALUES ('banner_link_1', 'home');
      INSERT OR IGNORE INTO settings (key, value) VALUES ('banner_link_2', 'custom');
      INSERT OR IGNORE INTO settings (key, value) VALUES ('banner_link_3', 'home');

      -- Performance Indices
      CREATE INDEX IF NOT EXISTS idx_orders_user_id ON orders(user_id);
      CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
      CREATE INDEX IF NOT EXISTS idx_orders_assigned_driver_status ON orders(assigned_driver_id, status);
      CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON order_items(order_id);
      CREATE INDEX IF NOT EXISTS idx_menu_items_restaurant_id ON menu_items(restaurant_id);
      CREATE INDEX IF NOT EXISTS idx_notifications_order_id ON notifications(order_id);
      CREATE INDEX IF NOT EXISTS idx_messages_order_id ON messages(order_id);
      CREATE INDEX IF NOT EXISTS idx_drivers_is_online ON drivers(is_online);
    `);

// Insert default categories if empty
const countCat = db.prepare("SELECT COUNT(*) AS count FROM categories").get() as { count: number };
if (countCat.count === 0) {
    const insertCat = db.prepare("INSERT INTO categories (name, image_url) VALUES (?, ?)");
    insertCat.run("بيتزا", "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=100&q=80");
    insertCat.run("برجر", "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=100&q=80");
    insertCat.run("شاورما", "https://images.unsplash.com/photo-1529006557810-274b9b2fc783?auto=format&fit=crop&w=100&q=80");
    insertCat.run("حلويات", "https://images.unsplash.com/photo-1551024506-0bccd828d307?auto=format&fit=crop&w=100&q=80");
}

// Insert default zones if empty
const countZones = db.prepare("SELECT COUNT(*) AS count FROM zones").get() as { count: number };
if (countZones.count === 0) {
    const insertZone = db.prepare("INSERT INTO zones (name, price) VALUES (?, ?)");
    insertZone.run("وسط المدينة", 15);
    insertZone.run("الحي الأول", 20);
    insertZone.run("الحي الثاني", 25);
    insertZone.run("المنطقة الصناعية", 35);
}

// Insert some default menus and restaurants if empty
const countRes = db.prepare("SELECT COUNT(*) AS count FROM restaurants").get() as { count: number };
if (countRes.count === 0) {
  const insertRes = db.prepare("INSERT INTO restaurants (name, description, image_url, delivery_fee, rating) VALUES (?, ?, ?, ?, ?)");
  insertRes.run("Burger King", "Best burgers in town", "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=500&q=60", 10.0, 4.5);
  insertRes.run("Pizza Hut", "Delicious hand-tossed pizzas", "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=500&q=60", 15.0, 4.2);
}

const countMenu = db.prepare("SELECT COUNT(*) AS count FROM menu_items").get() as { count: number };
if (countMenu.count === 0) {
  let r1 = db.prepare("SELECT id FROM restaurants WHERE name = 'Burger King'").get() as any;
  let r2 = db.prepare("SELECT id FROM restaurants WHERE name = 'Pizza Hut'").get() as any;
  const ins = db.prepare("INSERT INTO menu_items (name, description, price, image_url, restaurant_id) VALUES (?, ?, ?, ?, ?)");
  if (r1) {
    ins.run("Classic Burger", "Juicy beef patty with lettuce, tomato, and cheese", 12.99, "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=500&q=60", r1.id);
  }
  if (r2) {
    ins.run("Margherita Pizza", "Fresh mozzarella, tomato sauce, and basil", 14.99, "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=500&q=60", r2.id);
  }
  const defaultResId = r1 ? r1.id : (r2 ? r2.id : null);
  ins.run("Caesar Salad", "Crisp romaine, parmesan, croutons, and Caesar dressing", 9.99, "https://images.unsplash.com/photo-1550304943-4f24f54ddde9?auto=format&fit=crop&w=500&q=60", defaultResId);
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // === API ROUTES ===

  // SETTINGS
  app.get("/api/settings", (req, res) => {
    const rows = db.prepare("SELECT key, value FROM settings").all() as { key: string, value: string }[];
    const settings = rows.reduce((acc, row) => ({ ...acc, [row.key]: row.value }), {});
    res.json(settings);
  });

  app.post("/api/settings", (req, res) => {
    const updates = req.body;
    const stmt = db.prepare("INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value=excluded.value");
    
    db.transaction(() => {
      for (const [key, value] of Object.entries(updates)) {
        stmt.run(key, String(value));
      }
    })();
    res.json({ success: true });
  });

  // RESTAURANTS
  app.get("/api/restaurants", (req, res) => {
    const items = db.prepare("SELECT * FROM restaurants").all();
    res.json(items);
  });

  app.post("/api/restaurants", (req, res) => {
    const { name, description, image_url, delivery_fee, category_id } = req.body;
    const info = db.prepare("INSERT INTO restaurants (name, description, image_url, delivery_fee, category_id) VALUES (?, ?, ?, ?, ?)")
      .run(name, description, image_url, delivery_fee || 0, category_id || null);
    res.json({ id: info.lastInsertRowid });
  });

  app.put("/api/restaurants/:id", (req, res) => {
    const { name, description, image_url, delivery_fee, category_id } = req.body;
    db.prepare("UPDATE restaurants SET name=?, description=?, image_url=?, delivery_fee=?, category_id=? WHERE id=?")
      .run(name, description, image_url, delivery_fee, category_id || null, req.params.id);
    res.json({ success: true });
  });

  app.delete("/api/restaurants/:id", (req, res) => {
    db.prepare("DELETE FROM restaurants WHERE id=?").run(req.params.id);
    db.prepare("DELETE FROM menu_items WHERE restaurant_id=?").run(req.params.id);
    res.json({ success: true });
  });

  // CATEGORIES
  app.get("/api/categories", (req, res) => {
    const items = db.prepare("SELECT * FROM categories").all();
    res.json(items);
  });

  app.post("/api/categories", (req, res) => {
    const { name, image_url } = req.body;
    const info = db.prepare("INSERT INTO categories (name, image_url) VALUES (?, ?)")
      .run(name, image_url);
    res.json({ id: info.lastInsertRowid });
  });

  app.put("/api/categories/:id", (req, res) => {
    const { name, image_url } = req.body;
    db.prepare("UPDATE categories SET name=?, image_url=? WHERE id=?")
      .run(name, image_url, req.params.id);
    res.json({ success: true });
  });

  app.delete("/api/categories/:id", (req, res) => {
    db.prepare("DELETE FROM categories WHERE id=?").run(req.params.id);
    // Unset category_id for restaurants in this category
    db.prepare("UPDATE restaurants SET category_id = NULL WHERE category_id = ?").run(req.params.id);
    res.json({ success: true });
  });

  // ZONES
  app.get("/api/zones", (req, res) => {
    const items = db.prepare("SELECT * FROM zones").all();
    res.json(items);
  });

  app.post("/api/zones", (req, res) => {
    const { name, price } = req.body;
    const info = db.prepare("INSERT INTO zones (name, price) VALUES (?, ?)")
      .run(name, price);
    res.json({ id: info.lastInsertRowid });
  });

  app.put("/api/zones/:id", (req, res) => {
    const { name, price } = req.body;
    db.prepare("UPDATE zones SET name=?, price=? WHERE id=?")
      .run(name, price, req.params.id);
    res.json({ success: true });
  });

  app.delete("/api/zones/:id", (req, res) => {
    db.prepare("DELETE FROM zones WHERE id=?").run(req.params.id);
    res.json({ success: true });
  });

  // MENU
  app.get("/api/menu", (req, res) => {
    const items = db.prepare("SELECT * FROM menu_items").all();
    res.json(items);
  });

  app.post("/api/menu", (req, res) => {
    const { name, description, price, image_url, restaurant_id } = req.body;
    const info = db.prepare("INSERT INTO menu_items (name, description, price, image_url, restaurant_id) VALUES (?, ?, ?, ?, ?)")
      .run(name, description, price, image_url, restaurant_id || null);
    res.json({ id: info.lastInsertRowid });
  });
  
  app.put("/api/menu/:id", (req, res) => {
    const { name, description, price, image_url, available, restaurant_id } = req.body;
    db.prepare("UPDATE menu_items SET name=?, description=?, price=?, image_url=?, available=?, restaurant_id=? WHERE id=?")
      .run(name, description, price, image_url, available ? 1 : 0, restaurant_id || null, req.params.id);
    res.json({ success: true });
  });

  app.delete("/api/menu/:id", (req, res) => {
    db.prepare("DELETE FROM menu_items WHERE id=?").run(req.params.id);
    res.json({ success: true });
  });

  // USERS
  app.get("/api/users", (req, res) => {
    const users = db.prepare("SELECT * FROM users").all();
    res.json(users);
  });

  app.delete("/api/users/:id", (req, res) => {
    db.prepare("DELETE FROM users WHERE id=?").run(req.params.id);
    db.prepare("DELETE FROM drivers WHERE id=?").run(req.params.id);
    res.json({ success: true });
  });

  app.put("/api/users/:id/role", (req, res) => {
    const { role } = req.body;
    db.prepare("UPDATE users SET role=? WHERE id=?").run(role, req.params.id);
    // If they became a driver, make sure they are in drivers table
    if (role === 'driver') {
      const user = db.prepare("SELECT * FROM users WHERE id=?").get(req.params.id) as any;
      db.prepare("INSERT OR IGNORE INTO drivers (id, name, is_online, lat, lng) VALUES (?, ?, 0, 30.044, 31.235)").run(user.id, user.name);
    }
    res.json({ success: true });
  });

  app.put("/api/users/:id", (req, res) => {
    const { name, phone, address } = req.body;
    db.prepare("UPDATE users SET name=?, phone=?, address=? WHERE id=?")
      .run(name, phone || null, address || null, req.params.id);
    res.json({ success: true });
  });

  function assignOrderToClosestDriver(orderId: string) {
    const order = db.prepare("SELECT lat, lng FROM orders WHERE id=?").get(orderId) as any;
    if (!order) return;

    const drivers = db.prepare("SELECT id, lat, lng FROM drivers WHERE is_online = 1").all() as any[];
    if (drivers.length === 0) return;

    let closestDriver = null;
    let minDistance = Infinity;

    for (const driver of drivers) {
      if (driver.lat && driver.lng) {
        const dist = Math.sqrt(Math.pow(driver.lat - order.lat, 2) + Math.pow(driver.lng - order.lng, 2));
        if (dist < minDistance) {
          minDistance = dist;
          closestDriver = driver.id;
        }
      }
    }

    if (closestDriver) {
      db.prepare("UPDATE orders SET assigned_driver_id=? WHERE id=?").run(closestDriver, orderId);
      return closestDriver;
    }
  }

  // ORDERS
  app.get("/api/orders", (req, res) => {
    const userId = req.query.user_id as string;
    let query = `
      SELECT o.*, d.name as driver_name, z.name as zone_name, z.price as zone_price
      FROM orders o 
      LEFT JOIN drivers d ON o.assigned_driver_id = d.id 
      LEFT JOIN zones z ON o.zone_id = z.id
    `;
    const params = [];
    if (userId) {
      query += ` WHERE o.user_id = ?`;
      params.push(userId);
    }
    query += ` ORDER BY o.created_at DESC`;

    const orders = db.prepare(query).all(...params) as any[];
    const result = orders.map(order => {
      if (!order.is_custom) {
        order.items = db.prepare(`
          SELECT oi.*, mi.name 
          FROM order_items oi 
          JOIN menu_items mi ON oi.menu_item_id = mi.id 
          WHERE oi.order_id = ?
        `).all(order.id);
      }
      return order;
    });
    res.json(result);
  });

  app.get("/api/orders/:id", (req, res) => {
    const order = db.prepare("SELECT * FROM orders WHERE id = ?").get(req.params.id);
    if (!order) return res.status(404).json({ error: "Not found" });
    res.json(order);
  });

  app.post("/api/orders", (req, res) => {
    const { id, customer_name, address, lat, lng, total, items, is_custom, custom_details, zone_id, user_id } = req.body;
    
    // Status depends on whether it's custom. Custom starts with pending_pricing
    const initialStatus = is_custom ? 'pending_pricing' : 'preparing';
    
    let finalTotal = total || 0;
    if (zone_id) {
       const zone = db.prepare("SELECT price FROM zones WHERE id = ?").get(zone_id) as { price: number };
       if (zone) finalTotal += zone.price;
    }

    db.transaction(() => {
      db.prepare("INSERT INTO orders (id, customer_name, address, lat, lng, status, total, is_custom, custom_details, zone_id, user_id, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)")
        .run(id, customer_name, address, lat, lng, initialStatus, finalTotal, is_custom ? 1 : 0, custom_details || null, zone_id || null, user_id || null);
        
      if (items && items.length > 0) {
        const insertItem = db.prepare("INSERT INTO order_items (order_id, menu_item_id, quantity, price) VALUES (?, ?, ?, ?)");
        for (const item of items) {
          insertItem.run(id, item.id, item.quantity, item.price);
        }
      }
    })();

    if (!is_custom) {
      assignOrderToClosestDriver(id);
    }
    
    db.prepare("INSERT INTO notifications (order_id, title, message) VALUES (?, ?, ?)")
      .run(id, 'طلب جديد!', is_custom ? 'طلب مخصوص جديد متاح لتسعيره' : 'يوجد طلب جديد متاح للتحضير والتوصيل');
    
    res.json({ success: true, id });
  });

  app.put("/api/orders/:id", (req, res) => {
    const { status, total } = req.body;
    if (total !== undefined) {
      db.prepare("UPDATE orders SET status=?, total=?, updated_at=CURRENT_TIMESTAMP WHERE id=?").run(status, total, req.params.id);
    } else {
      db.prepare("UPDATE orders SET status=?, updated_at=CURRENT_TIMESTAMP WHERE id=?").run(status, req.params.id);
    }

    // Trigger assignment for custom orders once priced
    const order = db.prepare("SELECT is_custom, assigned_driver_id FROM orders WHERE id=?").get(req.params.id) as any;
    if (order && status === 'preparing' && !order.assigned_driver_id) {
      assignOrderToClosestDriver(req.params.id);
    }

    if (status === 'awaiting_payment') {
      db.prepare("INSERT INTO notifications (order_id, title, message) VALUES (?, ?, ?)")
        .run(req.params.id, 'تم تحديد السعر', 'المندوب حدد تكلفة الطلب المخصوص. يرجى المراجعة والدفع');
    } else if (status === 'preparing') {
      db.prepare("INSERT INTO notifications (order_id, title, message) VALUES (?, ?, ?)")
        .run(req.params.id, 'بدأ التحضير!', 'تم قبول طلبك وهو الآن قيد التجهيز');
    } else if (status === 'on_the_way') {
      db.prepare("INSERT INTO notifications (order_id, title, message) VALUES (?, ?, ?)")
        .run(req.params.id, 'في الطريق', 'المندوب استلم الطلب وهو في طريقه إليك');
    } else if (status === 'five_mins') {
      db.prepare("INSERT INTO notifications (order_id, title, message) VALUES (?, ?, ?)")
        .run(req.params.id, 'على وصول', 'المندوب على بعد ٥ دقائق من موقعك');
    } else if (status === 'arrived') {
      db.prepare("INSERT INTO notifications (order_id, title, message) VALUES (?, ?, ?)")
        .run(req.params.id, 'تم الوصول!', 'المندوب وصل لموقعك الآن');
    } else if (status === 'delivered') {
      db.prepare("INSERT INTO notifications (order_id, title, message) VALUES (?, ?, ?)")
        .run(req.params.id, 'تم التسليم', 'تم تسليم طلبكم بنجاح. بالهناء والشفاء!');
    }

    res.json({ success: true });
  });

  app.post("/api/orders/:id/price", (req, res) => {
    const { price } = req.body;
    db.prepare("UPDATE orders SET total=?, status='awaiting_payment', updated_at=CURRENT_TIMESTAMP WHERE id=?").run(price, req.params.id);
    db.prepare("INSERT INTO notifications (order_id, title, message) VALUES (?, ?, ?)")
      .run(req.params.id, 'تم تحديد السعر', `تم تحديد سعر طلبك المخصوص بقيمة ${price} ج.م`);
    
    res.json({ success: true });
  });

  app.post("/api/orders/:id/cancel", (req, res) => {
    const { force } = req.body || {};
    const order = db.prepare("SELECT created_at, status FROM orders WHERE id=?").get(req.params.id) as any;
    if (!order) return res.status(404).json({ error: "Order not found" });

    if (!force) {
      // Check if within 10 minutes (600 seconds)
      const createdAt = new Date(order.created_at).getTime();
      const now = new Date().getTime();
      const diffSeconds = (now - createdAt) / 1000;

      // Check status - only allow cancel if status is pending_pricing, awaiting_payment, or preparing
      const cancellableStatuses = ['pending_pricing', 'awaiting_payment', 'preparing'];
      
      if (diffSeconds > 600) {
        return res.status(400).json({ error: "لا يمكن إلغاء الطلب بعد مرور ١٠ دقائق" });
      }

      if (!cancellableStatuses.includes(order.status)) {
         return res.status(400).json({ error: "الطلب جاري توصيله بالفعل، لا يمكن الإلغاء" });
      }
    }

    db.prepare("UPDATE orders SET status='cancelled', cancelled_at=CURRENT_TIMESTAMP, updated_at=CURRENT_TIMESTAMP WHERE id=?").run(req.params.id);
    db.prepare("INSERT INTO notifications (order_id, title, message) VALUES (?, ?, ?)")
      .run(req.params.id, 'إلغاء الطلب', 'تم إلغاء طلبك المرجعي');
      
    res.json({ success: true });
  });

  app.put("/api/orders/:id/accept", (req, res) => {
    db.prepare("UPDATE orders SET is_accepted=1 WHERE id=?").run(req.params.id);
    res.json({ success: true });
  });

  app.get("/api/notifications", (req, res) => {
    const orderId = req.query.orderId;
    let query = "SELECT * FROM notifications";
    let params = [];
    
    if (orderId) {
      query += " WHERE order_id = ?";
      params.push(orderId);
    }
    
    query += " ORDER BY time DESC LIMIT 50";
    const items = db.prepare(query).all(params);
    res.json(items);
  });

  // MESSAGES
  app.get("/api/messages/:orderId", (req, res) => {
    const messages = db.prepare("SELECT * FROM messages WHERE order_id = ? ORDER BY time ASC").all(req.params.orderId);
    res.json(messages);
  });

  app.post("/api/messages/:orderId", (req, res) => {
    const { sender, text } = req.body;
    db.prepare("INSERT INTO messages (order_id, sender, text) VALUES (?, ?, ?)")
      .run(req.params.orderId, sender, text);
      
    // Create a notification for the message
    const title = sender === 'client' ? 'رسالة من العميل' : (sender === 'admin' ? 'رسالة من الإدارة' : 'رسالة من المندوب');
    db.prepare("INSERT INTO notifications (order_id, title, message) VALUES (?, ?, ?)")
      .run(req.params.orderId, title, text);

    res.json({ success: true });
  });

  // DRIVERS
  app.get("/api/drivers", (req, res) => {
    const drivers = db.prepare("SELECT * FROM drivers").all();
    res.json(drivers);
  });

  app.delete("/api/orders/:id", (req, res) => {
    db.prepare("DELETE FROM orders WHERE id=?").run(req.params.id);
    db.prepare("DELETE FROM order_items WHERE order_id=?").run(req.params.id);
    res.json({ success: true });
  });

  app.get("/api/reports/drivers", (req, res) => {
    const reports = db.prepare(`
      SELECT 
        d.id,
        d.name,
        COUNT(o.id) as total_deliveries,
        COALESCE(SUM(o.total), 0) as total_earnings
      FROM drivers d
      LEFT JOIN orders o ON d.id = o.assigned_driver_id AND o.status = 'delivered'
      GROUP BY d.id
    `).all();
    res.json(reports);
  });

  app.get("/api/admin/stats", (req, res) => {
    const totalOrders = db.prepare("SELECT COUNT(*) as count FROM orders").get() as any;
    const completedOrders = db.prepare("SELECT COUNT(*) as count FROM orders WHERE status='delivered'").get() as any;
    const ongoingOrders = db.prepare("SELECT COUNT(*) as count FROM orders WHERE status NOT IN ('delivered', 'cancelled')").get() as any;
    const cancelledOrders = db.prepare("SELECT COUNT(*) as count FROM orders WHERE status='cancelled'").get() as any;
    const totalEarnings = db.prepare("SELECT SUM(total) as sum FROM orders WHERE status='delivered'").get() as any;
    const activeDrivers = db.prepare("SELECT COUNT(*) as count FROM drivers WHERE is_online=1").get() as any;

    // Daily earnings for charts
    const dailyEarnings = db.prepare(`
       SELECT 
        strftime('%Y-%m-%d', created_at) as date,
        SUM(total) as earnings,
        COUNT(*) as orders
       FROM orders
       WHERE status = 'delivered'
       GROUP BY date
       ORDER BY date DESC
       LIMIT 7
    `).all();

    res.json({
      summary: {
        totalOrders: totalOrders.count,
        completedOrders: completedOrders.count,
        ongoingOrders: ongoingOrders.count,
        cancelledOrders: cancelledOrders.count,
        totalEarnings: totalEarnings.sum || 0,
        activeDrivers: activeDrivers.count
      },
      dailyStats: dailyEarnings.reverse()
    });
  });

  app.get("/api/drivers/:id", (req, res) => {
    const driver = db.prepare("SELECT * FROM drivers WHERE id=?").get(req.params.id);
    res.json(driver);
  });

  app.put("/api/drivers/:id/profile", (req, res) => {
    const { name, phone, vehicle, is_online } = req.body;
    db.prepare("UPDATE drivers SET name=?, phone=?, vehicle=?, is_online=?, last_updated=CURRENT_TIMESTAMP WHERE id=?").run(name, phone, vehicle, is_online ? 1 : 0, req.params.id);
    res.json({ success: true });
  });

  app.put("/api/drivers/:id/status", (req, res) => {
    const { is_online } = req.body;
    db.prepare("UPDATE drivers SET is_online=?, last_updated=CURRENT_TIMESTAMP WHERE id=?").run(is_online ? 1 : 0, req.params.id);
    
    // If turning online, try to assign unassigned orders
    if (is_online) {
      const unassignedOrders = db.prepare("SELECT id FROM orders WHERE assigned_driver_id IS NULL AND (status = 'preparing' OR status = 'pending_pricing')").all() as any[];
      for (const order of unassignedOrders) {
        assignOrderToClosestDriver(order.id);
      }
    }
    
    res.json({ success: true });
  });

  app.put("/api/drivers/:id/location", (req, res) => {
    const { lat, lng } = req.body;
    db.prepare("UPDATE drivers SET lat=?, lng=?, last_updated=CURRENT_TIMESTAMP WHERE id=?").run(lat, lng, req.params.id);
    res.json({ success: true });
  });

  app.get("/api/drivers/:id/stats", (req, res) => {
    const driverId = req.params.id;
    const stats = db.prepare(`
      SELECT 
        COUNT(*) as total_deliveries,
        COALESCE(SUM(total), 0) as total_earnings
      FROM orders 
      WHERE assigned_driver_id = ? AND status = 'delivered'
    `).get(driverId) as any;
    res.json(stats);
  });


  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
