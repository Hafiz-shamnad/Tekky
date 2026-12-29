import app from "./app.js";

if (!process.env.JWT_SECRET || !process.env.DATABASE_URL) {
  console.error("Set JWT_SECRET and DATABASE_URL first (see .env.example).");
  process.exit(1);
}

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log("Tekky backend running on port " + PORT);
});
