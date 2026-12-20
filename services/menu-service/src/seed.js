const Category = require("./models/Category");
const MenuItem = require("./models/MenuItem");
const { categories, dishes } = require("./seedData.json");

// Fills an empty database with the starter menu, so the app is usable right after deployment.
module.exports = async function seedMenu() {
  if (process.env.SEED_MENU === "false") return;
  await Promise.all([Category.init(), MenuItem.init()]); // unique indexes first
  if (await MenuItem.countDocuments()) return;

  // Upserts, so two replicas starting together do not create duplicates.
  const upsert = async (Model, doc) => {
    try {
      await Model.updateOne({ name: doc.name }, { $setOnInsert: doc }, { upsert: true });
    } catch (error) {
      if (error.code !== 11000) throw error;
    }
  };
  for (const category of categories) await upsert(Category, category);
  const ids = Object.fromEntries((await Category.find()).map((c) => [c.name, c._id]));
  for (const dish of dishes) await upsert(MenuItem, { ...dish, category: ids[dish.category] });
  console.log("Starter menu added");
};
