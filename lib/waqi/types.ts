/** Raw item from WAQI map/bounds `data` array. */
export type WaqiMapBoundsItem = {
  uid: number;
  lat: number;
  lon: number;
  aqi: string | number;
  station?: {
    name?: string;
    time?: string;
  };
};

/** Normalized row sebelum menyimpan ke `Station` + `AqiRecord` (sinkron API). */
export type CleanedWaqiRow = {
  stationUid: number;
  stationName: string;
  aqiValue: number;
  category: string;
  latitude: number;
  longitude: number;
  recordedAt: Date;
};
