-- AlterTable
ALTER TABLE "Settings" ADD COLUMN     "heroMediaType" TEXT NOT NULL DEFAULT 'image',
ADD COLUMN     "heroMediaUrl" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "heroOverlayOpacity" DOUBLE PRECISION NOT NULL DEFAULT 0.5;
