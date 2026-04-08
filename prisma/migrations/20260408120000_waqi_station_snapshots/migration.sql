-- CreateTable
CREATE TABLE "waqi_station_snapshots" (
    "id" TEXT NOT NULL,
    "waqi_uid" INTEGER NOT NULL,
    "location" TEXT NOT NULL,
    "aqi" INTEGER NOT NULL,
    "category" TEXT NOT NULL,
    "latitude" DOUBLE PRECISION NOT NULL,
    "longitude" DOUBLE PRECISION NOT NULL,
    "observed_at" TIMESTAMP(3) NOT NULL,
    "synced_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "waqi_station_snapshots_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "waqi_station_snapshots_waqi_uid_key" ON "waqi_station_snapshots"("waqi_uid");

-- CreateIndex
CREATE INDEX "waqi_station_snapshots_aqi_idx" ON "waqi_station_snapshots"("aqi");

-- CreateIndex
CREATE INDEX "waqi_station_snapshots_observed_at_idx" ON "waqi_station_snapshots"("observed_at");
