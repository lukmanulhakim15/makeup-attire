import { useEffect, useMemo, useRef, useState } from "react";
import { Check } from "lucide-react";
import { Dashboard } from "./components/Dashboard";
import { Finance } from "./components/Finance";
import { GalleryPage } from "./components/GalleryPage";
import { Login } from "./components/Login";
import { Reports } from "./components/Reports";
import { SettingsPage } from "./components/SettingsPage";
import { Sidebar } from "./components/Sidebar";
import { Topbar } from "./components/Topbar";
import { TransactionModal } from "./components/TransactionModal";
import {
  DEMO_ATTIRE_IDS,
  DEMO_MAKEUP_IDS,
  DEMO_NOTIFICATION_IDS,
  DEMO_TRANSACTION_IDS,
  initialAttireItems,
  initialMakeupItems,
  initialNotifications,
  initialSettings,
  initialTransactions,
} from "./data/seed";
import { usePersistentState } from "./hooks/usePersistentState";
import {
  AttireItem,
  BusinessSettings,
  FinanceTab,
  MakeupItem,
  NotificationItem,
  Page,
  Transaction,
} from "./types";

const AUTH_STORAGE_KEY = "amanda_auth_session";
const REMEMBER_EMAIL_KEY = "amanda_remembered_email";
const DEMO_PURGED_KEY = "amanda_demo_purged_v1";
const PUBLIC_PAGES: Page[] = ["makeup", "attire"];

function purgeDemoDataOnce() {
  try {
    if (window.localStorage.getItem(DEMO_PURGED_KEY) === "true") return;

    const stripById = <T extends { id: string }>(key: string, demoIds: Set<string>) => {
      const raw = window.localStorage.getItem(key);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        const filtered = parsed.filter((item: T) => !demoIds.has(item?.id));
        window.localStorage.setItem(key, JSON.stringify(filtered));
      }
    };

    stripById("amanda_makeup_items", DEMO_MAKEUP_IDS);
    stripById("amanda_attire_items", DEMO_ATTIRE_IDS);
    stripById("amanda_transactions", DEMO_TRANSACTION_IDS);
    stripById("amanda_notifications", DEMO_NOTIFICATION_IDS);
    window.localStorage.setItem(DEMO_PURGED_KEY, "true");
  } catch {
    // Ignore storage errors
  }
}

purgeDemoDataOnce();

function isPublicPage(page: Page): boolean {
  return PUBLIC_PAGES.includes(page);
}

