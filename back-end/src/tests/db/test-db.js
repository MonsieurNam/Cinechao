// test-db.js - Test database connection và models

const { connectDB } = require("../../config/database");
const { Account, Role } = require("../../models");

const testDatabase = async () => {
  try {
    console.log("🔍 Testing database connection...");

    // Test connection
    await connectDB();

    console.log("✅ Database connection successful!");

    // Test models
    console.log("\n🔍 Testing models...");

    // Test Role model
    const roles = await Role.findAll();
    console.log(`✅ Found ${roles.length} roles in database`);
    roles.forEach((role) => {
      console.log(`  - Role ID: ${role.role_id}, Name: ${role.role_name}`);
    });

    // Test Account model
    const accounts = await Account.findAll();
    console.log(`✅ Found ${accounts.length} accounts in database`);

    // Test creating a role if none exists
    if (roles.length === 0) {
      console.log("\n🔍 Creating default roles...");

      await Role.bulkCreate([
        { role_name: "member" },
        { role_name: "employee" },
        { role_name: "admin" },
      ]);

      console.log("✅ Default roles created successfully!");
    }

    console.log("\n🎉 All database tests passed!");
  } catch (error) {
    console.error("❌ Database test failed:", error);
    process.exit(1);
  }
};

// Run test
testDatabase();
