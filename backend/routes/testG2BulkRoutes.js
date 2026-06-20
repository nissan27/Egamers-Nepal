const express = require("express");
const router = express.Router();
const testReference = crypto.randomUUID();

const { getGameCatalogue } = require("../services/g2bulkService");
const { createGameTopupOrder } = require("../services/g2bulkService");

router.post("/g2bulk/:gameCode/order", async (req, res) => {
  try {
    const { gameCode } = req.params;
    const { catalogueName, playerId, serverId, charname } = req.body;

    if (!catalogueName || !playerId) {
      return res.status(400).json({
        message: "catalogueName and playerId are required",
      });
    }

    const crypto = require("crypto");

    const data = await createGameTopupOrder({
      gameCode,
      catalogueName,
      playerId,
      serverId,
      charname,
      remark: testReference,
      callbackUrl: null,
      idempotencyKey: testReference,
    });

    res.json({
      message: "G2Bulk test order created",
      reference: testReference,
      response: data,
    });
  } catch (error) {
    console.error("G2Bulk test order error:", error);

    res.status(500).json({
      message: error.message,
    });
  }
});

router.get("/g2bulk/:gameCode/catalogue", async (req, res) => {
  try {
    const { gameCode } = req.params;

    const data = await getGameCatalogue(gameCode);

    res.json(data);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: error.message,
    });
  }
});

module.exports = router;
