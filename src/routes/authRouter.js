const express = require("express");
const bcrypt = require("bcrypt");
const validator = require("validator");
const User = require("../models/user");
const { validateSignUpData } = require("../utils/helper");
const { sendEmail } = require("../utils/emailService");
const authRouter = express.Router();

const setAuthCookie = (res, token) => {
  res.cookie("token", token, {
    httpOnly: true,
    secure: true,
    expires: new Date(Date.now() + 7 * 24 * 3600000),
  });
};

authRouter.post("/signup", async (req, res) => {
  try {
    const {
      firstName,
      lastName,
      email,
      password,
      age,
      gender,
      skills,
      about,
      photoUrl,
    } = req.body;
    // validate the data
    validateSignUpData(req.body);

    // encrypt password
    const hashPassword = await bcrypt.hash(password, 10);

    // Create user
    // Creating the new instance of model. Instance of Model is the document.
    const user = new User({
      firstName,
      lastName,
      email,
      password: hashPassword,
      age,
      gender,
      skills,
      about,
      photoUrl,
    });

    await user.save();

    // Send welcome email
    try {
      await sendEmail({
        to: user.email,
        subject: "Welcome to DevTinder!",
        text: `Hi ${user.firstName},

Welcome to DevTinder!

Your account has been successfully created. We're excited to have you onboard.

Happy connecting!
Team DevTinder`,
      });

      console.log(`Welcome email sent to ${user.email}`);
    } catch (emailError) {
      console.error("Welcome email failed:", emailError.message);
    }

    // Generate JWT
    const token = await user.getJWT();
    setAuthCookie(res, token);
    return res.status(201).json(user);
  } catch (error) {
    // Catch MongoDB's duplicate key error code
    if (error.code === 11000) {
      return res.status(400).send("ERROR: Email is already registered.");
    }
    res.status(400).send("ERROR: " + error.message);
  }
});

authRouter.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!validator.isEmail(email)) throw new Error("Invalid credentials");

    const user = await User.findOne({ email });
    if (!user) throw new Error("Invalid credentials");

    const isPasswordValid = await user.validatePassword(password);
    if (isPasswordValid) {
      const token = await user.getJWT();
      setAuthCookie(res, token);
      return res.json(user);
    } else {
      throw new Error("Invalid credentials");
    }
  } catch (error) {
    res.status(400).send("ERROR: " + error.message);
  }
});

authRouter.get("/logout", (req, res) => {
  res
    .clearCookie("token", null, {
      httpOnly: true,
      secure: true,
      expires: new Date(Date.now()),
    })
    .send("User logged out successfully.");
});

// TODO: reset password api

module.exports = { authRouter };
