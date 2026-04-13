export type ApiResponse<T> =
  | ({ success: true } & T)
  | { success: false; error: string };

export type HistoryRecord = {
  aqiValue: number;
  category: string;
  recordedAt: string;
};