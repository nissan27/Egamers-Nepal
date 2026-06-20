const prisma = require("../lib/prisma");

async function main() {
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.cartItem.deleteMany();
  await prisma.wishlistItem.deleteMany();
  await prisma.productVariant.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();
  await prisma.user.deleteMany();

  const directRecharge = await prisma.category.create({
    data: {
      name: "Direct Recharge",
      slug: "direct-recharge",
    },
  });

  const giftCards = await prisma.category.create({
    data: {
      name: "Gift Cards",
      slug: "gift-cards",
    },
  });

  const consoles = await prisma.category.create({
    data: {
      name: "Consoles",
      slug: "consoles",
    },
  });

  const accessories = await prisma.category.create({
    data: {
      name: "Accessories",
      slug: "accessories",
    },
  });

  const subscriptions = await prisma.category.create({
    data: {
      name: "Subscriptions",
      slug: "subscriptions",
    },
  });

  await prisma.product.create({
    data: {
      name: "PUBG UC Recharge",
      slug: "pubg-uc-recharge",
      description: "Instant UC top-up for PUBG Mobile accounts.",
      image: "images/products/uc.jpg",
      type: "topup",
      requiresPlayerId: true,
      categoryId: directRecharge.id,
      variants: {
        create: [
          { label: "60 UC", price: 168, sortOrder: 1 },
          { label: "325 UC", price: 845, sortOrder: 2 },
          { label: "660 UC", price: 1675, sortOrder: 3 },
          { label: "1800 UC", price: 4225, sortOrder: 4 },
        ],
      },
    },
  });

  await prisma.product.create({
    data: {
      name: "Free Fire Diamonds",
      slug: "free-fire-diamonds",
      description: "Instant Free Fire diamond top-up.",
      image: "images/products/freefire.jpg",
      type: "topup",
      requiresPlayerId: true,
      categoryId: directRecharge.id,
      variants: {
        create: [
          { label: "25 Diamonds", price: 55, sortOrder: 1 },
          { label: "50 Diamonds", price: 110, sortOrder: 2 },
          { label: "115 Diamonds", price: 149, sortOrder: 3 },
          { label: "240 Diamonds", price: 300, sortOrder: 4 },
          { label: "Weekly Membership", price: 300, sortOrder: 5 },
        ],
      },
    },
  });

  await prisma.product.create({
    data: {
      name: "Steam Gift Card",
      slug: "steam-gift-card",
      description: "Steam wallet top-up gift card.",
      image: "images/products/steamcard.jpg",
      type: "giftcard",
      basePrice: 2000,
      categoryId: giftCards.id,
    },
  });

  await prisma.product.create({
    data: {
      name: "PlayStation 5",
      slug: "playstation-5",
      description: "Next-gen gaming console with immersive performance.",
      image: "images/products/ps5.jpg",
      type: "console",
      basePrice: 80000,
      categoryId: consoles.id,
    },
  });

  await prisma.product.create({
    data: {
      name: "Gaming Headset",
      slug: "gaming-headset",
      description: "Comfortable gaming headset with powerful sound.",
      image: "images/products/headphones.jpg",
      type: "accessory",
      basePrice: 6000,
      categoryId: accessories.id,
    },
  });

  await prisma.product.create({
    data: {
      name: "Netflix Subscription",
      slug: "netflix-subscription",
      description: "Streaming subscription plans for entertainment.",
      image: "images/products/netflix.jpg",
      type: "subscription",
      categoryId: subscriptions.id,
      variants: {
        create: [
          { label: "Basic Plan", price: 799, sortOrder: 1 },
          { label: "Standard Plan", price: 1199, sortOrder: 2 },
          { label: "Premium Plan", price: 1599, sortOrder: 3 },
        ],
      },
    },
  });

  await prisma.user.create({
    data: {
      name: "Admin User",
      email: "admin@egamersnepal.com",
      passwordHash: "temporary_hash_replace_later",
      role: "ADMIN",
    },
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
