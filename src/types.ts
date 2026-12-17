export type Page = "dashboard" | "makeup" | "attire" | "finance" | "reports" | "settings";

export type FinanceTab =
  | "Semua"
  | "Pemasukan Makeup"
  | "Pengeluaran Makeup"
  | "Pemasukan Attire"
  | "Pengeluaran Attire";

export type MakeupCategory = "Bridal Makeup" | "Engagement" | "Graduation" | "Party Makeup";

export type AttireCategory = "Kebaya" | "Evening Gown" | "Bridal Gown" | "Accessories";

export type AttireSize = "XS" | "S" | "M" | "L" | "XL" | "All Size";

export type AttireStatus = "Available" | "Booked" | "Maintenance";

export type TransactionKind = "in" | "out";

export type TransactionCategory = "makeup" | "attire";

export type TransactionStatus = "Lunas" | "DP" | "Selesai";

export type ReportPeriod = "Harian" | "Mingguan" | "Bulanan" | "Tahunan";

export interface MakeupItem {
  id: string;
  name: string;
  type: MakeupCategory;
  date: string;
  isoDate: string;
  image: string;
  notes?: string;
}

export interface AttireItem {
  id: string;
  name: string;
  code: string;
  category: AttireCategory;
  size: AttireSize;
  price: number;
  status: AttireStatus;
  image: string;
  notes?: string;
}

export interface Transaction {
  id: string;
  name: string;
  service: string;
  date: string;
  isoDate: string;
  amount: number;
  status: TransactionStatus;
  kind: TransactionKind;
  category: TransactionCategory;
}

export interface BusinessSettings {
  businessName: string;
  adminName: string;
  email: string;
  whatsapp: string;
  address: string;
  avatar?: string;
  logo?: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  time: string;
  read: boolean;
  targetPage?: Page;
}
