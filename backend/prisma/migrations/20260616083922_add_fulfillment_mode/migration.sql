-- CreateEnum
CREATE TYPE "FulfillmentMode" AS ENUM ('MANUAL', 'AUTO');

-- AlterTable
ALTER TABLE "OrderItem" ADD COLUMN     "supplierMessage" TEXT,
ADD COLUMN     "supplierName" TEXT,
ADD COLUMN     "supplierOrderId" TEXT,
ADD COLUMN     "supplierStatus" TEXT;

-- AlterTable
ALTER TABLE "Product" ADD COLUMN     "fulfillmentMode" "FulfillmentMode" NOT NULL DEFAULT 'MANUAL';
