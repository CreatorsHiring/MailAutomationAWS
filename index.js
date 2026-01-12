require("dotenv").config();
const nodemailer = require("nodemailer");
const fs = require("fs");
const csv = require("csv-parser");

// 1️⃣ Create SES SMTP transporter
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: process.env.SMTP_PORT,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

// 2️⃣ Send email function
async function sendEmail(user) {
  const mailOptions = {
    from: process.env.FROM_EMAIL,
    to: user.email,
    subject: "Your HackWithIndia Certificate 🎉",
    html: `
      <p>Hi <b>${user.name}</b>,</p>
      <p>Thank you for participating in <b>HackWithIndia</b> 🚀</p>
      <p>You can download your certificate here:</p>
      <p><a href="${user.cert_link}">Download Certificate</a></p>
      <br>
      <p>Best regards,<br>HackWithIndia Team</p>
    `,
  };

  await transporter.sendMail(mailOptions);
  console.log(`✅ Sent to ${user.email}`);
}

// 3️⃣ Read CSV and send
fs.createReadStream("participants.csv")
  .pipe(csv())
  .on("data", async (row) => {
    try {
      await sendEmail(row);
    } catch (err) {
      console.error(`❌ Failed for ${row.email}`, err.message);
    }
  })
  .on("end", () => {
    console.log("🎉 All emails processed");
  });
