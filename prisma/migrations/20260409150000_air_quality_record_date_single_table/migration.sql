-- Satu sumber kebenaran: hapus tabel harian terpisah
DROP TABLE IF EXISTS "air_quality_daily";

-- Satu baris per stasiun per tanggal (UTC)
ALTER TABLE "air_quality" ADD COLUMN IF NOT EXISTS "record_date" DATE;

UPDATE "air_quality"
SET "record_date" = ("recorded_at" AT TIME ZONE 'UTC')::date
WHERE "record_date" IS NULL;

ALTER TABLE "air_quality" ALTER COLUMN "record_date" SET NOT NULL;

DROP INDEX IF EXISTS "air_quality_station_uid_key";

CREATE UNIQUE INDEX "air_quality_station_uid_record_date_key" ON "air_quality"("station_uid", "record_date");

CREATE INDEX IF NOT EXISTS "air_quality_station_uid_idx" ON "air_quality"("station_uid");
