const express = require("express");
const fs = require("fs");
const path = require("path");
const { randomUUID } = require("crypto");

const app = express();
const port = 3000;
const filePath = path.join(__dirname, "users.json");
app.use(express.json());

function readUsers() {
  let data = fs.readFileSync(filePath, "utf8").trim();
  if (data === "") {
    return [];
  }
  return JSON.parse(data);
}
function writeUsers(users) {
  fs.writeFileSync(filePath, JSON.stringify(users, null, 2));
}
//  Add new user
app.post("/user", (req, res) => {
  const { name, age, email } = req.body;
  const users = readUsers();
  const exists = users.find(u => u.email === email);
  if (exists) {
    return res.status(409).json({ message: "Email already exists" });
  }
  const newUser = {
    id: randomUUID(),
    name,
    age,
    email
  };
  users.push(newUser);
  writeUsers(users);
  return res.status(201).json({ message: "User added", user: newUser });
});

// Update user
app.patch("/user/:id", (req, res) => {
  const { id } = req.params;
  const { name, age, email } = req.body;
  const users = readUsers();
  const user = users.find(u => u.id === id);
  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }
  if (name !== undefined) user.name = name;
  if (age !== undefined) user.age = age;
  if (email !== undefined) {
    const duplicated = users.find(u => u.email === email && u.id !== id);
    if (duplicated) {
      return res.status(409).json({ message: "Email already in use" });
    }
    user.email = email;
  }
  writeUsers(users);
  return res.status(200).json({ message: "User updated", user });
});

// Delete user
app.delete("/user/:id", (req, res) => {
  const userId = req.params.id || req.body.id;
  if (!userId) {
    return res.status(400).json({ message: "Provide ID" });
  }
  const users = readUsers();
  const index = users.findIndex(u => u.id === userId);
  if (index === -1) {
    return res.status(404).json({ message: "User not found" });
  }
  const deletedUser = users.splice(index, 1)[0];
  writeUsers(users);
  return res.status(200).json({ message: "User deleted", deletedUser });
});

// Get user by name
app.get("/user/getByName", (req, res) => {
  const { name } = req.query;
  const users = readUsers();
  const result = users.filter(u => u.name.toLowerCase() === name.toLowerCase());
  if (result.length === 0) {
    return res.status(404).json({ message: " user name not found" });
  }
  res.json(result);
});
// Get all users
app.get("/user", (req, res) => {
  const users = readUsers();
  return res.status(200).json({ users });
});

// Filter by minimum age
app.get("/user/filter", (req, res) => {
  const minAge = Number(req.query.minAge);
  if (isNaN(minAge)) {
    return res.status(400).json({ message: "minAge must be a number" });
  }
  const users = readUsers();
  const result = users.filter(u => Number(u.age) >= minAge);
  if (result.length === 0) {
    return res.status(404).json({ message: "no user found" });
  }
  res.json(result);
});

// Get user by ID
app.get("/user/:id", (req, res) => {
  const { id } = req.params;
  const users = readUsers();
  const user = users.find(u => u.id === id);
  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }
  return res.status(200).json({ user });
});
app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
