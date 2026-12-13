export interface UserRecord {
  id: number;
  name: string;
}

export interface MonthlyStatsView {
  month: string;
  currency: string;
  income: number;
  expense: number;
  count: number;
}