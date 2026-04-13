import "dotenv/config";
import { DataSource } from "@prisma/client";
import { prisma } from "../lib/prisma"; 

const categoryFromAqi = (aqi: number): string => {
  if (aqi <= 50) return "bagus";
  if (aqi <= 100) return "sedang";
  if (aqi <= 200) return "tidak sehat";
  return "sangat tidak sehat";
}

const DEMO_DAYS = 90;

async function main() {
  // 1. Bersihkan data lama
  // await prisma.aqiRecord.deleteMany();
  // await prisma.syncLog.deleteMany();

  // 2. Pastikan ada Station (Data Snapshot)
  let stations = await prisma.station.findMany();
  
  if (stations.length === 0) {
    console.log("Seed: Menambah stasiun contoh...");
    await prisma.station.createMany({
      data: [
        { stationUid: -900001, name: "Jakarta Pusat (Demo)", latitude: -6.2, longitude: 106.8, source: DataSource.API },
        { stationUid: -900002, name: "Surabaya (Demo)", latitude: -7.2, longitude: 112.7, source: DataSource.API },
        { stationUid: -900003, name: "Bandung (Manual)", latitude: -6.9, longitude: 107.6, source: DataSource.MANUAL },
      ]
    });
    stations = await prisma.station.findMany();
  }

  const dailyRecords = [];
  const refDate = new Date();

  // 3. Generate Time Series 30 Hari (aqi_records)
  for (const s of stations) {
    for (let i = 0; i < DEMO_DAYS; i++) {
      const aqi = Math.floor(Math.random() * (150 - 20 + 1)) + 20;
      const date = new Date(refDate);
      date.setUTCDate(date.getUTCDate() - i);
      date.setUTCHours(0, 0, 0, 0);

      dailyRecords.push({
        stationId: s.id,
        aqiValue: aqi,
        category: categoryFromAqi(aqi),
        recordedAt: date,
      });
    }
  }

  // 4. Insert Batch
  await prisma.aqiRecord.createMany({ data: dailyRecords });

  // 5. Log Success
  await prisma.syncLog.create({
    data: {
      status: "SUCCESS",
      dataCount: dailyRecords.length,
    },
  });

  console.log(`✅ Seed Berhasil: ${stations.length} stasiun x ${DEMO_DAYS} hari = ${dailyRecords.length} records.`);
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());