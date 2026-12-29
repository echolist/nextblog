-- Align the applied CommentRateLimit table with the Prisma model (id primary key).
ALTER TABLE "CommentRateLimit" ADD COLUMN "id" TEXT;
UPDATE "CommentRateLimit" SET "id" = md5(random()::text || clock_timestamp()::text) WHERE "id" IS NULL;
ALTER TABLE "CommentRateLimit" ALTER COLUMN "id" SET NOT NULL;
ALTER TABLE "CommentRateLimit" ADD CONSTRAINT "CommentRateLimit_pkey" PRIMARY KEY ("id");
