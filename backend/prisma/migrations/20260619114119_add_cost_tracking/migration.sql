-- AlterTable
ALTER TABLE "OrderItem" ADD COLUMN     "purchaseCost" INTEGER;

-- AlterTable
ALTER TABLE "Product" ADD COLUMN     "costPrice" INTEGER;

-- AlterTable
ALTER TABLE "ProductVariant" ADD COLUMN     "costPrice" INTEGER;
