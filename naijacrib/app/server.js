const express = require("express");
const cors = require("cors");
const fs = require("fs").promises;
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");

const app = express();
app.use(cors());
app.use(express.json());

/* 
   FILE UTILITIES 
   */
const DATA_FILE = "apartments.json";

async function readData() {
  const data = await fs.readFile(DATA_FILE, "utf-8");
  return JSON.parse(data);
}

async function writeData(data) {
  await fs.writeFile(DATA_FILE, JSON.stringify(data, null, 2));
}

/* 
   AUTH STORAGE (TEMP) */
const users = [];
// user = { email, password, role, favorites: [] }

/*
   AUTH ROUTES
    */
app.post("/auth/register", async (req, res) => {
  const { email, password, role } = req.body;

  const exists = users.find(u => u.email === email);
  if (exists) {
    return res.status(400).json({ error: "User already exists" });
  }

  const hash = await bcrypt.hash(password, 10);

  users.push({
    email,
    password: hash,
    role: role || "user",
    favorites: []
  });

  res.json({ message: "User registered successfully" });
});

app.post("/auth/login", async (req, res) => {
  const { email, password } = req.body;

  const user = users.find(u => u.email === email);
  if (!user) {
    return res.status(401).json({ error: "Invalid credentials" });
  }

  const valid = await bcrypt.compare(password, user.password);
  if (!valid) {
    return res.status(401).json({ error: "Invalid credentials" });
  }

  const token = jwt.sign(
    { email: user.email, role: user.role },
    "SECRET_KEY",
    { expiresIn: "1d" }
  );

  res.json({ token, role: user.role });
});

/* 
   AUTH MIDDLEWARE
    */
function authMiddleware(req, res, next) {
  const token = req.headers.authorization;
  if (!token) return res.status(401).json({ error: "No token provided" });

  try {
    const decoded = jwt.verify(token, "SECRET_KEY");
    req.userEmail = decoded.email;
    req.userRole = decoded.role;
    next();
  } catch {
    res.status(401).json({ error: "Invalid token" });
  }
}

function adminOnly(req, res, next) {
  if (req.userRole !== "admin") {
    return res.status(403).json({ error: "Admins only" });
  }
  next();
}

/*
   APARTMENT ROUTES (PUBLIC)
    */
app.get("/apartments", async (req, res) => {
  const data = await readData();
  res.json(data);
});

app.get("/apartments/:id", async (req, res) => {
  const data = await readData();
  const apt = data.find(a => a.id == req.params.id);
  res.json(apt);
});

/* SEARCH   */
app.get("/apartments/search", async (req, res) => {
  const { location, maxPrice, bedrooms } = req.query;
  let data = await readData();

  let results = data;

  if (location) {
    results = results.filter(a =>
      a.location.toLowerCase().includes(location.toLowerCase())
    );
  }

  if (maxPrice) {
    results = results.filter(a => a.price <= Number(maxPrice));
  }

  if (bedrooms) {
    results = results.filter(a => a.bedrooms === Number(bedrooms));
  }

  res.json(results);
});

/* 
   FAVORITES (PROTECTED)
 */
app.post("/favorites/:id", authMiddleware, async (req, res) => {
  const user = users.find(u => u.email === req.userEmail);

  if (!user.favorites.includes(req.params.id)) {
    user.favorites.push(req.params.id);
  }

  res.json({ favorites: user.favorites });
});

app.get("/favorites", authMiddleware, async (req, res) => {
  const user = users.find(u => u.email === req.userEmail);
  const apartments = await readData();

  const favs = apartments.filter(a =>
    user.favorites.includes(String(a.id))
  );

  res.json(favs);
});

/* 
   ADMIN ROUTES
 */
app.post("/apartments", authMiddleware, adminOnly, async (req, res) => {
  const data = await readData();

  const newApartment = {
    id: Date.now(),
    images: [],
    ...req.body
  };

  data.push(newApartment);
  await writeData(data);

  res.json({ message: "Apartment added", apartment: newApartment });
});

/* 
   SERVER START
 */
app.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});
