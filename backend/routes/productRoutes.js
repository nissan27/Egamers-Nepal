const express = require("express");
const router = express.Router();
const prisma = require("../lib/prisma");

router.get("/", async (req, res) => {
  try {
    const { category, search } = req.query;

    const where = {
      isActive: true,
    };

    if (category && category !== "All") {
      where.category = {
        name: category,
      };
    }

    if (search) {
      where.name = {
        contains: search,
        mode: "insensitive",
      };
    }

    const products = await prisma.product.findMany({
      where,
      include: {
        category: true,
        variants: {
          where: { isActive: true },
          orderBy: { sortOrder: "asc" },
        },
        _count: {
          select: {
            giftCodes: {
              where: { status: "AVAILABLE" },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    const formattedProducts = products.map((product) => ({
      id: product.id,
      name: product.name,
      slug: product.slug,
      description: product.description,
      image: product.image,
      type: product.type,
      price: product.basePrice,
      costPrice: product.costPrice,
      stock:
        product.type === "giftcard"
          ? product._count.giftCodes
          : product.stockQuantity,

      automationSupported: product.automationSupported,
      fulfillmentMode: product.fulfillmentMode,

      requiresPlayerId: product.requiresPlayerId,
      category: product.category.name,
      variants: product.variants.map((variant) => ({
        id: variant.id,
        label: variant.label,
        price: variant.price,
      })),
    }));

    res.json(formattedProducts);
  } catch (error) {
    console.error("GET /api/products error:", error);
    res.status(500).json({ message: "Failed to fetch products" });
  }
});

router.get("/categories", async (req, res) => {
  try {
    const categories = await prisma.category.findMany({
      orderBy: { name: "asc" },
    });

    const formattedCategories = [
      "All",
      ...categories.map((category) => category.name),
    ];

    res.json(formattedCategories);
  } catch (error) {
    console.error("GET /api/products/categories error:", error);
    res.status(500).json({ message: "Failed to fetch categories" });
  }
});

router.post("/categories", async (req, res) => {
  try {
    const { name } = req.body;

    if (!name) {
      return res.status(400).json({ message: "Category name is required" });
    }

    const existingCategory = await prisma.category.findUnique({
      where: { name },
    });

    if (existingCategory) {
      return res.status(400).json({ message: "Category already exists" });
    }

    const slug = name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-");

    const category = await prisma.category.create({
      data: {
        name,
        slug,
      },
    });

    res.status(201).json(category);
  } catch (error) {
    console.error("POST /api/products/categories error:", error);
    res.status(500).json({ message: "Failed to create category" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const product = await prisma.product.findUnique({
      where: { id: req.params.id },
      include: {
        category: true,
        variants: {
          where: { isActive: true },
          orderBy: { sortOrder: "asc" },
        },
      },
    });

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    const formattedProduct = {
      id: product.id,
      name: product.name,
      slug: product.slug,
      description: product.description,
      image: product.image,
      type: product.type,
      price: product.basePrice,
      costPrice: product.costPrice,
      fulfillmentMode: product.fulfillmentMode,
      requiresPlayerId: product.requiresPlayerId,
      category: product.category.name,
      variants: product.variants.map((variant) => ({
        id: variant.id,
        label: variant.label,
        price: variant.price,
      })),
    };

    res.json(formattedProduct);
  } catch (error) {
    console.error("GET /api/products/:id error:", error);
    res.status(500).json({ message: "Failed to fetch product" });
  }
});

router.post("/", async (req, res) => {
  try {
    const { name, price, costPrice, category, image, description } = req.body;

    if (!name || !category || !image || !description) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const foundCategory = await prisma.category.findUnique({
      where: {
        name: category,
      },
    });

    if (!foundCategory) {
      return res.status(400).json({ message: "Invalid category" });
    }

    const slug = name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-");

    const automationSupported =
      category === "Direct Recharge" || category === "Gift Cards";

    const fulfillmentMode = automationSupported ? "AUTO" : "MANUAL";

    const newProduct = await prisma.product.create({
      data: {
        name,
        slug: `${slug}-${Date.now()}`,
        description,
        image,
        type: "general",
        basePrice: price ? Number(price) : null,
        costPrice: costPrice ? Number(costPrice) : null,
        categoryId: foundCategory.id,
        automationSupported,
        fulfillmentMode,
      },
      include: {
        category: true,
        variants: true,
      },
    });

    res.status(201).json({
      id: newProduct.id,
      name: newProduct.name,
      description: newProduct.description,
      image: newProduct.image,
      price: newProduct.basePrice,
      costPrice: newProduct.costPrice,
      category: newProduct.category.name,

      automationSupported: newProduct.automationSupported,
      fulfillmentMode: newProduct.fulfillmentMode,

      variants: [],
    });
  } catch (error) {
    console.error("POST /api/products error:", error);
    res.status(500).json({ message: "Failed to add product" });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const { name, price, costPrice, category, image, description } = req.body;

    if (!name || !category || !image || !description) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const foundCategory = await prisma.category.findUnique({
      where: { name: category },
    });

    if (!foundCategory) {
      return res.status(400).json({ message: "Invalid category" });
    }

    const updatedProduct = await prisma.product.update({
      where: { id: req.params.id },
      data: {
        name,
        description,
        image,
        basePrice: price ? Number(price) : null,
        costPrice: costPrice ? Number(costPrice) : null,
        categoryId: foundCategory.id,
      },
      include: {
        category: true,
        variants: true,
      },
    });

    res.json({
      id: updatedProduct.id,
      name: updatedProduct.name,
      description: updatedProduct.description,
      image: updatedProduct.image,
      price: updatedProduct.basePrice,
      costPrice: updatedProduct.costPrice,
      category: updatedProduct.category.name,
      variants: updatedProduct.variants.map((variant) => ({
        id: variant.id,
        label: variant.label,
        price: variant.price,
      })),
    });
  } catch (error) {
    console.error("PUT /api/products/:id error:", error);
    res.status(500).json({ message: "Failed to update product" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    await prisma.product.delete({
      where: { id: req.params.id },
    });

    res.json({ message: "Product deleted successfully" });
  } catch (error) {
    console.error("DELETE /api/products/:id error:", error);
    res.status(500).json({ message: "Failed to delete product" });
  }
});

router.put("/:id/fulfillment-mode", async (req, res) => {
  try {
    const { fulfillmentMode } = req.body;

    if (!["AUTO", "MANUAL"].includes(fulfillmentMode)) {
      return res.status(400).json({ message: "Invalid fulfillment mode" });
    }

    const updatedProduct = await prisma.product.update({
      where: { id: req.params.id },
      data: { fulfillmentMode },
    });

    res.json(updatedProduct);
  } catch (error) {
    console.error("PUT /api/products/:id/fulfillment-mode error:", error);
    res.status(500).json({ message: "Failed to update fulfillment mode" });
  }
});

module.exports = router;
