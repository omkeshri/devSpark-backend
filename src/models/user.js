const mongoose = require("mongoose");
const validator = require("validator");
const bcrypt = require("bcrypt")

const userSchema = new mongoose.Schema(
  {
    loginType: {
      type: String,
      required: true,
      minLength: 1,
      maxLength: 50,
      enum: ["spark", "google", "github"]
    },
    firstName: {
      type: String,
      required: true,
      minLength: 1,
      maxLength: 50,
    },
    lastName: {
      type: String,
    },
    emailId: {
      type: String,
      lowercase: true,
      required: true,
      unique: true,
      trim: true,
      validate(value) {
        if (!validator.isEmail(value)) {
          throw new Error("Invalid email: " + value);
        }
      },
    },
    password: {
      type: String,
      required: function () {
        return this.loginType === "spark";
      },
      validate(value) {
        if (this.loginType !== 'spark') return true;
        if (!validator.isStrongPassword(value)) {
          throw new Error("Password is not strong");
        }
      },
    },
    age: {
      type: Number,
      min: 18,
      default: null,
    },
    gender: {
      type: String,
      enum: ["male", "female", "other"],
      default: null,
    },
    photoUrl: {
      type: String,
      default: null,
      // validate(value){
      //   if(value && !validator.isURL(value)){
      //     throw new Error("Invalid URL")
      //   }
      // }
    },
    about: {
      type: String,
      default: null,
    },
    skills: {
      type: [String],
      default: [],
    },
    experience: {
      type: Number,
      default: null,
    },
    company: {
      type: String,
      default: null,
    },
    role: {
      type: String,
      default: null,
    },
    location: {
      type: String,
      default: null,
    },
    hashTag: {
      type: String,
      default: null,
    },
    social: {
      type: [{
        provider: { type: String, required: true },
        url: { type: String, required: true },
      }],
      default: [],
    },
    employmentHistory: {
      type: [{
        company: { type: String, required: true },
        startDate: { type: Date, required: true },
        endDate: { type: Date, default: null },
        role: { type: String, required: true },
        description: { type: String, default: null },
      }],
      default: [],
    }
  },
  { timestamps: true }
);

userSchema.methods.validatePassword = async function (passwordInputByUser) {
  const user = this;
  const passwordHash = user.password;

  const isPasswordValid = await bcrypt.compare(
    passwordInputByUser,
    passwordHash
  );

  return isPasswordValid;
};

// Always start a model with capital letter
// const User = mongoose.model("User", userSchema);

// module.exports = User;

module.exports = mongoose.model("User", userSchema);
