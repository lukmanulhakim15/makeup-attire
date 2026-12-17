import { useEffect, useRef, useState } from "react";
import { Bell, CheckCheck, ChevronDown, LogIn, LogOut, Menu, Plus, Settings } from "lucide-react";
import { DEFAULT_AVATAR_URL } from "../data/seed";
import { NotificationItem, Page } from "../types";

export function Topbar({
  isAdmin,
  title,
  menu,
  adminName,
  adminEmail,
  adminAvatar,
  notifications,
  onMarkRead,
  onMarkAllRead,
  onNavigate,
  onOpenNewTransaction,
  onOpenLogin,
  onLogout,
}: {
  isAdmin: boolean;
  title: string;
  menu: () => void;
  adminName: string;
  adminEmail: string;
  adminAvatar?: string;
  notifications: NotificationItem[];
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
  onNavigate: (page: Page) => void;
  onOpenNewTransaction: () => void;
  onOpenLogin: () => void;
  onLogout: () => void;
}) {
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
        setProfileOpen(false);
      }
    }
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setNotifOpen(false);
        setProfileOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleKey);
    };
  }, []);

  return (
    <header className="sticky top-0 z-20 flex h-[82px] items-center justify-between border-b border-[#eee7e3]/80 bg-[#faf8f6]/90 px-5 backdrop-blur-xl sm:px-8 lg:px-10">
      <div className="flex items-center gap-4">
        <button onClick={menu} aria-label="Buka menu" className="icon-btn lg:hidden">
          <Menu size={20} />
        </button>
        <div>
          <p className="text-[10px] uppercase tracking-[.18em] text-[#b28a84]">Amanda workspace</p>
          <h1 className="mt-1 text-lg font-semibold text-[#332d2f]">{title}</h1>
        </div>
      </div>

      <div ref={containerRef} className="relative flex items-center gap-2 sm:gap-4">
        {isAdmin ? (
          <>
            <div className="relative">
              <button
                type="button"
                aria-label="Notifikasi"
                onClick={() => {
                  setNotifOpen((prev) => !prev);
                  setProfileOpen(false);
                }}
                className="icon-btn relative"
              >
                <Bell size={18} />
                {unreadCount > 0 && (
                  <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-[#bd6d73] ring-2 ring-white" />
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 overflow-hidden rounded-2xl border border-[#eee5e0] bg-white shadow-xl">
                  <div className="flex items-center justify-between border-b border-[#f1e9e5] px-4 py-3">
                    <span className="text-xs font-semibold text-[#3f3538]">
                      Notifikasi {unreadCount > 0 ? `(${unreadCount})` : ""}
                    </span>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={onMarkAllRead}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#a15f64] hover:text-[#7f464b]"
                      >
                        <CheckCheck size={13} /> Tandai dibaca
                      </button>
                    )}
                  </div>
                  <div className="max-h-72 divide-y divide-[#f5efec] overflow-y-auto">
                    {notifications.length === 0 ? (
                      <p className="px-4 py-6 text-center text-xs text-[#9b8f91]">
                        Belum ada notifikasi.
                      </p>
                    ) : (
                      notifications.map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => {
                            onMarkRead(n.id);
                            if (n.targetPage) onNavigate(n.targetPage);
                            setNotifOpen(false);
                          }}
                          className={`block w-full px-4 py-3 text-left transition hover:bg-[#fcf8f6] ${
                            n.read ? "opacity-70" : "bg-[#fdf7f5]"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-[#413739]">{n.title}</span>
                            {!n.read && <span className="h-1.5 w-1.5 rounded-full bg-[#ad6d72]" />}
                          </div>
                          <p className="mt-1 text-[11px] leading-4 text-[#7c7173]">{n.message}</p>
                          <span className="mt-1.5 block text-[10px] text-[#a79c9d]">{n.time}</span>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="hidden h-8 w-px bg-[#e8dfda] sm:block" />

            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setProfileOpen((prev) => !prev);
                  setNotifOpen(false);
                }}
                className="flex items-center gap-3 rounded-xl px-1.5 py-1 transition hover:bg-[#f3ece8]"
              >
                <div className="h-9 w-9 overflow-hidden rounded-full bg-[#ead8cf] ring-2 ring-white">
                  <img
                    src={adminAvatar || DEFAULT_AVATAR_URL}
                    alt={adminName}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="hidden text-left sm:block">
                  <p className="text-xs font-semibold text-[#493f42]">{adminName}</p>
                  <p className="mt-0.5 text-[10px] text-[#998e90]">Administrator</p>
                </div>
                <ChevronDown size={14} className="hidden text-[#968b8c] sm:block" />
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-60 overflow-hidden rounded-2xl border border-[#eee5e0] bg-white p-1.5 shadow-xl">
                  <div className="border-b border-[#f3ece8] px-3 py-2.5">
                    <p className="text-xs font-semibold text-[#3f3538]">{adminName}</p>
                    <p className="mt-0.5 truncate text-[11px] text-[#968a8c]">{adminEmail}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onOpenNewTransaction();
                      setProfileOpen(false);
                    }}
                    className="mt-1 flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs text-[#594e50] hover:bg-[#faf4f1]"
                  >
                    <Plus size={15} /> Tambah Transaksi
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onNavigate("settings");
                      setProfileOpen(false);
                    }}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs text-[#594e50] hover:bg-[#faf4f1]"
                  >
                    <Settings size={15} /> Pengaturan Akun
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      onLogout();
                    }}
                    className="mt-1 flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-[#a0585e] hover:bg-[#fdf2f2]"
                  >
                    <LogOut size={15} /> Logout
                  </button>
                </div>
              )}
            </div>
          </>
        ) : (
          <button type="button" onClick={onOpenLogin} className="filter-btn">
            <LogIn size={15} /> Login Admin
          </button>
        )}
      </div>
    </header>
  );
}
