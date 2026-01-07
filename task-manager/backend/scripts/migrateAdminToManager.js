const mongoose = require("mongoose");
const dotenv = require("dotenv");
const path = require("path");

// Load environment variables from parent directory
dotenv.config({ path: path.join(__dirname, "..", ".env") });

// Import User model
const User = require("../models/User");

const migrateAdmins = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✓ MongoDB connected successfully");

    // Count existing admin users
    const adminCount = await User.countDocuments({ role: "admin" });
    console.log(`\nFound ${adminCount} admin user(s) in the database`);

    if (adminCount === 0) {
      console.log("✓ No admin users to migrate - database is clean");
      process.exit(0);
    }

    // List admin users before deletion
    const adminUsers = await User.find({ role: "admin" }).select("name email");
    console.log("\nAdmin users to be deleted:");
    adminUsers.forEach((user) => {
      console.log(`  - ${user.name} (${user.email})`);
    });

    // Delete all admin users
    const deleteResult = await User.deleteMany({ role: "admin" });
    console.log(`\n✓ Successfully deleted ${deleteResult.deletedCount} admin user(s)`);

    console.log("\n✅ Migration completed successfully");
    console.log("You can now proceed with code changes to remove admin role");

    process.exit(0);
  } catch (error) {
    console.error("\n❌ Migration failed:", error.message);
    console.error(error);
    process.exit(1);
  }
};

// Run the migration
migrateAdmins();
