-- Drop legacy WAQI snapshot table if present
DROP TABLE IF EXISTS "waqi_station_snapshots";

-- CreateEnum
CREATE TYPE "DataSource" AS ENUM ('API', 'MANUAL');

-- CreateTable
CREATE TABLE "air_quality" (
    "id" TEXT NOT NULL,
    "station_uid" INTEGER NOT NULL,
    "station_name" VARCHAR(255) NOT NULL,
    "aqi_value" INTEGER NOT NULL,
    "category" VARCHAR(50) NOT NULL,
    "latitude" DOUBLE PRECISION NOT NULL,
    "longitude" DOUBLE PRECISION NOT NULL,
    "source" "DataSource" NOT NULL DEFAULT 'API',
    "recorded_at" TIMESTAMP(3) NOT NULL,
    "last_sync_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "air_quality_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sync_logs" (
    "id" SERIAL NOT NULL,
    "status" VARCHAR(20) NOT NULL,
    "data_count" INTEGER NOT NULL,
    "executed_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "sync_logs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "air_quality_station_uid_key" ON "air_quality"("station_uid");

-- CreateIndex
CREATE INDEX "air_quality_recorded_at_idx" ON "air_quality"("recorded_at");

-- CreateIndex
CREATE INDEX "air_quality_category_idx" ON "air_quality"("category");
