
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const Email = require("./models/Email");

const app = express();

app.use(cors());
app.use(express.json());

// MongoDB Connection
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB Connected Successfully!"))
  .catch((error) =>
    console.log("MongoDB Connection Error:", error.message)
  );

// Backend Home Route
app.get("/", (req, res) => {
  res.send("Mailora Backend is Running!");
});

// Send Email Route using Brevo API
app.post("/api/send", async (req, res) => {
  let emailRecord;

  try {
    const { recipients, subject, body } = req.body;

    if (
      !Array.isArray(recipients) ||
      recipients.length === 0 ||
      !subject?.trim() ||
      !body?.trim()
    ) {
      return res.status(400).json({
        message: "Please provide recipients, subject and email body.",
      });
    }

    const cleanRecipients = recipients
      .map((email) => email.trim())
      .filter(Boolean);

    if (cleanRecipients.length === 0) {
      return res.status(400).json({
        message: "Please provide valid recipient emails.",
      });
    }

    emailRecord = await Email.create({
      recipients: cleanRecipients,
      subject,
      body,
      status: "Failed",
    });

    const response = await fetch(
      "https://api.brevo.com/v3/smtp/email",
      {
        method: "POST",
        headers: {
          "api-key": process.env.BREVO_API_KEY,
          "Content-Type": "application/json",
          "Accept": "application/json",
        },
        body: JSON.stringify({
          sender: {
            name: "Mailora",
            email: process.env.EMAIL_USER,
          },
          to: cleanRecipients.map((email) => ({
            email,
          })),
          subject,
          textContent: body,
        }),
      }
    );

    if (!response.ok) {
      const errorData = await response.text();
      console.log("Brevo API Error:", errorData);

      return res.status(500).json({
        message: "Email sending failed. Please check your Brevo settings.",
      });
    }

    emailRecord.status = "Sent";
    await emailRecord.save();

    res.status(200).json({
      message: "Emails sent successfully!",
      email: emailRecord,
    });
  } catch (error) {
    console.log("Email Sending Error:", error.message);

    res.status(500).json({
      message: "Email sending failed. Please check your email settings.",
    });
  }
});

// Email History Route
app.get("/api/history", async (req, res) => {
  try {
    const history = await Email.find().sort({ createdAt: -1 });

    res.status(200).json(history);
  } catch (error) {
    res.status(500).json({
      message: "Unable to fetch email history.",
    });
  }
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
