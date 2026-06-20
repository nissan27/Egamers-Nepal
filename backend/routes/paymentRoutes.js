const express = require("express");
const router = express.Router();
const prisma = require("../lib/prisma");

router.post("/khalti/initiate", async (req, res) => {
  try {
    console.log("Khalti initiate body:", req.body);

    const { orderId } = req.body;

    if (!orderId) {
      return res.status(400).json({ message: "orderId is required" });
    }

    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: { items: true },
    });

    console.log("Order found:", order);

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    const payload = {
      return_url: `${process.env.BACKEND_URL}/api/payments/khalti/return`,
      website_url: process.env.FRONTEND_URL,
      amount: order.totalAmount * 100,
      purchase_order_id: order.orderNumber,
      purchase_order_name: `Order ${order.orderNumber}`,
      customer_info: {
        name: order.fullName,
        email: order.email,
        phone: order.phone,
      },
      product_details: order.items.map((item) => ({
        identity: item.productId,
        name: item.productName,
        total_price: item.totalPrice * 100,
        quantity: item.quantity,
        unit_price: item.unitPrice * 100,
      })),
    };

    console.log("Khalti payload:", payload);
    console.log("KHALTI_SECRET_KEY exists:", !!process.env.KHALTI_SECRET_KEY);

    const khaltiRes = await fetch(
      "https://dev.khalti.com/api/v2/epayment/initiate/",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Key ${process.env.KHALTI_SECRET_KEY}`,
        },
        body: JSON.stringify(payload),
      }
    );

    console.log("Khalti status:", khaltiRes.status);

    const data = await khaltiRes.json();
    console.log("Khalti response:", data);

    if (!khaltiRes.ok) {
      return res.status(400).json({
        message: data.detail || data.message || "Khalti request failed",
      });
    }

    await prisma.order.update({
      where: { id: order.id },
      data: {
        paymentMethod: "KHALTI",
        paymentStatus: "PENDING",
        paymentSessionId: data.pidx,
      },
    });

    res.json({
      paymentUrl: data.payment_url,
      pidx: data.pidx,
    });
  } catch (error) {
    console.error("Khalti initiate error:", error);
    res
      .status(500)
      .json({ message: error.message || "Failed to initiate payment" });
  }
});
router.get("/khalti/return", async (req, res) => {
  try {
    const { pidx } = req.query;

    if (!pidx) {
      return res.redirect(`${process.env.FRONTEND_URL}/order-failed`);
    }

    const lookupRes = await fetch(
      "https://dev.khalti.com/api/v2/epayment/lookup/",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Key ${process.env.KHALTI_SECRET_KEY}`,
        },
        body: JSON.stringify({ pidx }),
      }
    );

    const lookup = await lookupRes.json();

    const order = await prisma.order.findFirst({
      where: { paymentSessionId: String(pidx) },
    });

    if (!order) {
      return res.redirect(`${process.env.FRONTEND_URL}/order-failed`);
    }

    if (lookup.status === "Completed") {
      await prisma.order.update({
        where: { id: order.id },
        data: {
          paymentStatus: "PAID",
          gatewayTransactionId: lookup.transaction_id || null,
          gatewayReference: lookup.idx || null,
          paidAt: new Date(),
        },
      });

      return res.redirect(`${process.env.FRONTEND_URL}/order-success`);
    }

    await prisma.order.update({
      where: { id: order.id },
      data: {
        paymentStatus: "FAILED",
      },
    });

    return res.redirect(`${process.env.FRONTEND_URL}/order-failed`);
  } catch (error) {
    console.error("Khalti return error:", error);
    return res.redirect(`${process.env.FRONTEND_URL}/order-failed`);
  }
});

module.exports = router;
