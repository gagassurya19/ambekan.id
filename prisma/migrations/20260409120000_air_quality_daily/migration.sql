-- CreateTable
CREATE TABLE "air_quality_daily" (
    "id" TEXT NOT NULL,
    "station_uid" INTEGER NOT NULL,
    "date" TIMESTAMP(3) NOT NULL,
    "aqi_value" INTEGER NOT NULL,
    "category" VARCHAR(50) NOT NULL,

    CONSTRAINT "air_quality_daily_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "air_quality_daily_station_uid_date_key" ON "air_quality_daily"("station_uid", "date");

-- CreateIndex
CREATE INDEX "air_quality_daily_date_idx" ON "air_quality_daily"("date");
