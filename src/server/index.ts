import express from "express";
import cors from "cors";

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Placeholder — will be wired to the processTicket workflow
app.post("/api/chat", (_req, res) => {
  res.status(501).json({ error: "Not implemented yet" });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
