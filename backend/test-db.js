const prisma = require("./lib/prisma");

async function main() {
  const products = await prisma.product.findMany({
    include: {
      category: true,
      variants: true,
    },
  });

  console.log(JSON.stringify(products, null, 2));
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
  });
