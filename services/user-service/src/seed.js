const bcrypt = require("bcryptjs");
const User = require("./models/User");

// Creates the first admin account from environment variables.
module.exports = async function seedAdmin() {
  const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) return;

  await User.init(); // make sure the unique email index exists first
  const email = ADMIN_EMAIL.toLowerCase();
  if (await User.findOne({ email })) return;
  try {
    await User.create({
      name: "Restaurant Admin",
      email,
      password: await bcrypt.hash(ADMIN_PASSWORD, 10),
      role: "admin",
    });
    console.log("Admin account created");
  } catch (error) {
    if (error.code !== 11000) throw error; // another replica created it first
  }
};
