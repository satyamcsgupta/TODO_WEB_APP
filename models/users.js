const mongoose = require('mongoose');

const Schema = mongoose.Schema;

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
      required:true
  },
  otp: {
  type: String,
  default: null
},
otpExpiry: {
  type: Date,
  default: null
}
});
const user=mongoose.model("user",userSchema);

module.exports=user;
