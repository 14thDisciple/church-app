import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { open } from "sqlite";
import sqlite3 from "sqlite3";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";

const PORT = 3000;
const JWT_SECRET = process.env.JWT_SECRET || "super-secret-key-for-dev";

// Initialize SQLite Database
async function initDb() {
  const db = await open({
    filename: "./database.sqlite",
    driver: sqlite3.Database,
  });

  await db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE,
      password TEXT,
      firstName TEXT,
      lastName TEXT,
      role TEXT,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS members (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      firstName TEXT,
      lastName TEXT,
      email TEXT,
      phone TEXT,
      role TEXT,
      status TEXT,
      joinedAt DATETIME,
      gender TEXT,
      occupation TEXT,
      educationalBackground TEXT,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS transactions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      type TEXT,
      amount REAL,
      description TEXT,
      date DATETIME,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS attendance (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      eventName TEXT,
      serviceType TEXT,
      date DATETIME,
      count INTEGER,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS notifications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      userId INTEGER,
      title TEXT,
      message TEXT,
      isRead INTEGER DEFAULT 0,
      type TEXT,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT,
      date DATETIME,
      type TEXT,
      description TEXT,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  try {
    await db.exec(`ALTER TABLE members ADD COLUMN gender TEXT`);
    await db.exec(`ALTER TABLE members ADD COLUMN occupation TEXT`);
    await db.exec(`ALTER TABLE members ADD COLUMN educationalBackground TEXT`);
  } catch(e) {
    // Columns might already exist, ignore error
  }

  // Insert an admin user if not exists
  const adminExists = await db.get("SELECT * FROM users WHERE email = 'admin@example.com'");
  if (!adminExists) {
    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash("password", salt);
    await db.run(
      "INSERT INTO users (email, password, firstName, lastName, role) VALUES (?, ?, ?, ?, ?)",
      ["admin@example.com", hash, "Admin", "User", "Admin"]
    );
  }

  // Insert mock data if empty
  const memberCount = await db.get("SELECT COUNT(*) as count FROM members");
  if (memberCount.count === 0) {
    await db.run("INSERT INTO members (firstName, lastName, email, role, status, joinedAt) VALUES ('John', 'Doe', 'john@example.com', 'Member', 'active', '2023-01-15')");
    await db.run("INSERT INTO members (firstName, lastName, email, role, status, joinedAt) VALUES ('Jane', 'Smith', 'jane@example.com', 'Volunteer', 'active', '2022-11-20')");
    
    await db.run("INSERT INTO transactions (type, amount, description, date) VALUES ('income', 1500, 'Sunday Service Offering', '2023-10-15')");
    await db.run("INSERT INTO transactions (type, amount, description, date) VALUES ('expense', 200, 'Maintenance', '2023-10-16')");

    await db.run("INSERT INTO attendance (eventName, serviceType, date, count) VALUES ('Sunday Service', 'Main', '2023-10-15', 850)");
    await db.run("INSERT INTO attendance (eventName, serviceType, date, count) VALUES ('Youth Group', 'Midweek', '2023-10-18', 120)");
  }

  const notificationCount = await db.get("SELECT COUNT(*) as count FROM notifications");
  if (notificationCount.count === 0) {
    await db.run("INSERT INTO notifications (userId, title, message, type, isRead) VALUES (NULL, 'Upcoming Event: Youth Group Retreat', 'Don''t forget to register for the upcoming youth retreat next weekend.', 'event', 0)");
    await db.run("INSERT INTO notifications (userId, title, message, type, isRead) VALUES (NULL, 'Birthday Reminder', 'It''s John Doe''s birthday tomorrow! Send your wishes.', 'birthday', 0)");
    await db.run("INSERT INTO notifications (userId, title, message, type, isRead) VALUES (NULL, 'System Announcement', 'The CMS portal will undergo maintenance this Friday at 11 PM.', 'announcement', 0)");
  }

  const eventsCount = await db.get("SELECT COUNT(*) as count FROM events");
  if (eventsCount.count === 0) {
    await db.run("INSERT INTO events (title, date, type, description) VALUES ('Sunday Worship Service', '2023-11-05T10:00', 'service', 'Weekly Sunday worship service.')");
    await db.run("INSERT INTO events (title, date, type, description) VALUES ('Youth Bible Study', '2023-11-08T18:30', 'meeting', 'Weekly teenagers bible study sessions.')");
    await db.run("INSERT INTO events (title, date, type, description) VALUES ('Annual Thanksgiving Potluck', '2023-11-23T12:00', 'special', 'Church-wide thanksgiving potluck event. Please bring your favorite dish.')");
  }

  return db;
}

// Auth Middleware
async function authenticateToken(req, res, next) {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) return res.status(401).json({ message: "No token provided" });

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ message: "Invalid token" });
    req.user = user;
    next();
  });
}

