const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.SMTP_EMAIL,
    pass: process.env.SMTP_PASSWORD,
  },
});

async function sendGiftCodeEmail(customerEmail, productName, giftCode) {
  await transporter.sendMail({
    from: `"Egamers Nepal" <${process.env.SMTP_EMAIL}>`,
    to: customerEmail,
    subject: `Your ${productName} Code`,
    html: `
      <div style="font-family:Arial;padding:20px;">
        <h2>Thank you for your purchase 🎮</h2>

        <p>Product:</p>
        <strong>${productName}</strong>

        <br><br>

        <p>Your Gift Code:</p>

        <div
          style="
            background:#f3f3f3;
            padding:20px;
            font-size:24px;
            font-weight:bold;
          "
        >
          ${giftCode}
        </div>

        <br>

        <p>Please keep this code safe.</p>

        <p>
          Thank you for shopping with
          <strong>Egamers Nepal</strong>
        </p>
      </div>
    `,
  });
}

module.exports = {
  sendGiftCodeEmail,
};
