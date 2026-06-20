const express = require("express");
const router = express.Router();
const prisma = require("../lib/prisma");

// GET all gift codes
router.get("/", async (req, res) => {
  try {
    const codes = await prisma.giftCardCode.findMany({
      include: {
        product: true,
        order: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    res.json(codes);
  } catch (error) {
    console.error("GET /api/gift-codes error:", error);
    res.status(500).json({ message: "Failed to fetch gift codes" });
  }
});

// GET gift codes by product
router.get("/product/:productId", async (req, res) => {
  try {
    const { productId } = req.params;

    const codes = await prisma.giftCardCode.findMany({
      where: { productId },
      orderBy: {
        createdAt: "desc",
      },
    });

    res.json(codes);
  } catch (error) {
    console.error("GET /api/gift-codes/product/:productId error:", error);
    res.status(500).json({ message: "Failed to fetch product gift codes" });
  }
});

// POST add single gift code
router.post("/", async (req, res) => {
  try {
    const { productId, code } = req.body;

    if (!productId || !code) {
      return res
        .status(400)
        .json({ message: "productId and code are required" });
    }

    const product = await prisma.product.findUnique({
      where: { id: productId },
    });

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    const newCode = await prisma.giftCardCode.create({
      data: {
        productId,
        code,
        status: "AVAILABLE",
      },
    });

    res.status(201).json(newCode);
  } catch (error) {
    console.error("POST /api/gift-codes error:", error);
    res.status(500).json({ message: "Failed to add gift code" });
  }
});

// POST add multiple gift codes
router.post("/bulk", async (req, res) => {
  try {
    const { productId, codes } = req.body;

    if (!productId || !Array.isArray(codes) || codes.length === 0) {
      return res.status(400).json({
        message: "productId and codes array are required",
      });
    }

    const product = await prisma.product.findUnique({
      where: { id: productId },
    });

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    const created = await prisma.giftCardCode.createMany({
      data: codes.map((code) => ({
        productId,
        code,
        status: "AVAILABLE",
      })),
    });

    res.status(201).json({
      message: "Gift codes added successfully",
      count: created.count,
    });
  } catch (error) {
    console.error("POST /api/gift-codes/bulk error:", error);
    res.status(500).json({ message: "Failed to add gift codes" });
  }
});

// PUT disable gift code
router.put("/:id/disable", async (req, res) => {
  try {
    const { id } = req.params;

    const updatedCode = await prisma.giftCardCode.update({
      where: { id },
      data: {
        status: "DISABLED",
      },
    });

    res.json(updatedCode);
  } catch (error) {
    console.error("PUT /api/gift-codes/:id/disable error:", error);
    res.status(500).json({ message: "Failed to disable gift code" });
  }
});

// PUT mark code as available again
router.put("/:id/available", async (req, res) => {
  try {
    const { id } = req.params;

    const updatedCode = await prisma.giftCardCode.update({
      where: { id },
      data: {
        status: "AVAILABLE",
        orderId: null,
        soldAt: null,
      },
    });

    res.json(updatedCode);
  } catch (error) {
    console.error("PUT /api/gift-codes/:id/available error:", error);
    res.status(500).json({ message: "Failed to restore gift code" });
  }
});

module.exports = router;
