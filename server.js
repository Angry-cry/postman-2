// Import dependencies
const express = require("express");
const mongoose = require("mongoose");
const bodyParser = require("body-parser");
const cors = require("cors");

// Initialize app
const app = express();
app.use(bodyParser.json());
app.use(cors());

// Connect to MongoDB
mongoose
  .connect("mongodb://127.0.0.1:27017/rcbPlayers", {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log("MongoDB Connected"))
  .catch((err) => console.log(err));

// Define Schema and Model
const PlayerSchema = new mongoose.Schema({
  playerId: Number,
  name: String,
  role: String,
  batting_style: String,
  bowling_style: String,
  country: String,
  jersey: Number,
});

const Player = mongoose.model("Player", PlayerSchema);

// ✅ Preload short RCB Data if Empty
async function preloadData() {
  const count = await Player.countDocuments();
  if (count === 0) {
    await Player.insertMany([
      {
        playerId: 1,
        name: "Virat Kohli",
        role: "Batsman",
        batting_style: "Right-hand bat",
        bowling_style: "Right-arm medium",
        country: "India",
        jersey: 18,
      },
      {
        playerId: 2,
        name: "Faf du Plessis",
        role: "Batsman",
        batting_style: "Right-hand bat",
        bowling_style: "Right-arm legbreak",
        country: "South Africa",
        jersey: 17,
      },
      {
        playerId: 3,
        name: "Glenn Maxwell",
        role: "Allrounder",
        batting_style: "Right-hand bat",
        bowling_style: "Right-arm offbreak",
        country: "Australia",
        jersey: 32,
      },
    ]);
    console.log("Sample RCB players inserted");
  }
}
preloadData();

// ✅ GET: Retrieve all players
app.get("/players", async (req, res) => {
  const players = await Player.find();
  res.json(players);
});

// ✅ POST: Add a new player
app.post("/players", async (req, res) => {
  try {
    const newPlayer = new Player(req.body);
    await newPlayer.save();
    res.status(201).json(newPlayer);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// ✅ PATCH: Update a player by playerId
app.patch("/players/:playerId", async (req, res) => {
  try {
    const updatedPlayer = await Player.findOneAndUpdate(
      { playerId: Number(req.params.playerId) },
      req.body,
      { new: true }
    );
    if (!updatedPlayer) return res.status(404).json({ message: "Player not found" });
    res.json(updatedPlayer);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// ✅ DELETE: Remove a player by playerId
app.delete("/players/:playerId", async (req, res) => {
  try {
    const deletedPlayer = await Player.findOneAndDelete({
      playerId: Number(req.params.playerId),
    });
    if (!deletedPlayer) return res.status(404).json({ message: "Player not found" });
    res.json({ message: "Player deleted" });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
