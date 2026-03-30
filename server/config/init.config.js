const bcrypt = require("bcryptjs");
const User = require("../models/user.model");

const seedUsers = async () => {
  const exists = await User.findOne({ email: "admin@ams.com" });
  if (!exists) {
    const hash = await bcrypt.hash('admin123', 10);
    await User.insertMany([
      { name: 'Admin', email: 'admin@ams.com', password: hash, role: 'admin' },
      { name: 'Officer', email: 'officer@ams.com', password: hash, role: 'admission_officer' },
      { name: 'Management', email: 'mgmt@ams.com', password: hash, role: 'management' }
    ]);
    console.log("Admin users seeded successfully");
  }
};

module.exports = seedUsers;
