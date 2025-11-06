// server.js
const express = require("express");
const bodyParser = require("body-parser");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const cors = require("cors");

const app = express();
app.use(bodyParser.json());
app.use(cors());

const JWT_SECRET = "secretkey"; // simple secret for demo

// In-memory database
const users = {}; // username -> passwordHash
const books = {
  "9780140449136": {
    isbn: "9780140449136",
    title: "Meditations",
    author: "Marcus Aurelius",
    reviews: {}
  },
  "9780061122415": {
    isbn: "9780061122415",
    title: "The Alchemist",
    author: "Paulo Coelho",
    reviews: {}
  },
  "9780307277671": {
    isbn: "9780307277671",
    title: "Thinking, Fast and Slow",
    author: "Daniel Kahneman",
    reviews: {}
  }
};

// ✅ Middleware: Verify JWT token for protected routes
function verifyToken(req, res, next) {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(401).json({ message: "Token missing" });

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    res.status(403).json({ message: "Invalid or expired token" });
  }
}

/* -------------------------
   GENERAL USERS
   ------------------------- */

// ✅ Task 1: Get all books
app.get("/books", (req, res) => {
  res.json(Object.values(books));
});

// ✅ Task 2: Get book by ISBN
app.get("/books/isbn/:isbn", (req, res) => {
  const book = books[req.params.isbn];
  if (!book) return res.status(404).json({ message: "Book not found" });
  res.json(book);
});

// ✅ Task 3: Get books by author
app.get("/books/author/:author", (req, res) => {
  const authorQuery = req.params.author.toLowerCase();
  const results = Object.values(books).filter(
    b => b.author.toLowerCase() === authorQuery
  );
  if (results.length === 0)
    return res.status(404).json({ message: "No books found for this author" });
  res.json(results);
});

// ✅ Task 4: Get books by title
app.get("/books/title/:title", (req, res) => {
  const titleQuery = req.params.title.toLowerCase();
  const results = Object.values(books).filter(
    b => b.title.toLowerCase() === titleQuery
  );
  if (results.length === 0)
    return res.status(404).json({ message: "No books found for this title" });
  res.json(results);
});

// ✅ Task 5: Get book reviews
app.get("/books/review/:isbn", (req, res) => {
  const book = books[req.params.isbn];
  if (!book) return res.status(404).json({ message: "Book not found" });
  res.json(book.reviews);
});

// ✅ Task 6: Register new user
app.post("/register", async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password)
    return res.status(400).json({ message: "Username and password required" });

  if (users[username])
    return res.status(400).json({ message: "User already exists" });

  const hash = await bcrypt.hash(password, 10);
  users[username] = hash;
  res.json({ message: "User registered successfully" });
});

// ✅ Task 7: Login user
app.post("/login", async (req, res) => {
  const { username, password } = req.body;
  const hash = users[username];
  if (!hash) return res.status(400).json({ message: "User not found" });

  const match = await bcrypt.compare(password, hash);
  if (!match) return res.status(403).json({ message: "Invalid password" });

  const token = jwt.sign({ username }, JWT_SECRET, { expiresIn: "1h" });
  res.json({ message: "Login successful", token });
});

/* -------------------------
   REGISTERED USERS
   ------------------------- */

// ✅ Task 8: Add or modify a review (protected)
app.post("/auth/review/:isbn", verifyToken, (req, res) => {
  const { review, rating } = req.body;
  const book = books[req.params.isbn];
  if (!book) return res.status(404).json({ message: "Book not found" });

  if (!review)
    return res.status(400).json({ message: "Review text is required" });

  book.reviews[req.user.username] = {
    review,
    rating: rating || null,
    date: new Date().toISOString()
  };

  res.json({ message: "Review added/updated successfully" });
});

// ✅ Task 9: Delete user's review (protected)
app.delete("/auth/review/:isbn", verifyToken, (req, res) => {
  const book = books[req.params.isbn];
  if (!book) return res.status(404).json({ message: "Book not found" });

  if (!book.reviews[req.user.username])
    return res.status(404).json({ message: "No review found for this user" });

  delete book.reviews[req.user.username];
  res.json({ message: "Review deleted successfully" });
});

// ✅ Optional: Home route (fixes "Cannot GET /")
app.get("/", (req, res) => {
  res.send("📚 Welcome to the Bookshop API! Try /books to view all books.");
});

// ✅ Start server
app.listen(3000, () => console.log("✅ Server running at http://localhost:3000"));
