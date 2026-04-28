const mongoose = require("mongoose");

const Listing = require("../models/users.js");

async function main() {
  await mongoose.connect("mongodb://127.0.0.1:27017/todo_users");
}

main().then((res)=>{
  console.log("connected sucessfully");
}).catch((err)=>{
  console.log(err);
})