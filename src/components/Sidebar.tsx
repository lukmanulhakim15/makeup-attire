import { useState } from "react";
import {
  Camera,
  ChevronDown,
  FileText,
  LayoutDashboard,
  LogIn,
  LogOut,
  Settings,
  Shirt,
  Sparkles,
  WalletCards,
  X,
} from "lucide-react";
import { FinanceTab, Page } from "../types";
import { Brand } from "./Common";

const navItems: { id: Page; label: string; icon: typeof LayoutDashboard }[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "makeup", label: "Hasil Makeup", icon: Camera },
  { id: "attire", label: "Koleksi Attire", icon: Shirt },
  { id: "finance", label: "Keuangan", icon: WalletCards },
  { id: "reports", label: "Laporan", icon: FileText },
  { id: "settings", label: "Pengaturan", icon: Settings },
];

const financeSubItems: FinanceTab[] = [
  "Semua",
  "Pemasukan Makeup",
  "Pengeluaran Makeup",
  "Pemasukan Attire",
  "Pengeluaran Attire",
];

export function Sidebar({
  isAdmin,
  page,
  setPage,
  financeTab,
  setFinanceTab,
  open,
  close,
  logout,
  onOpenLogin,
  businessName,
  logo,
}: {
  isAdmin: boolean;
  page: Page;
  setPage: (p: Page) => void;
  financeTab: FinanceTab;
  setFinanceTab: (tab: FinanceTab) => void;
  open: boolean;
  close: () => void;
  logout: () => void;
  onOpenLogin: () => void;
  businessName: string;
  logo?: string;
}) {
  const [financeExpanded, setFinanceExpanded] = useState(true);
  const visibleNavItems = isAdmin
    ? navItems
    : navItems.filter((item) => item.id === "makeup" || item.id === "attire");

  return (
    <>
      {open && (
        <button
          className="fixed inset-0 z-30 bg-[#2f292b]/30 backdrop-blur-sm lg:hidden"
          onClick={close}
          aria-label="Tutup menu"
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-[268px] flex-col border-r border-[#efe7e2] bg-[#fffdfb] px-5 py-7 transition-transform lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between px-2">
          <Brand businessName={businessName} logo={logo} />
          <button onClick={close} aria-label="Tutup navigasi" className="lg:hidden">
            <X size={20} />
          </button>
        </div>
        <nav className="mt-11 space-y-1.5 overflow-y-auto pr-1">
          <p className="px-3 pb-2 text-[10px] font-bold uppercase tracking-[.18em] text-[#b1a6a4]">
            Main menu
          </p>
          {visibleNavItems.map((item) => {
            const isFinance = item.id === "finance";
            return (
              <div key={item.id}>
                <button
                  onClick={() => {
                    if (isFinance) {
                      if (page === "finance") {
                        setFinanceExpanded((prev) => !prev);
                      } else {
                        setFinanceExpanded(true);
                        setPage("finance");
                      }
                    } else {
                      setPage(item.id);
                      close();
                    }
                  }}
                  className={`nav-item ${page === item.id ? "nav-item-active" : ""}`}
                >
                  <item.icon size={18} strokeWidth={1.8} />
                  <span>{item.label}</span>
                  {isFinance && (
                    <ChevronDown
                      className={`ml-auto transition-transform duration-200 ${
                        financeExpanded ? "rotate-180" : ""
                      }`}
                      size={15}
                    />
                  )}
                </button>
                {isFinance && financeExpanded && (
                  <div className="mt-1 space-y-0.5 pl-9 pr-1">
                    {financeSubItems.map((sub) => {
                      const active = page === "finance" && financeTab === sub;
                      return (
                        <button
                          key={sub}
                          onClick={() => {
                            setFinanceTab(sub);
                            setPage("finance");
                            close();
                          }}
                          className={`block w-full rounded-lg px-2.5 py-2 text-left text-[11px] transition ${
                            active
                              ? "bg-[#f8eeea] font-semibold text-[#9c5e63]"
                              : "text-[#8b7f81] hover:bg-[#faf4f1] hover:text-[#5b4f52]"
                          }`}
                        >
                          {sub}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>
        <div className="mt-auto pt-4">
          <div className="mb-5 rounded-2xl bg-[#f8efeb] p-4">
            <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-white text-[#ad7474] shadow-sm">
              <Sparkles size={17} />
            </div>
            <div className="text-xs font-semibold text-[#514649]">
              {isAdmin ? "Amanda Pro" : "Galeri Studio"}
            </div>
            <p className="mt-1 text-[10px] leading-4 text-[#938789]">
              {isAdmin
                ? "Semua data tersimpan otomatis di browser Anda."
                : "Jelajahi hasil makeup dan koleksi attire terbaru kami."}
            </p>
          </div>
          {isAdmin ? (
            <button onClick={logout} className="nav-item text-[#a0585e]">
              <LogOut size={18} />
              <span>Logout</span>
            </button>
          ) : (
            <button
              onClick={() => {
                close();
                onOpenLogin();
              }}
              className="nav-item text-[#9c5e63]"
            >
              <LogIn size={18} />
              <span>Login Admin</span>
            </button>
          )}
        </div>
      </aside>
    </>
  );
}
