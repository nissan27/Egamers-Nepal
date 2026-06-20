const express = require("express");
const router = express.Router();
const prisma = require("../lib/prisma");

function generateOrderNumber() {
  return `EGN-${Date.now()}`;
}

router.post("/", async (req, res) => {
  try {
    const { fullName, email, phone, address, cartItems } = req.body;

    if (!fullName || !email || !phone || !address || !cartItems?.length) {
      return res.status(400).json({ message: "Missing required order fields" });
    }

    const totalAmount = cartItems.reduce(
      (sum, item) => sum + Number(item.price) * Number(item.quantity || 1),
      0
    );

    const order = await prisma.order.create({
      data: {
        orderNumber: generateOrderNumber(),
        status: "PENDING",
        totalAmount,
        fullName,
        email,
        phone,
        address,
        paymentStatus: "PENDING",
        paymentMethod: null,

        items: {
          create: cartItems.map((item) => ({
            productName: item.name,
            productImage: item.image,
            quantity: item.quantity || 1,
            unitPrice: Number(item.price),
            totalPrice: Number(item.price) * Number(item.quantity || 1),
            variantLabel: item.selectedVariant?.label || null,
            playerId: item.playerId || null,
            productId: item.productId || item.id,
            variantId: item.selectedVariant?.id || null,
          })),
        },
      },
      include: {
        items: {
          include: {
            product: true,
          },
        },
      },
    });

    res.status(201).json(order);
  } catch (error) {
    console.error("POST /api/orders error:", error);
    res.status(500).json({ message: "Failed to place order" });
  }
});

router.get("/", async (req, res) => {
  try {
    const orders = await prisma.order.findMany({
      include: {
        items: {
          include: {
            product: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    res.json(orders);
  } catch (error) {
    console.error("GET /api/orders error:", error);
    res.status(500).json({ message: "Failed to fetch orders" });
  }
});

router.put("/:id/status", async (req, res) => {
  try {
    const { status } = req.body;

    if (
      !["PENDING", "PAID", "PROCESSING", "COMPLETED", "CANCELLED"].includes(
        status
      )
    ) {
      return res.status(400).json({ message: "Invalid status" });
    }

    const updatedOrder = await prisma.order.update({
      where: { id: req.params.id },
      data: { status },
    });

    res.json(updatedOrder);
  } catch (error) {
    console.error("PUT /api/orders/:id/status error:", error);
    res.status(500).json({ message: "Failed to update order status" });
  }
});

module.exports = router;
