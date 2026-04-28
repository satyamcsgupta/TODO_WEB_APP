const mongoose = require("mongoose");
const loadEnvFile = require("../config/loadEnv");

const Listing = require("../models/users.js");

loadEnvFile();

async function main() {
  const mongoUri = process.env.MONGODB_URI || process.env.MONGO_URI;
  const mongoDbName = process.env.MONGODB_DB_NAME || process.env.MONGO_DB_NAME || "todo_space_mvp";

  if (!mongoUri) {
    throw new Error("Set MONGODB_URI before running this script.");
  }

  await mongoose.connect(mongoUri, { dbName: mongoDbName });
}

main().then((res)=>{
  console.log("connected sucessfully");
}).catch((err)=>{
  console.log(err);
})