async function startServer() {
  const app = express();
  app.use(express.json());

  const db = await initDb();

  // ----- API ROUTES -----

  // Auth
  app.post("/api/auth/login", async (req, res) => {
    const { email, password } = req.body;
    const user = await db.get("SELECT * FROM users WHERE email = ?", [email]);
    
    if (!user) return res.status(401).json({ message: "Invalid credentials" });

    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) return res.status(401).json({ message: "Invalid credentials" });

    const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: "24h" });
    
    res.json({
      token,
      user: {
        id: user.id.toString(),
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role
      }
    });
  });

  app.get("/api/auth/me", authenticateToken, async (req, res) => {
    const user = await db.get("SELECT id, email, firstName, lastName, role FROM users WHERE id = ?", [req.user.id]);
    if (!user) return res.status(404).json({ message: "User not found" });
    
    res.json({
      id: user.id.toString(),
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role
    });
  });

  // Dashboard Stats
  app.get("/api/dashboard", authenticateToken, async (req, res) => {
    const totalMembers = (await db.get("SELECT COUNT(*) as count FROM members")).count;
    const thisMonthIncome = (await db.get("SELECT SUM(amount) as sum FROM transactions WHERE type = 'income'")).sum || 0;
    
    const attendanceRecords = await db.all("SELECT eventName as name, count FROM attendance ORDER BY date DESC LIMIT 5");
    
    res.json({
      stats: {
        members: totalMembers,
        thisMonthIncome: thisMonthIncome,
        events: 12
      },
      attendanceData: attendanceRecords,
      birthdays: [] // In a real app we would query members by date
    });
  });

  // Members
  app.get("/api/members", authenticateToken, async (req, res) => {
    const members = await db.all("SELECT * FROM members ORDER BY lastName, firstName");
    res.json(members);
  });

  app.post("/api/members", authenticateToken, async (req, res) => {
    const { firstName, lastName, email, phone, role, status, joinedAt, gender, occupation, educationalBackground } = req.body;
    
    if (!firstName || !lastName || !email) {
      return res.status(400).json({ message: "First name, last name, and email are required" });
    }

    try {
      const result = await db.run(
        "INSERT INTO members (firstName, lastName, email, phone, role, status, joinedAt, gender, occupation, educationalBackground) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
        [firstName, lastName, email, phone, role || 'Member', status || 'active', joinedAt, gender, occupation, educationalBackground]
      );
      
      const newMember = await db.get("SELECT * FROM members WHERE id = ?", [result.lastID]);
      res.status(201).json(newMember);
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: "Failed to create member" });
    }
  });

  // Finances
  app.get("/api/finances", authenticateToken, async (req, res) => {
    const transactions = await db.all("SELECT * FROM transactions ORDER BY date DESC");
    res.json(transactions);
  });

  app.post("/api/finances", authenticateToken, async (req, res) => {
    const { type, amount, description, date } = req.body;
    if (!type || !amount || !description || !date) {
      return res.status(400).json({ message: "Missing required fields" });
    }
    
    try {
      const result = await db.run(
        "INSERT INTO transactions (type, amount, description, date) VALUES (?, ?, ?, ?)",
        [type, amount, description, date]
      );
      
      const newTransaction = await db.get("SELECT * FROM transactions WHERE id = ?", [result.lastID]);
      res.status(201).json(newTransaction);
    } catch (error) {
      res.status(500).json({ message: "Failed to create transaction" });
    }
  });

  // Notifications
  app.get("/api/notifications", authenticateToken, async (req, res) => {
    const notifications = await db.all("SELECT * FROM notifications WHERE userId = ? OR userId IS NULL ORDER BY createdAt DESC", [req.user.id]);
    res.json(notifications);
  });

  app.put("/api/notifications/:id/read", authenticateToken, async (req, res) => {
    try {
      await db.run("UPDATE notifications SET isRead = 1 WHERE id = ? AND (userId = ? OR userId IS NULL)", [req.params.id, req.user.id]);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ message: "Failed to update notification" });
    }
  });

  // Events
  app.get("/api/events", authenticateToken, async (req, res) => {
    try {
      const events = await db.all("SELECT * FROM events ORDER BY date ASC");
      res.json(events);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch events" });
    }
  });

  app.post("/api/events", authenticateToken, async (req, res) => {
    const { title, date, type, description } = req.body;
    if (!title || !date || !type) {
      return res.status(400).json({ message: "Title, date, and type are required" });
    }

    try {
      const result = await db.run(
        "INSERT INTO events (title, date, type, description) VALUES (?, ?, ?, ?)",
        [title, date, type, description]
      );
      const newEvent = await db.get("SELECT * FROM events WHERE id = ?", [result.lastID]);
      res.status(201).json(newEvent);
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: "Failed to create event" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Production serving
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(\`Server running on http://localhost:\${PORT}\`);
  });
}

startServer().catch(console.error);
