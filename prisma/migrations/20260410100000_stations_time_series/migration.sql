-- Time series: Station + AqiRecord; remove legacy air_quality / daily.

DROP TABLE IF EXISTS "air_quality_daily";

CREATE TABLE "stations" (
    "id" TEXT NOT NULL,
    "station_uid" INTEGER NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "latitude" DOUBLE PRECISION NOT NULL,
    "longitude" DOUBLE PRECISION NOT NULL,
    "source" "DataSource" NOT NULL DEFAULT 'API',
    "last_sync_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "stations_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "stations_station_uid_key" ON "stations"("station_uid");

CREATE TABLE "aqi_records" (
    "id" TEXT NOT NULL,
    "aqi_value" INTEGER NOT NULL,
    "category" VARCHAR(50) NOT NULL,
    "recorded_at" TIMESTAMP(3) NOT NULL,
    "station_id" TEXT NOT NULL,

    CONSTRAINT "aqi_records_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "aqi_records_recorded_at_idx" ON "aqi_records"("recorded_at");

CREATE INDEX "aqi_records_station_id_idx" ON "aqi_records"("station_id");

ALTER TABLE "aqi_records" ADD CONSTRAINT "aqi_records_station_id_fkey" FOREIGN KEY ("station_id") REFERENCES "stations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Migrate dari air_quality jika masih ada (satu baris stasiun + banyak baris histori).
INSERT INTO "stations" ("id", "station_uid", "name", "latitude", "longitude", "source", "last_sync_at")
SELECT gen_random_uuid()::text,
       s."station_uid",
       s."station_name",
       s."latitude",
       s."longitude",
       s."source",
       s."last_sync_at"
FROM (
    SELECT DISTINCT ON ("station_uid") *
    FROM "air_quality"
    ORDER BY
        "station_uid",
        COALESCE("record_date", ("recorded_at" AT TIME ZONE 'UTC')::date) DESC
) s;

INSERT INTO "aqi_records" ("id", "aqi_value", "category", "recorded_at", "station_id")
SELECT gen_random_uuid()::text,
       a."aqi_value",
       a."category",
       a."recorded_at",
       st."id"
FROM "air_quality" a
INNER JOIN "stations" st ON st."station_uid" = a."station_uid";

DROP TABLE IF EXISTS "air_quality";