function generateTransactionId(
  kind: Transaction["kind"],
  category: Transaction["category"],
): string {
  const prefix = kind === "in" ? "TRX" : "EXP";
  const cat = category === "makeup" ? "MM" : "AT";
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}-${cat}-${rand}`;
}

function AppShell({
  isAdmin,
  onOpenLogin,
  logout,
  settings,
  setSettings,
}: {
  isAdmin: boolean;
  onOpenLogin: () => void;
  logout: () => void;
  settings: BusinessSettings;
  setSettings: (next: BusinessSettings) => void;
}) {
  const [page, setPage] = useState<Page>(isAdmin ? "dashboard" : "makeup");
  const [financeTab, setFinanceTab] = useState<FinanceTab>("Semua");
  const [sidebar, setSidebar] = useState(false);
  const [toast, setToast] = useState("");
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    setPage((current) => {
      if (isAdmin) {
        return current === "makeup" || current === "attire" ? "dashboard" : current;
      }
      return isPublicPage(current) ? current : "makeup";
    });
  }, [isAdmin]);

  function navigate(nextPage: Page) {
    if (!isAdmin && !isPublicPage(nextPage)) {
      onOpenLogin();
      return;
    }
    setPage(nextPage);
  }

  const [makeupItems, setMakeupItems] = usePersistentState<MakeupItem[]>(
    "amanda_makeup_items",
    initialMakeupItems,
  );
  const [attireItems, setAttireItems] = usePersistentState<AttireItem[]>(
    "amanda_attire_items",
    initialAttireItems,
  );
  const [transactions, setTransactions] = usePersistentState<Transaction[]>(
    "amanda_transactions",
    initialTransactions,
  );
  const [notifications, setNotifications] = usePersistentState<NotificationItem[]>(
    "amanda_notifications",
    initialNotifications,
  );

  // Shared Transaction Modal state
  const [txModalOpen, setTxModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);
  const [txDefaultTab, setTxDefaultTab] = useState<FinanceTab | undefined>(undefined);

  const titles = useMemo(
    () => ({
      dashboard: "Dashboard",
      makeup: "Hasil Makeup",
      attire: "Koleksi Attire",
      finance: "Keuangan",
      reports: "Laporan",
      settings: "Pengaturan",
    }),
    [],
  );

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  function notify(message: string) {
    setToast(message);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(""), 2800);
  }

  function openNewTransaction(defaultTab?: FinanceTab) {
    setEditingTx(null);
    setTxDefaultTab(defaultTab);
    setTxModalOpen(true);
  }

  function openEditTransaction(tx: Transaction) {
    setEditingTx(tx);
    setTxDefaultTab(undefined);
    setTxModalOpen(true);
  }

  function handleSaveTransaction(payload: Omit<Transaction, "id"> & { id?: string }) {
    if (payload.id) {
      setTransactions((prev) =>
        prev.map((t) => (t.id === payload.id ? { ...payload, id: payload.id } : t)),
      );
      notify(`Transaksi ${payload.id} berhasil diperbarui`);
    } else {
      const id = generateTransactionId(payload.kind, payload.category);
      const created: Transaction = { ...payload, id };
      setTransactions((prev) => [created, ...prev]);
      setNotifications((prev) => [
        {
          id: `notif-${Date.now()}`,
          title: payload.kind === "in" ? "Pemasukan Baru" : "Pengeluaran Baru",
          message: `${payload.name} (${payload.service}) sebesar Rp${payload.amount.toLocaleString("id-ID")}.`,
          time: "Baru saja",
          read: false,
          targetPage: "finance",
        },
        ...prev,
      ]);
      notify(`Transaksi ${id} berhasil ditambahkan`);
    }
  }

  function handleDeleteTransaction(id: string) {
    setTransactions((prev) => prev.filter((t) => t.id !== id));
    notify(`Transaksi ${id} dihapus`);
  }

  function handleToggleTransactionStatus(id: string) {
    setTransactions((prev) =>
      prev.map((t) => {
        if (t.id !== id || t.kind !== "in") return t;
        const nextStatus = t.status === "DP" ? "Lunas" : "DP";
        notify(`Status ${t.id} diubah menjadi ${nextStatus}`);
        return { ...t, status: nextStatus };
      }),
    );
  }

  function handleResetDemo() {
    setMakeupItems(initialMakeupItems);
    setAttireItems(initialAttireItems);
    setTransactions(initialTransactions);
    setNotifications(initialNotifications);
    setSettings(initialSettings);
  }

  const activePage: Page = isAdmin ? page : isPublicPage(page) ? page : "makeup";

  return (
    <div className="min-h-screen bg-[#faf8f6] text-[#433a3d]">
      <Sidebar
        isAdmin={isAdmin}
        page={activePage}
        setPage={navigate}
        financeTab={financeTab}
        setFinanceTab={setFinanceTab}
        open={sidebar}
        close={() => setSidebar(false)}
        logout={logout}
        onOpenLogin={onOpenLogin}
        businessName={settings.businessName}
        logo={settings.logo}
      />
      <div className="lg:pl-[268px]">
        <Topbar
          isAdmin={isAdmin}
          title={titles[activePage]}
          menu={() => setSidebar(true)}
          adminName={settings.adminName}
          adminEmail={settings.email}
          adminAvatar={settings.avatar}
          notifications={notifications}
          onMarkRead={(id) =>
            setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)))
          }
          onMarkAllRead={() => setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))}
          onNavigate={navigate}
          onOpenNewTransaction={() => openNewTransaction()}
          onOpenLogin={onOpenLogin}
          onLogout={logout}
        />

        {isAdmin && activePage === "dashboard" && (
          <Dashboard
            adminName={settings.adminName}
            transactions={transactions}
            makeupItems={makeupItems}
            attireItems={attireItems}
            go={navigate}
            onOpenAdd={() => openNewTransaction()}
            onEditTransaction={openEditTransaction}
            onDeleteTransaction={handleDeleteTransaction}
            onToggleTransactionStatus={handleToggleTransactionStatus}
          />
        )}

        {(activePage === "makeup" || activePage === "attire") && (
          <GalleryPage
            type={activePage}
            canManage={isAdmin}
            makeupItems={makeupItems}
            attireItems={attireItems}
            onAddMakeup={(item) =>
              setMakeupItems((prev) => [{ ...item, id: `mk-${Date.now()}` }, ...prev])
            }
            onUpdateMakeup={(item) =>
              setMakeupItems((prev) => prev.map((m) => (m.id === item.id ? item : m)))
            }
            onDeleteMakeup={(id) => setMakeupItems((prev) => prev.filter((m) => m.id !== id))}
            onAddAttire={(item) =>
              setAttireItems((prev) => [{ ...item, id: `at-${Date.now()}` }, ...prev])
            }
            onUpdateAttire={(item) =>
              setAttireItems((prev) => prev.map((a) => (a.id === item.id ? item : a)))
            }
            onDeleteAttire={(id) => setAttireItems((prev) => prev.filter((a) => a.id !== id))}
            notify={notify}
          />
        )}

        {isAdmin && activePage === "finance" && (
          <Finance
            transactions={transactions}
            activeTab={financeTab}
            setActiveTab={setFinanceTab}
            onOpenAdd={openNewTransaction}
            onEdit={openEditTransaction}
            onDelete={handleDeleteTransaction}
            onToggleStatus={handleToggleTransactionStatus}
            notify={notify}
          />
        )}

        {isAdmin && activePage === "reports" && (
          <Reports transactions={transactions} notify={notify} />
        )}

        {isAdmin && activePage === "settings" && (
          <SettingsPage
            settings={settings}
            onSave={setSettings}
            onResetDemo={handleResetDemo}
            notify={notify}
          />
        )}
      </div>

      {isAdmin && (
        <TransactionModal
          open={txModalOpen}
          editing={editingTx}
          defaultTab={txDefaultTab}
          onClose={() => setTxModalOpen(false)}
          onSave={handleSaveTransaction}
        />
      )}

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-[60] flex items-center gap-3 rounded-2xl bg-[#3f3437] px-5 py-4 text-xs font-medium text-white shadow-2xl"
        >
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#b8787c]">
            <Check size={14} />
          </span>
          {toast}
        </div>
      )}
    </div>
  );
}

export default function App() {
  const [settings, setSettings] = usePersistentState<BusinessSettings>(
    "amanda_settings",
    initialSettings,
  );

  const [loggedIn, setLoggedIn] = useState<boolean>(() => {
    try {
      return (
        window.localStorage.getItem(AUTH_STORAGE_KEY) === "true" ||
        window.sessionStorage.getItem(AUTH_STORAGE_KEY) === "true"
      );
    } catch {
      return false;
    }
  });

  const [rememberedEmail, setRememberedEmail] = useState<string>(() => {
    try {
      return window.localStorage.getItem(REMEMBER_EMAIL_KEY) ?? "";
    } catch {
      return "";
    }
  });

  const [showLogin, setShowLogin] = useState<boolean>(() => {
    const hash = window.location.hash.toLowerCase();
    const path = window.location.pathname.toLowerCase();
    return hash === "#admin" || hash === "#login" || path === "/admin" || path === "/login";
  });

  useEffect(() => {
    let iconLink = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
    if (!iconLink) {
      iconLink = document.createElement("link");
      iconLink.rel = "icon";
      document.head.appendChild(iconLink);
    }
    iconLink.href = "/favicon.png?v=3";
  }, []);

  useEffect(() => {
    function syncHash() {
      const hash = window.location.hash.toLowerCase();
      if (!loggedIn && (hash === "#admin" || hash === "#login")) {
        setShowLogin(true);
      }
    }
    window.addEventListener("hashchange", syncHash);
    return () => window.removeEventListener("hashchange", syncHash);
  }, [loggedIn]);

  function openLoginScreen() {
    setShowLogin(true);
    if (window.location.hash !== "#admin") {
      window.history.replaceState(null, "", "#admin");
    }
  }

  function backToPublic() {
    setShowLogin(false);
    if (window.location.hash === "#admin" || window.location.hash === "#login") {
      window.history.replaceState(null, "", window.location.pathname);
    }
  }

  function handleLogin(email: string, remember: boolean) {
    try {
      if (remember) {
        window.localStorage.setItem(AUTH_STORAGE_KEY, "true");
        window.localStorage.setItem(REMEMBER_EMAIL_KEY, email);
        window.sessionStorage.removeItem(AUTH_STORAGE_KEY);
        setRememberedEmail(email);
      } else {
        window.sessionStorage.setItem(AUTH_STORAGE_KEY, "true");
        window.localStorage.removeItem(AUTH_STORAGE_KEY);
        window.localStorage.removeItem(REMEMBER_EMAIL_KEY);
        setRememberedEmail("");
      }
    } catch {
      // Ignore storage errors
    }
    setLoggedIn(true);
    setShowLogin(false);
    if (window.location.hash === "#admin" || window.location.hash === "#login") {
      window.history.replaceState(null, "", window.location.pathname);
    }
  }

  function handleLogout() {
    try {
      window.localStorage.removeItem(AUTH_STORAGE_KEY);
      window.sessionStorage.removeItem(AUTH_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
    setLoggedIn(false);
    setShowLogin(false);
  }

  if (!loggedIn && showLogin) {
    return (
      <Login
        onLogin={handleLogin}
        onBackToPublic={backToPublic}
        businessName={settings.businessName}
        logo={settings.logo}
        validEmail={settings.email}
        rememberedEmail={rememberedEmail}
      />
    );
  }

  return (
    <AppShell
      isAdmin={loggedIn}
      onOpenLogin={openLoginScreen}
      logout={handleLogout}
      settings={settings}
      setSettings={setSettings}
    />
  );
}
