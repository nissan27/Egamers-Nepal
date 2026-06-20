const express = require("express");
const router = express.Router();

const { sendGiftCodeEmail } = require("../services/emailService");

router.get("/test-email", async (req, res) => {
  try {
    await sendGiftCodeEmail(
      "sweetsinner51@gmail.com",
      "Steam Gift Card",
      "STEAM-TEST-1234"
    );

    res.json({
      message: "Email sent successfully",
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: error.message,
    });
  }
});

module.exports = router;
