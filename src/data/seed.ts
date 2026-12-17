import { AttireItem, BusinessSettings, MakeupItem, NotificationItem, Transaction } from "../types";

export const initialMakeupItems: MakeupItem[] = [];

export const initialAttireItems: AttireItem[] = [];

export const initialTransactions: Transaction[] = [];

export const initialNotifications: NotificationItem[] = [];

export const DEMO_MAKEUP_IDS = new Set(["mk-1", "mk-2", "mk-3", "mk-4", "mk-5", "mk-6"]);
export const DEMO_ATTIRE_IDS = new Set(["at-1", "at-2", "at-3", "at-4"]);
export const DEMO_TRANSACTION_IDS = new Set([
  "TRX-MM-0628",
  "TRX-AT-0627",
  "EXP-MM-0128",
  "TRX-MM-0626",
  "EXP-AT-0121",
  "TRX-MM-0622",
  "TRX-AT-0619",
  "EXP-MM-0115",
  "EXP-AT-0112",
  "TRX-MM-0529",
  "TRX-AT-0524",
]);
export const DEMO_NOTIFICATION_IDS = new Set(["notif-1", "notif-2", "notif-3"]);

export const DEFAULT_AVATAR_URL =
  "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80";

export const DEFAULT_LOGO_URL = "/assets/amanda-logo.jpg";

export const initialSettings: BusinessSettings = {
  businessName: "Amanda Makeup & Attire",
  adminName: "Amanda Putri",
  email: "admin@amanda.id",
  whatsapp: "",
  address: "",
  avatar: DEFAULT_AVATAR_URL,
  logo: DEFAULT_LOGO_URL,
};
