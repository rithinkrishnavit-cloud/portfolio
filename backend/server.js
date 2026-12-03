const nodemailer = require("nodemailer");

const express = require("express");
const cors = require("cors");
require("dotenv").config();

// Create Express application
const app = express();

// Email configuration
const transporter = nodemailer.createTransport({
    service: "gmail",

    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

// Middleware
app.use(cors());
app.use(express.json());

// Test route
app.get("/", (req, res) => {
  res.send("Portfolio Backend is running!");
});

// Contact API

app.post("/api/contact", async (req, res) => {
  const { name, email, message } = req.body;

  // Check fields
  if (!name || !email || !message) {
    return res.status(400).json({
      success: false,
      message: "Please fill all fields",
    });
  }

  try {
    // Send email
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: process.env.EMAIL_USER,
      replyTo: email,
      subject: `Portfolio Message from ${name}`,

      text: `
                Name: ${name}
                Email: ${email}

                Message:
                ${message}
            `,
    });

    res.status(200).json({
      success: true,
      message: "Message sent successfully!",
    });
  } catch (error) {
    console.error("Email error:", error);

    res.status(500).json({
      success: false,
      message: "Email could not be sent. Please try again.",
    });
  }
});
