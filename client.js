// client.js
const axios = require("axios");

// Base URL of the API
const API = "http://localhost:3000";

/* -------------------
   Task 10: Get all books using async callback
------------------- */
async function getAllBooks(callback) {
  try {
    const res = await axios.get(`${API}/books`);
    callback(null, res.data);
  } catch (err) {
    callback(err);
  }
}

/* -------------------
   Task 11: Search by ISBN using Promises
------------------- */
function searchByISBN(isbn) {
  return axios
    .get(`${API}/books/isbn/${isbn}`)
    .then(res => res.data)
    .catch(err => {
      console.error("Error:", err.response?.data || err.message);
    });
}

/* -------------------
   Task 12: Search by Author using async/await
------------------- */
async function searchByAuthor(author) {
  const res = await axios.get(`${API}/books/author/${author}`);
  return res.data;
}

/* -------------------
   Task 13: Search by Title using async/await
------------------- */
async function searchByTitle(title) {
  const res = await axios.get(`${API}/books/title/${title}`);
  return res.data;
}

/* -------------------
   Run the client demo
------------------- */
(async () => {
  console.log("Task 10: Get all books");
  await getAllBooks((err, data) => {
    if (err) console.error(err);
    else console.log(data);
  });

  console.log("\nTask 11: Search by ISBN");
  const book = await searchByISBN("9780140449136");
  console.log(book);

  console.log("\nTask 12: Search by Author");
  const authorBooks = await searchByAuthor("Paulo Coelho");
  console.log(authorBooks);

  console.log("\nTask 13: Search by Title");
  const titleBooks = await searchByTitle("Meditations");
  console.log(titleBooks);
})();
