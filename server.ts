import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database("hotel.db");

// Database initialization
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT UNIQUE,
    password TEXT,
    role TEXT -- 'ega' or 'kassir'
  );

  CREATE TABLE IF NOT EXISTS rooms (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    room_number TEXT UNIQUE,
    price REAL,
    status TEXT DEFAULT 'active'
  );

  CREATE TABLE IF NOT EXISTS customers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    room_id INTEGER,
    name TEXT,
    phone TEXT,
    arrival_date TEXT,
    kitchen_debt REAL DEFAULT 0,
    last_modified_by TEXT,
    FOREIGN KEY(room_id) REFERENCES rooms(id)
  );

  CREATE TABLE IF NOT EXISTS payments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    customer_id INTEGER,
    amount REAL,
    type TEXT, -- 'room' or 'kitchen'
    date TEXT,
    recorded_by TEXT,
    FOREIGN KEY(customer_id) REFERENCES customers(id)
  );

  CREATE TABLE IF NOT EXISTS employees (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    phone TEXT,
    start_date TEXT,
    salary REAL,
    status TEXT DEFAULT 'active', -- 'active' or 'resigned'
    last_modified_by TEXT
  );

  CREATE TABLE IF NOT EXISTS history (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    room_number TEXT,
    customer_name TEXT,
    phone TEXT,
    arrival_date TEXT,
    departure_date TEXT,
    total_paid REAL,
    recorded_by TEXT
  );

  CREATE TABLE IF NOT EXISTS audit_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    action TEXT,
    table_name TEXT,
    record_id INTEGER,
    user_name TEXT,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`);

// Initial data if empty
const userCount = db.prepare("SELECT count(*) as count FROM users").get() as { count: number };
if (userCount.count === 0) {
  db.prepare("INSERT INTO users (name, password, role) VALUES (?, ?, ?)").run("Admin", "1234", "ega");
  db.prepare("INSERT INTO users (name, password, role) VALUES (?, ?, ?)").run("Kassir1", "1111", "kassir");
}

const roomCount = db.prepare("SELECT count(*) as count FROM rooms").get() as { count: number };
if (roomCount.count === 0) {
  for (let i = 1; i <= 49; i++) {
    db.prepare("INSERT INTO rooms (room_number, price) VALUES (?, ?)").run(`Xona ${i}`, 200000);
  }
}

async function startServer() {
  const app = express();
  app.use(express.json());

  // --- API Routes ---

  // Auth
  app.post("/api/login", (req, res) => {
    const { name, password } = req.body;
    const user = db.prepare("SELECT * FROM users WHERE name = ? AND password = ?").get(name, password) as any;
    if (user) {
      res.json({ success: true, user: { name: user.name, role: user.role } });
    } else {
      res.status(401).json({ success: false, message: "Ism yoki parol xato" });
    }
  });

  // Users (Ega only)
  app.get("/api/users", (req, res) => {
    const users = db.prepare("SELECT id, name, password, role FROM users").all();
    res.json(users);
  });

  app.post("/api/users", (req, res) => {
    const { name, password, role, adminName } = req.body;
    const result = db.prepare("INSERT INTO users (name, password, role) VALUES (?, ?, ?)").run(name, password, role);
    db.prepare("INSERT INTO audit_logs (action, table_name, record_id, user_name) VALUES (?, ?, ?, ?)")
      .run("CREATE", "users", result.lastInsertRowid, adminName);
    res.json({ success: true });
  });

  app.put("/api/users/:id", (req, res) => {
    const { id } = req.params;
    const { name, password, role, adminName } = req.body;
    db.prepare("UPDATE users SET name = ?, password = ?, role = ? WHERE id = ?").run(name, password, role, id);
    db.prepare("INSERT INTO audit_logs (action, table_name, record_id, user_name) VALUES (?, ?, ?, ?)")
      .run("UPDATE", "users", id, adminName);
    res.json({ success: true });
  });

  // Rooms
  app.get("/api/rooms", (req, res) => {
    const rooms = db.prepare(`
      SELECT r.*, 
      (SELECT count(*) FROM customers c WHERE c.room_id = r.id) as customer_count
      FROM rooms r
    `).all();
    res.json(rooms);
  });

  app.post("/api/rooms", (req, res) => {
    const { room_number, price, adminName } = req.body;
    const result = db.prepare("INSERT INTO rooms (room_number, price) VALUES (?, ?)").run(room_number, price);
    db.prepare("INSERT INTO audit_logs (action, table_name, record_id, user_name) VALUES (?, ?, ?, ?)")
      .run("CREATE", "rooms", result.lastInsertRowid, adminName);
    res.json({ success: true });
  });

  app.put("/api/rooms/:id", (req, res) => {
    const { id } = req.params;
    const { room_number, price, adminName } = req.body;
    db.prepare("UPDATE rooms SET room_number = ?, price = ? WHERE id = ?").run(room_number, price, id);
    db.prepare("INSERT INTO audit_logs (action, table_name, record_id, user_name) VALUES (?, ?, ?, ?)")
      .run("UPDATE", "rooms", id, adminName);
    res.json({ success: true });
  });

  // Customers
  app.get("/api/customers", (req, res) => {
    const customers = db.prepare(`
      SELECT c.*, r.room_number, r.price as room_price
      FROM customers c
      JOIN rooms r ON c.room_id = r.id
    `).all();
    res.json(customers);
  });

  app.get("/api/rooms/:id/customers", (req, res) => {
    const customers = db.prepare(`
      SELECT c.*, r.room_number, r.price as room_price
      FROM customers c
      JOIN rooms r ON c.room_id = r.id
      WHERE c.room_id = ?
    `).all(req.params.id);
    res.json(customers);
  });

  app.post("/api/customers", (req, res) => {
    const { room_id, name, phone, arrival_date, adminName } = req.body;
    const result = db.prepare("INSERT INTO customers (room_id, name, phone, arrival_date, last_modified_by) VALUES (?, ?, ?, ?, ?)")
      .run(room_id, name, phone, arrival_date, adminName);
    db.prepare("INSERT INTO audit_logs (action, table_name, record_id, user_name) VALUES (?, ?, ?, ?)")
      .run("CREATE", "customers", result.lastInsertRowid, adminName);
    res.json({ success: true });
  });

  app.put("/api/customers/:id", (req, res) => {
    const { id } = req.params;
    const { name, phone, kitchen_debt, adminName } = req.body;
    db.prepare("UPDATE customers SET name = ?, phone = ?, kitchen_debt = ?, last_modified_by = ? WHERE id = ?")
      .run(name, phone, kitchen_debt, adminName, id);
    db.prepare("INSERT INTO audit_logs (action, table_name, record_id, user_name) VALUES (?, ?, ?, ?)")
      .run("UPDATE", "customers", id, adminName);
    res.json({ success: true });
  });

  // Payments
  app.get("/api/customers/:id/payments", (req, res) => {
    const payments = db.prepare("SELECT * FROM payments WHERE customer_id = ? ORDER BY date DESC").all(req.params.id);
    res.json(payments);
  });

  app.post("/api/payments", (req, res) => {
    const { customer_id, amount, type, date, adminName } = req.body;
    const result = db.prepare("INSERT INTO payments (customer_id, amount, type, date, recorded_by) VALUES (?, ?, ?, ?, ?)")
      .run(customer_id, amount, type, date, adminName);
    db.prepare("INSERT INTO audit_logs (action, table_name, record_id, user_name) VALUES (?, ?, ?, ?)")
      .run("CREATE", "payments", result.lastInsertRowid, adminName);
    res.json({ success: true });
  });

  // Checkout (Move to History)
  app.post("/api/customers/:id/checkout", (req, res) => {
    const { id } = req.params;
    const { departure_date, total_paid, adminName } = req.body;
    
    const customer = db.prepare(`
      SELECT c.*, r.room_number 
      FROM customers c 
      JOIN rooms r ON c.room_id = r.id 
      WHERE c.id = ?
    `).get(id) as any;

    if (customer) {
      db.prepare(`
        INSERT INTO history (room_number, customer_name, phone, arrival_date, departure_date, total_paid, recorded_by)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `).run(customer.room_number, customer.name, customer.phone, customer.arrival_date, departure_date, total_paid, adminName);
      
      db.prepare("DELETE FROM payments WHERE customer_id = ?").run(id);
      db.prepare("DELETE FROM customers WHERE id = ?").run(id);
      
      db.prepare("INSERT INTO audit_logs (action, table_name, record_id, user_name) VALUES (?, ?, ?, ?)")
        .run("CHECKOUT", "customers", id, adminName);
    }
    res.json({ success: true });
  });

  // Employees
  app.get("/api/employees", (req, res) => {
    const employees = db.prepare("SELECT * FROM employees").all();
    res.json(employees);
  });

  app.post("/api/employees", (req, res) => {
    const { name, phone, start_date, salary, adminName } = req.body;
    const result = db.prepare("INSERT INTO employees (name, phone, start_date, salary, last_modified_by) VALUES (?, ?, ?, ?, ?)")
      .run(name, phone, start_date, salary, adminName);
    db.prepare("INSERT INTO audit_logs (action, table_name, record_id, user_name) VALUES (?, ?, ?, ?)")
      .run("CREATE", "employees", result.lastInsertRowid, adminName);
    res.json({ success: true });
  });

  app.put("/api/employees/:id", (req, res) => {
    const { id } = req.params;
    const { name, phone, start_date, salary, status, adminName } = req.body;
    db.prepare("UPDATE employees SET name = ?, phone = ?, start_date = ?, salary = ?, status = ?, last_modified_by = ? WHERE id = ?")
      .run(name, phone, start_date, salary, status, adminName, id);
    db.prepare("INSERT INTO audit_logs (action, table_name, record_id, user_name) VALUES (?, ?, ?, ?)")
      .run("UPDATE", "employees", id, adminName);
    res.json({ success: true });
  });

  // History
  app.get("/api/history", (req, res) => {
    const history = db.prepare("SELECT * FROM history ORDER BY departure_date DESC").all();
    res.json(history);
  });

  // Reports (Simplified daily summary)
  app.get("/api/reports", (req, res) => {
    const reports = db.prepare(`
      SELECT 
        date(date) as day,
        SUM(CASE WHEN type = 'room' THEN amount ELSE 0 END) as room_income,
        SUM(CASE WHEN type = 'kitchen' THEN amount ELSE 0 END) as kitchen_income,
        SUM(amount) as total_income
      FROM payments
      GROUP BY day
      UNION
      SELECT 
        date(departure_date) as day,
        0, 0, SUM(total_paid)
      FROM history
      GROUP BY day
    `).all();
    res.json(reports);
  });

  // Audit Logs
  app.get("/api/audit", (req, res) => {
    const logs = db.prepare("SELECT * FROM audit_logs ORDER BY timestamp DESC LIMIT 100").all();
    res.json(logs);
  });

  // Vite setup
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  const PORT = 3000;
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
