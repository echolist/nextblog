-- AlterTable
ALTER TABLE "Page" ADD COLUMN     "canonicalUrl" TEXT,
ADD COLUMN     "keywords" TEXT,
ADD COLUMN     "metaDescription" TEXT,
ADD COLUMN     "ogDescription" TEXT,
ADD COLUMN     "ogImage" TEXT,
ADD COLUMN     "ogTitle" TEXT;

-- AlterTable
ALTER TABLE "Post" ADD COLUMN     "canonicalUrl" TEXT,
ADD COLUMN     "keywords" TEXT,
ADD COLUMN     "metaDescription" TEXT,
ADD COLUMN     "ogDescription" TEXT,
ADD COLUMN     "ogImage" TEXT,
ADD COLUMN     "ogTitle" TEXT;

-- AlterTable
ALTER TABLE "Settings" ADD COLUMN     "adsenseCode" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "siteCanonical" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "siteKeywords" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "siteOgDescription" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "siteOgImage" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "siteOgTitle" TEXT NOT NULL DEFAULT '';
