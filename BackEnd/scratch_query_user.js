const mongoose = require("mongoose");
const User = require("./src/models/User");
require("dotenv").config();

const run = async () => {
  try {
    const mongoUri = process.env.MONGO_URI;
    console.log("Connecting to:", mongoUri);
    await mongoose.connect(mongoUri);
    console.log("Connected successfully");

    const user = await User.findOne({ email: "minh.le@gmail.com" });
    console.log("User by email:", JSON.stringify(user, null, 2));

    const allUsers = await User.find({}).select("username email role profile");
    console.log("Total users count:", allUsers.length);
    console.log("All users list:", JSON.stringify(allUsers, null, 2));

    mongoose.connection.close();
  } catch (error) {
    console.error("Error:", error);
  }
};

run();
