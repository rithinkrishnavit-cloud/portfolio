"use strict";

const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });

const express = require("express");
const cors = require("cors");
const nodemailer = require("nodemailer");

// ---------- Config ----------
const PORT = Number(process.env.PORT) || 5000;
const SMTP_PORT = Number(process.env.SMTP_PORT) || 587;
const EMAIL_USER = (process.env.EMAIL_USER || "").trim();
const EMAIL_PASS = (process.env.EMAIL_PASS || "").replace(/\s/g, "");

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_NAME = 100;
const MAX_EMAIL = 254;
const MAX_MESSAGE = 5000;

// ---------- App ----------
const app = express();
app.use(cors());
app.use(express.json({ limit: "20kb" }));

// ---------- Gmail transport ----------
const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: SMTP_PORT,
  secure: SMTP_PORT === 465,
  auth: { user: EMAIL_USER, pass: EMAIL_PASS },
  connectionTimeout: 15000,
  greetingTimeout: 15000,
  socketTimeout: 15000,
});

// ---------- Helpers ----------
const clean = (value) => (typeof value === "string" ? value.trim() : "");
const fail = (res, status, message) =>
  res.status(status).json({ success: false, message });

// ---------- Routes ----------
app.get("/", (req, res) => {
  res.send("Portfolio Backend is running!");
});

app.post("/api/contact", async (req, res) => {
  const name = clean(req.body?.name);
  const email = clean(req.body?.email);
  const message = clean(req.body?.message);

  if (!name || !email || !message) {
    return fail(res, 400, "Please fill all fields");
  }

  if (!EMAIL_REGEX.test(email) || email.length > MAX_EMAIL) {
    return fail(res, 400, "Please enter a valid email address");
  }

  if (name.length > MAX_NAME) {
    return fail(res, 400, `Name must be ${MAX_NAME} characters or less`);
  }

  if (message.length > MAX_MESSAGE) {
    return fail(res, 400, `Message must be ${MAX_MESSAGE} characters or less`);
  }

  if (!EMAIL_USER || !EMAIL_PASS) {
    console.error("Missing EMAIL_USER or EMAIL_PASS in backend/.env");
    return fail(res, 500, "Email service is not configured.");
  }

  // Remove line breaks so the name cannot inject extra mail headers
  const safeName = name.replace(/[\r\n]+/g, " ");

  try {
    await transporter.sendMail({
      from: EMAIL_USER,
      to: EMAIL_USER,
      replyTo: email,
      subject: `Portfolio Message from ${safeName}`,
      text: `Name: ${safeName}\nEmail: ${email}\n\nMessage:\n${message}\n`,
    });

    return res
      .status(200)
      .json({ success: true, message: "Message sent successfully!" });
  } catch (error) {
    console.error("Email error:", error);

    const isConnectionTimeout =
      error.code === "ETIMEDOUT" ||
      error.code === "ESOCKET" ||
      error.originalCode === "ETIMEDOUT";

    return fail(
      res,
      500,
      isConnectionTimeout
        ? "Email server connection timed out. Outbound SMTP is blocked or unavailable on this network."
        : "Email could not be sent. Please try again.",
    );
  }
});

// ---------- Error handling ----------
// Bad JSON bodies and any other unexpected errors return JSON, not HTML
app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  if (err.type === "entity.parse.failed") {
    return fail(res, 400, "Invalid request data");
  }
  if (err.type === "entity.too.large") {
    return fail(res, 413, "Request is too large");
  }
  console.error("Unexpected error:", err);
  return fail(res, 500, "Something went wrong. Please try again.");
});

// ---------- Start ----------
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
