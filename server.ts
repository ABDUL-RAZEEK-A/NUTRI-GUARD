import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";
import fs from "fs";

const db = new Database("nutrition.db");

// Initialize database
db.exec(`
  CREATE TABLE IF NOT EXISTS profiles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    age INTEGER,
    weight REAL,
    height REAL,
    bmi REAL,
    conditions TEXT,
    goals TEXT
  );

  CREATE TABLE IF NOT EXISTS meal_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    meal_items TEXT,
    calories REAL,
    proteins REAL,
    carbs REAL,
    fats REAL,
    alerts TEXT,
    insights TEXT,
    expense REAL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS water_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    amount_ml INTEGER
  );

  CREATE TABLE IF NOT EXISTS medications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    dosage TEXT,
    time TEXT NOT NULL,
    taken INTEGER DEFAULT 0,
    last_taken_date TEXT
  );
`);

// Migration: Add expense column if it doesn't exist
try {
  db.prepare("ALTER TABLE meal_logs ADD COLUMN expense REAL DEFAULT 0").run();
} catch (e) {}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '10mb' }));

  // API Routes
  app.get("/api/profile", (req, res) => {
    try {
      const profile = db.prepare("SELECT * FROM profiles ORDER BY id DESC LIMIT 1").get();
      res.json(profile || null);
    } catch (error) {
      console.error("Error fetching profile:", error);
      res.status(500).json({ error: "Failed to fetch profile" });
    }
  });

  app.post("/api/profile", (req, res) => {
    try {
      const { name, age, weight, height, bmi, conditions, goals } = req.body;
      const result = db.prepare(`
        INSERT INTO profiles (name, age, weight, height, bmi, conditions, goals)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `).run(name, age, weight, height, bmi, conditions, goals);
      res.json({ id: result.lastInsertRowid });
    } catch (error) {
      console.error("Error saving profile:", error);
      res.status(500).json({ error: "Failed to save profile" });
    }
  });

  app.get("/api/meals", (req, res) => {
    try {
      const meals = db.prepare("SELECT * FROM meal_logs ORDER BY timestamp DESC").all();
      res.json(meals);
    } catch (error) {
      console.error("Error fetching meals:", error);
      res.status(500).json({ error: "Failed to fetch meals" });
    }
  });

  app.post("/api/meals", (req, res) => {
    try {
      const { meal_items, calories, proteins, carbs, fats, alerts, insights, expense, timestamp } = req.body;
      const finalTimestamp = timestamp || new Date().toISOString();
      const result = db.prepare(`
        INSERT INTO meal_logs (meal_items, calories, proteins, carbs, fats, alerts, insights, expense, timestamp)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        JSON.stringify(meal_items),
        calories,
        proteins,
        carbs,
        fats,
        JSON.stringify(alerts),
        JSON.stringify(insights),
        expense || 0,
        finalTimestamp
      );
      res.json({ id: result.lastInsertRowid });
    } catch (error) {
      console.error("Error saving meal:", error);
      res.status(500).json({ error: "Failed to save meal" });
    }
  });

  app.put("/api/meals/:id", (req, res) => {
    try {
      const { id } = req.params;
      const { meal_items, calories, proteins, carbs, fats, alerts, insights, expense } = req.body;
      db.prepare(`
        UPDATE meal_logs 
        SET meal_items = ?, calories = ?, proteins = ?, carbs = ?, fats = ?, alerts = ?, insights = ?, expense = ?
        WHERE id = ?
      `).run(
        JSON.stringify(meal_items),
        calories,
        proteins,
        carbs,
        fats,
        JSON.stringify(alerts),
        JSON.stringify(insights),
        expense || 0,
        id
      );
      res.json({ success: true });
    } catch (error) {
      console.error("Error updating meal:", error);
      res.status(500).json({ error: "Failed to update meal" });
    }
  });

  app.delete("/api/meals/:id", (req, res) => {
    try {
      const { id } = req.params;
      db.prepare("DELETE FROM meal_logs WHERE id = ?").run(id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting meal:", error);
      res.status(500).json({ error: "Failed to delete meal" });
    }
  });

  app.get("/api/water", (req, res) => {
    try {
      const logs = db.prepare("SELECT * FROM water_logs ORDER BY timestamp DESC").all();
      res.json(logs);
    } catch (error) {
      console.error("Error fetching water logs:", error);
      res.status(500).json({ error: "Failed to fetch water logs" });
    }
  });

  app.post("/api/water", (req, res) => {
    try {
      const { amount_ml, timestamp } = req.body;
      const finalTimestamp = timestamp || new Date().toISOString();
      const result = db.prepare(`
        INSERT INTO water_logs (amount_ml, timestamp)
        VALUES (?, ?)
      `).run(amount_ml, finalTimestamp);
      res.json({ id: result.lastInsertRowid });
    } catch (error) {
      console.error("Error saving water log:", error);
      res.status(500).json({ error: "Failed to save water log" });
    }
  });

  app.delete("/api/water/:id", (req, res) => {
    try {
      const { id } = req.params;
      db.prepare("DELETE FROM water_logs WHERE id = ?").run(id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting water log:", error);
      res.status(500).json({ error: "Failed to delete water log" });
    }
  });

  app.get("/api/medications", (req, res) => {
    try {
      const meds = db.prepare("SELECT * FROM medications").all();
      res.json(meds);
    } catch (error) {
      console.error("Error fetching medications:", error);
      res.status(500).json({ error: "Failed to fetch medications" });
    }
  });

  app.post("/api/medications", (req, res) => {
    try {
      const { name, dosage, time } = req.body;
      const result = db.prepare(`
        INSERT INTO medications (name, dosage, time)
        VALUES (?, ?, ?)
      `).run(name, dosage, time);
      res.json({ id: result.lastInsertRowid });
    } catch (error) {
      console.error("Error saving medication:", error);
      res.status(500).json({ error: "Failed to save medication" });
    }
  });

  app.put("/api/medications/:id", (req, res) => {
    try {
      const { id } = req.params;
      const { taken, last_taken_date } = req.body;
      db.prepare(`
        UPDATE medications 
        SET taken = ?, last_taken_date = ?
        WHERE id = ?
      `).run(taken, last_taken_date, id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error updating medication:", error);
      res.status(500).json({ error: "Failed to update medication" });
    }
  });

  app.delete("/api/medications/:id", (req, res) => {
    try {
      const { id } = req.params;
      db.prepare("DELETE FROM medications WHERE id = ?").run(id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting medication:", error);
      res.status(500).json({ error: "Failed to delete medication" });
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
    app.use(express.static(path.join(process.cwd(), "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(process.cwd(), "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
