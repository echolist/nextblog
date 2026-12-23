-- AlterTable
ALTER TABLE "Settings" ADD COLUMN     "siteLanguage" TEXT NOT NULL DEFAULT 'en',
ALTER COLUMN "homeHeadline" SET DEFAULT 'Blog',
ALTER COLUMN "homeCtaLabel" SET DEFAULT 'Read';
