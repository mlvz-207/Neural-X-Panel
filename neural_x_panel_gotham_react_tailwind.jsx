import React, { useMemo, useState } from "react";

/**
 * NeuralX Global — Global Operations Panel (Modern Glassmorphism Design)
 * Single-file React component using Tailwind CSS with Vimeo animated background.
 * - Sidebar (Dashboard, Pagos, Transferencias)
 * - Drawers for Pagos & Transferencias (responsive, full-screen on mobile)
 * - Dashboard with consolidated balance, metrics, in-transit card, profile list
 * - Glassmorphism design with animated video background
 * - Accessible modals/drawers, basic validation, keyboard support
 *
 * Notes:
 * - Assumes Tailwind is configured in the host app.
 * - No external libs required.
 */

// -------------------------------
// Demo Data (Single Source of Truth)
// -------------------------------
const DATA = {
  meta: {
    brand: "NeuralX Global",
    bank_main: "Swissquote",
    owner_name: "Miguel Álvarez",
    total_consolidated_balance: 21152133.0,
    outgoing_in_transit: 4453606.1,
  },
  profiles: [
    {
      id: "edson",
      name: "Edson Marcelino Romero Ochoa",
      balance_total: 1196320.15,
      balance_available: 1196320.15,
      account_id: "acct_1SKC1H8QjWAB0uV",
      bank: "BBVA",
      bank_icon_url:
        "https://raw.githubusercontent.com/mlvz-207/neuralx-assets/main/BBVA-icon.jpeg",
      country: "México",
      email: "edsonm@neuralxglobal.com",
      status: "Activo",
    },
    {
      id: "luis",
      name: "Luis Guillermo Carreon Fernandez",
      balance_total: 731000.0,
      balance_available: 731000.0,
      account_id: "acct_1SKBKy1eN6biyOsn",
      bank: "BBVA",
      bank_icon_url:
        "https://raw.githubusercontent.com/mlvz-207/neuralx-assets/main/BBVA-icon.jpeg",
      country: "México",
      email: "cimenta@neuralxglobal.com",
      status: "Activo",
    },
    {
      id: "lauret",
      name: "Distribuidora de Medicamentos Lauret SA de CV",
      balance_total: 2041275.0,
      balance_available: 2041275.0,
      account_id: "acct_1RlEJD003sSsjTjj",
      bank: "Banregio",
      bank_icon_url:
        "https://raw.githubusercontent.com/mlvz-207/neuralx-assets/main/Banregio-icon.png",
      country: "México",
      email: "lauret@neuralxglobal.com",
      status: "Activo",
    },
    {
      id: "jose",
      name: "José Dicarlos Ochoa",
      balance_total: 485011.0,
      balance_available: 485011.0,
      account_id: "acct_1SLC1iiVTtI441E",
      bank: "Banamex",
      bank_icon_url:
        "https://raw.githubusercontent.com/mlvz-207/neuralx-assets/main/Banamex-icon.jpeg",
      country: "México",
      email: "dicarloochoa@neuralxglobal.com",
      status: "Activo",
    },
  ],
  payment_sections: [
    "Pago fácil",
    "Transferencia en Suiza y Liechtenstein",
    "Transferencia a una cuenta de Swissquote",
    "Transferencia internacional",
  ],
  movement_status_texts: {
    outbound_title: "En tránsito al banco",
    outbound_subtitle: "(en proceso de validación interno)",
  },
};

// Tailwind helpers for Glassmorphism design
const TW = {
  // Glass effect with backdrop blur
  glass: "bg-white/10 backdrop-blur-xl border border-white/20 shadow-2xl",
  glassDark: "bg-black/30 backdrop-blur-xl border border-white/10 shadow-2xl",
  glassLight: "bg-white/20 backdrop-blur-md border border-white/30",

  // Text colors
  text: "text-white",
  textDim: "text-white/70",
  textMuted: "text-white/50",

  // Accent colors - more vibrant for modern look
  accent: "text-cyan-400",
  accentBg: "bg-cyan-500",
  success: "text-emerald-400",
  successBg: "bg-emerald-500",
  warn: "text-amber-400",
  warnBg: "bg-amber-500",
  danger: "text-rose-400",
  dangerBg: "bg-rose-500",
};

const Logo = () => (
  <div className="flex items-center gap-3">
    <div className="relative">
      <img
        src="https://raw.githubusercontent.com/mlvz-207/neuralx-assets/main/logo%20neuralx%20solo.png"
        alt="NeuralX logo"
        className="h-10 w-10 object-contain drop-shadow-2xl"
      />
      <div className="absolute inset-0 bg-gradient-to-br from-cyan-400/20 to-purple-600/20 rounded-full blur-xl" />
    </div>
    <div>
      <span className={`text-xl font-bold ${TW.text} drop-shadow-lg`}>NeuralX</span>
      <div className="text-xs text-cyan-400 font-medium">Global Operations</div>
    </div>
  </div>
);

// -------------------------------
// Video Background Component
// -------------------------------
const VideoBackground = () => (
  <div className="fixed inset-0 z-0 overflow-hidden">
    <div className="absolute inset-0" style={{ padding: "56.25% 0 0 0", position: "relative" }}>
      <iframe
        src="https://player.vimeo.com/video/1136794443?badge=0&autopause=0&player_id=0&app_id=58479&autoplay=1&muted=1&loop=1&background=1"
        frameBorder="0"
        allow="autoplay; fullscreen; picture-in-picture; clipboard-write; encrypted-media; web-share"
        referrerPolicy="strict-origin-when-cross-origin"
        style={{
          position: "absolute",
          top: "50%",
          left: "50%",
          width: "100vw",
          height: "100vh",
          transform: "translate(-50%, -50%)",
          objectFit: "cover",
        }}
        title="fondo-framer"
      />
    </div>
    {/* Dark overlay to improve text readability */}
    <div className="absolute inset-0 bg-gradient-to-br from-black/60 via-black/50 to-purple-900/40" />
    <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-cyan-900/20 via-transparent to-transparent" />
  </div>
);

// -------------------------------
// Generic UI
// -------------------------------
function Drawer({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={`fixed inset-0 z-50 ${open ? "pointer-events-auto" : "pointer-events-none"}`}
      aria-hidden={!open}
    >
      {/* Backdrop */}
      <div
        onClick={onClose}
        className={`absolute inset-0 transition-all duration-300 ${
          open ? "bg-black/60 backdrop-blur-sm" : "bg-transparent"
        }`}
      />
      {/* Panel */}
      <aside
        className={`absolute right-0 top-0 h-full w-full sm:w-[520px] ${TW.glassDark} ${TW.text} shadow-2xl transition-transform duration-300 ease-out ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        <div className="flex items-center justify-between p-6 border-b border-white/20 bg-gradient-to-r from-cyan-500/10 to-purple-600/10">
          <h3 className="text-2xl font-bold tracking-tight bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">
            {title}
          </h3>
          <button
            onClick={onClose}
            className={`rounded-xl px-4 py-2 text-sm font-medium ${TW.glassLight} hover:bg-white/30 transition-all duration-200 hover:scale-105`}
            aria-label="Cerrar panel"
          >
            ✕ Cerrar
          </button>
        </div>
        <div className="h-[calc(100%-80px)] overflow-y-auto p-6">{children}</div>
      </aside>
    </div>
  );
}

function Modal({
  open,
  onClose,
  title,
  children,
  actions,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  actions?: React.ReactNode;
}) {
  return (
    <div className={`fixed inset-0 z-50 ${open ? "" : "hidden"}`}>
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`absolute left-1/2 top-1/2 w-[92%] max-w-lg -translate-x-1/2 -translate-y-1/2 ${
          TW.glassDark
        } ${TW.text} rounded-2xl shadow-2xl transform transition-all duration-300 ${
          open ? "scale-100 opacity-100" : "scale-95 opacity-0"
        }`}
      >
        <div className="p-6 border-b border-white/20 flex items-center justify-between bg-gradient-to-r from-cyan-500/10 to-purple-600/10">
          <h3 className="text-xl font-bold bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">
            {title}
          </h3>
          <button
            className={`px-3 py-1.5 ${TW.glassLight} rounded-lg hover:bg-white/30 transition-all`}
            onClick={onClose}
          >
            ✕
          </button>
        </div>
        <div className="p-6 space-y-4">{children}</div>
        {actions && <div className="p-6 border-t border-white/20">{actions}</div>}
      </div>
    </div>
  );
}

function StatCard({
  title,
  value,
  helper,
  footer,
  gradient = "from-cyan-500/10 to-blue-600/10",
}: {
  title: string;
  value: React.ReactNode;
  helper?: string;
  footer?: React.ReactNode;
  gradient?: string;
}) {
  return (
    <div className={`${TW.glass} rounded-2xl p-6 hover:bg-white/15 transition-all duration-300 hover:scale-[1.02] hover:shadow-cyan-500/20 hover:shadow-2xl`}>
      <div className={`absolute inset-0 bg-gradient-to-br ${gradient} rounded-2xl opacity-50`} />
      <div className="relative">
        <div className="text-xs uppercase tracking-[0.15em] text-cyan-300/80 font-semibold">
          {title}
        </div>
        <div className="mt-3 text-3xl font-black bg-gradient-to-r from-white to-cyan-100 bg-clip-text text-transparent drop-shadow-lg">
          {value}
        </div>
        {helper && <div className={`mt-2 text-sm ${TW.textDim}`}>{helper}</div>}
        {footer && <div className="mt-4 text-sm font-medium">{footer}</div>}
      </div>
    </div>
  );
}

// Small bank chip
const BankChip = ({ name, icon }: { name: string; icon?: string }) => (
  <span className={`inline-flex items-center gap-2 rounded-full ${TW.glass} px-3 py-1.5 text-xs font-medium`}>
    {icon ? (
      <img src={icon} alt={name} className="h-5 w-5 rounded-full object-cover ring-2 ring-white/30" />
    ) : (
      <span className="h-5 w-5 rounded-full bg-gradient-to-br from-cyan-400 to-purple-500" />
    )}
    {name}
  </span>
);

// Currency formatter (MXN default)
const fmt = (n: number, currency: string = "MXN") =>
  new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(n);

// -------------------------------
// Payment Form (used inside Drawer)
// -------------------------------
function PaymentForm({ section }: { section: string }) {
  const [beneficiario, setBeneficiario] = useState("");
  const [amount, setAmount] = useState("");
  const [currency, setCurrency] = useState("MXN");
  const [confirmOpen, setConfirmOpen] = useState(false);

  const validBenef = beneficiario.trim().length >= 6; // simple
  const n = Number(amount);
  const validAmount = Number.isFinite(n) && n > 0;
  const canNext = validBenef && validAmount;

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (canNext) setConfirmOpen(true);
  };

  return (
    <div>
      <div className={`mb-6 ${TW.glass} rounded-xl p-4`}>
        <div className="text-sm text-cyan-300 font-medium">
          Sección seleccionada
        </div>
        <div className="text-lg font-semibold mt-1">{section}</div>
      </div>
      <form className="space-y-5" onSubmit={onSubmit}>
        <div>
          <label className="block text-sm font-medium mb-2 text-cyan-300">
            Beneficiario / IBAN / Cuenta
          </label>
          <input
            value={beneficiario}
            onChange={(e) => setBeneficiario(e.target.value)}
            placeholder="IBAN, QR-IBAN o texto"
            aria-invalid={!validBenef}
            className={`w-full rounded-xl ${TW.glass} px-4 py-3 outline-none focus:ring-2 focus:ring-cyan-400/50 transition-all ${TW.text} placeholder:text-white/40`}
          />
          {!validBenef && (
            <p className="mt-2 text-xs text-rose-400 font-medium">Mínimo 6 caracteres.</p>
          )}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-2 text-cyan-300">Importe</label>
            <input
              inputMode="decimal"
              value={amount}
              onChange={(e) => setAmount(e.target.value.replace(/,/g, "."))}
              placeholder="0.00"
              aria-invalid={!validAmount}
              className={`w-full rounded-xl ${TW.glass} px-4 py-3 outline-none focus:ring-2 focus:ring-cyan-400/50 transition-all ${TW.text} placeholder:text-white/40`}
            />
            {!validAmount && (
              <p className="mt-2 text-xs text-rose-400 font-medium">Ingrese un número válido.</p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium mb-2 text-cyan-300">Divisa</label>
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              className={`w-full rounded-xl ${TW.glass} px-4 py-3 outline-none ${TW.text} cursor-pointer`}
            >
              {['MXN','USD','EUR','CHF','GBP'].map((c) => (
                <option key={c} value={c} className="bg-slate-900">{c}</option>
              ))}
            </select>
          </div>
        </div>
        <div className="pt-3">
          <button
            type="submit"
            disabled={!canNext}
            className={`rounded-xl px-6 py-3 font-semibold ${TW.dangerBg} hover:brightness-110 disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-200 hover:scale-105 shadow-lg hover:shadow-rose-500/50`}
          >
            Siguiente →
          </button>
        </div>
      </form>

      <Modal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="Confirmar transferencia"
        actions={
          <div className="flex justify-end gap-3">
            <button
              className={`rounded-xl px-5 py-2.5 ${TW.glass} hover:bg-white/30 transition-all font-medium`}
              onClick={() => setConfirmOpen(false)}
            >
              Cancelar
            </button>
            <button
              className={`rounded-xl px-5 py-2.5 ${TW.accentBg} text-black font-bold hover:brightness-110 transition-all hover:scale-105 shadow-lg hover:shadow-cyan-500/50`}
              onClick={() => {
                // Simulated submit
                // eslint-disable-next-line no-console
                console.log("PAYMENT_CONFIRMED", { section, beneficiario, amount: Number(amount), currency });
                setConfirmOpen(false);
              }}
            >
              Confirmar
            </button>
          </div>
        }
      >
        <div className="space-y-3 text-sm">
          <div className={`flex items-center justify-between p-3 rounded-lg ${TW.glass}`}>
            <span className="text-cyan-300">Sección</span>
            <span className="font-semibold">{section}</span>
          </div>
          <div className={`flex items-center justify-between p-3 rounded-lg ${TW.glass}`}>
            <span className="text-cyan-300">Beneficiario</span>
            <span className="font-semibold">{beneficiario}</span>
          </div>
          <div className={`flex items-center justify-between p-3 rounded-lg ${TW.glass}`}>
            <span className="text-cyan-300">Importe</span>
            <span className="font-bold text-lg">{fmt(Number(amount), currency)}</span>
          </div>
          <div className="pt-2 text-xs text-white/60 italic">
            Al confirmar, la orden se enviará a validación interna.
          </div>
        </div>
      </Modal>
    </div>
  );
}

// -------------------------------
// Transfer drawer content
// -------------------------------
function ProfileTransferPanel({ profile }: { profile: (typeof DATA.profiles)[number] }) {
  // Distribution proportional to profile balance
  const totalBalances = useMemo(
    () => DATA.profiles.reduce((acc, p) => acc + p.balance_total, 0),
    []
  );
  const allocated = useMemo(() => {
    const share = profile.balance_total / totalBalances;
    return share * DATA.meta.outgoing_in_transit;
  }, [profile, totalBalances]);

  return (
    <div className="space-y-5">
      <div className={`${TW.glass} rounded-2xl p-5 hover:bg-white/15 transition-all`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <img
              src={profile.bank_icon_url}
              alt={profile.bank}
              className="h-12 w-12 rounded-full ring-4 ring-white/20 object-cover"
            />
            <div>
              <div className="font-bold text-lg">{profile.name}</div>
              <div className={`text-sm ${TW.textDim} flex items-center gap-2 mt-1`}>
                <span>{profile.bank}</span>
                <span className="text-white/30">•</span>
                <span className="font-mono text-xs">{profile.account_id}</span>
              </div>
            </div>
          </div>
          <BankChip name={profile.bank} icon={profile.bank_icon_url} />
        </div>
      </div>

      <div className={`${TW.glass} rounded-2xl p-5 border-l-4 border-cyan-400`}>
        <div className="flex items-start gap-3">
          <div className="h-10 w-10 rounded-full bg-gradient-to-br from-cyan-400 to-blue-500 flex items-center justify-center text-xl">
            ⏱
          </div>
          <div className="flex-1">
            <div className="text-sm font-bold text-cyan-300">Estatus del pago</div>
            <div className="text-lg font-semibold mt-1">{DATA.movement_status_texts.outbound_title}</div>
            <div className={`text-sm ${TW.textDim} mt-1`}>{DATA.movement_status_texts.outbound_subtitle}</div>
          </div>
        </div>
      </div>

      <div className={`${TW.glass} rounded-2xl p-5 bg-gradient-to-br from-purple-500/10 to-cyan-500/10`}>
        <div className="flex items-center gap-2 mb-4">
          <div className="text-lg font-bold">Desglose de distribución</div>
        </div>
        <div className={`text-sm ${TW.textDim} mb-3`}>
          Cantidad asignada desde el total en tránsito ({fmt(DATA.meta.outgoing_in_transit)}):
        </div>
        <div className="text-3xl font-black bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent mb-4">
          {fmt(allocated)}
        </div>
        <div className="h-3 rounded-full bg-white/10 overflow-hidden ring-1 ring-white/20">
          <div
            className="h-full bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-500 shadow-lg"
            style={{ width: `${Math.max(2, (allocated / DATA.meta.outgoing_in_transit) * 100)}%` }}
          />
        </div>
        <div className="mt-2 text-xs text-right text-cyan-300 font-medium">
          {((allocated / DATA.meta.outgoing_in_transit) * 100).toFixed(1)}%
        </div>
      </div>

      <div className={`${TW.glass} rounded-2xl p-5`}>
        <div className="text-lg font-bold mb-4">Saldos</div>
        <div className="grid grid-cols-2 gap-4">
          <div className="p-4 rounded-xl bg-gradient-to-br from-emerald-500/20 to-teal-500/20 border border-emerald-400/30">
            <div className="text-emerald-300 text-sm font-medium mb-1">Disponible</div>
            <div className="text-2xl font-bold">{fmt(profile.balance_available)}</div>
          </div>
          <div className="p-4 rounded-xl bg-gradient-to-br from-cyan-500/20 to-blue-500/20 border border-cyan-400/30">
            <div className="text-cyan-300 text-sm font-medium mb-1">Total</div>
            <div className="text-2xl font-bold">{fmt(profile.balance_total)}</div>
          </div>
        </div>
      </div>
    </div>
  );
}

// -------------------------------
// Main Component
// -------------------------------
export default function NeuralXOperationsPanel() {
  const [drawerPayments, setDrawerPayments] = useState(false);
  const [drawerTransfers, setDrawerTransfers] = useState(false);
  const [selectedPaymentSection, setSelectedPaymentSection] = useState<string | null>(null);
  const [selectedProfile, setSelectedProfile] = useState<(typeof DATA.profiles)[number] | null>(null);

  const totalProfiles = DATA.profiles.length;

  // Helper to open transfer detail quickly from cards
  const openProfile = (p: (typeof DATA.profiles)[number]) => {
    setSelectedProfile(p);
    setDrawerTransfers(true);
  };

  // Sum of balances to show distribution grid
  const totalBalances = useMemo(
    () => DATA.profiles.reduce((acc, p) => acc + p.balance_total, 0),
    []
  );

  return (
    <div className="min-h-screen relative">
      {/* Video Background */}
      <VideoBackground />

      {/* App Shell */}
      <div className="relative z-10 grid grid-cols-1 xl:grid-cols-[360px_1fr] min-h-screen">
        {/* Sidebar */}
        <aside className={`hidden xl:flex flex-col gap-6 ${TW.glassDark} border-r border-white/10 p-6 backdrop-blur-2xl`}>
          <div className="flex items-center justify-between">
            <Logo />
          </div>

          <nav className="pt-4 space-y-3 text-sm">
            <button className={`w-full text-left rounded-xl px-4 py-3 font-semibold ${TW.glass} bg-gradient-to-r from-cyan-500/20 to-blue-600/20 shadow-lg shadow-cyan-500/20`}>
              <span className="flex items-center gap-3">
                <span className="text-xl">📊</span>
                <span>Dashboard</span>
              </span>
            </button>
            <button
              className={`w-full text-left rounded-xl px-4 py-3 font-medium ${TW.glassLight} hover:bg-white/30 transition-all duration-200 hover:scale-[1.02]`}
              onClick={() => setDrawerPayments(true)}
            >
              <span className="flex items-center gap-3">
                <span className="text-xl">💳</span>
                <span>Pagos</span>
              </span>
            </button>
            <button
              className={`w-full text-left rounded-xl px-4 py-3 font-medium ${TW.glassLight} hover:bg-white/30 transition-all duration-200 hover:scale-[1.02]`}
              onClick={() => setDrawerTransfers(true)}
            >
              <span className="flex items-center gap-3">
                <span className="text-xl">🔄</span>
                <span>Transferencias</span>
              </span>
            </button>
          </nav>

          {/* Quick profile list */}
          <div className="pt-6">
            <div className="text-xs uppercase tracking-widest text-cyan-300 font-bold mb-4 flex items-center gap-2">
              <span className="h-px flex-1 bg-gradient-to-r from-transparent via-cyan-400/50 to-transparent" />
              <span>Perfiles</span>
              <span className="h-px flex-1 bg-gradient-to-r from-transparent via-cyan-400/50 to-transparent" />
            </div>
            <div className="space-y-3">
              {DATA.profiles.map((p) => (
                <button
                  key={p.id}
                  onClick={() => openProfile(p)}
                  className={`w-full text-left rounded-xl p-4 ${TW.glass} hover:bg-white/20 transition-all duration-200 hover:scale-[1.02] hover:shadow-lg hover:shadow-cyan-500/20`}
                >
                  <div className="flex items-center gap-3 mb-2">
                    <img src={p.bank_icon_url} alt={p.bank} className="h-8 w-8 rounded-full ring-2 ring-white/30" />
                    <div className="font-medium truncate flex-1">{p.name}</div>
                  </div>
                  <div className="text-xl font-bold bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
                    {fmt(p.balance_total)}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* Main */}
        <main className="p-6 sm:p-8 xl:p-10 overflow-y-auto">
          {/* Mobile Logo */}
          <div className="xl:hidden mb-8">
            <Logo />
          </div>

          {/* Header / Hero */}
          <div className="mb-8">
            <h1 className="text-5xl sm:text-6xl xl:text-7xl font-black tracking-tight bg-gradient-to-r from-white via-cyan-200 to-purple-200 bg-clip-text text-transparent drop-shadow-2xl">
              Global Operations
            </h1>
            <p className={`mt-4 text-lg ${TW.textDim} max-w-3xl`}>
              Comprehensive asset management and transaction tracking across all connected accounts.
            </p>
          </div>

          {/* Alert Banner */}
          <div className={`${TW.glass} rounded-2xl p-5 mb-8 flex items-start gap-4 border-l-4 border-amber-400 bg-gradient-to-r from-amber-500/10 to-orange-500/10`}>
            <div className="h-10 w-10 rounded-full bg-amber-500/20 flex items-center justify-center text-2xl flex-shrink-0">
              ⚠️
            </div>
            <div className="text-sm">
              <div className="font-bold text-lg text-amber-300">Transfer delay due to upcoming holiday</div>
              <div className={`${TW.textDim} mt-1`}>
                Mexico: Banks will be closed for Mexican Revolution on Monday. Transfers will be credited on the next business day.
              </div>
            </div>
          </div>

          {/* Summary Row */}
          <section className="grid grid-cols-1 gap-6 xl:grid-cols-4 mb-8">
            {/* Consolidated Balance Card (spans 2 cols on xl) */}
            <div className={`xl:col-span-2 ${TW.glass} rounded-3xl p-8 bg-gradient-to-br from-cyan-500/20 via-blue-600/20 to-purple-600/20 hover:shadow-2xl hover:shadow-cyan-500/30 transition-all duration-300`}>
              <div className="text-xs uppercase tracking-[0.15em] text-cyan-300 font-bold mb-2">
                Total Consolidated Balance
              </div>
              <div className="mt-3 text-4xl sm:text-6xl font-black bg-gradient-to-r from-white via-cyan-100 to-purple-100 bg-clip-text text-transparent drop-shadow-xl">
                MXN {DATA.meta.total_consolidated_balance.toLocaleString("es-MX", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </div>
              <div className="mt-6 flex flex-wrap gap-3">
                <button className={`rounded-xl px-5 py-2.5 ${TW.glass} hover:bg-white/30 font-medium transition-all duration-200 hover:scale-105 shadow-lg`}>
                  → Transferir
                </button>
                <button className={`rounded-xl px-5 py-2.5 ${TW.glass} hover:bg-white/30 font-medium transition-all duration-200 hover:scale-105 shadow-lg`}>
                  ＋ Agregar fondos
                </button>
                <button className={`rounded-xl px-5 py-2.5 ${TW.glass} hover:bg-white/30 font-medium transition-all duration-200 hover:scale-105 shadow-lg`}>
                  📊 Ver reportes
                </button>
                <button className={`rounded-xl px-5 py-2.5 ${TW.glass} hover:bg-white/30 font-medium transition-all duration-200 hover:scale-105 shadow-lg`}>
                  ⚙️ Gestionar
                </button>
              </div>
            </div>

            <StatCard
              title="Active accounts"
              value={<span>{totalProfiles}</span>}
              helper="All operational"
              gradient="from-emerald-500/10 to-teal-600/10"
            />
            <StatCard
              title="Available"
              value={<span>$0.00</span>}
              helper="In transit to bank"
              gradient="from-purple-500/10 to-pink-600/10"
            />
          </section>

          <section className="grid grid-cols-1 gap-6 mb-8">
            <StatCard
              title="Lifetime volume"
              value={<span>$4.4M</span>}
              footer={<span className={`flex items-center gap-2 ${TW.success}`}>
                <span className="text-2xl">↗</span>
                <span className="font-bold">+15% vs last month</span>
              </span>}
              gradient="from-cyan-500/10 to-blue-600/10"
            />
          </section>

          {/* Account Capsule */}
          <section className="mt-8 grid grid-cols-1 xl:grid-cols-3 gap-6 mb-8">
            <div className={`${TW.glass} rounded-2xl p-6 flex items-center justify-between hover:bg-white/15 transition-all duration-300 hover:scale-[1.02]`}>
              <div className="flex items-center gap-4">
                <div className="h-14 w-14 rounded-full bg-gradient-to-br from-cyan-400 to-purple-500 flex items-center justify-center text-2xl">
                  🏦
                </div>
                <div>
                  <div className="text-sm text-cyan-300 font-medium">Cuenta principal</div>
                  <div className="text-xl font-bold mt-1">{DATA.meta.brand} — {DATA.meta.bank_main}</div>
                  <div className={`text-xs ${TW.textDim} mt-1`}>
                    Titular: {DATA.meta.owner_name} · IBAN: CHxx xxxx xxxx xxxx xxxx x
                  </div>
                </div>
              </div>
              <BankChip name={DATA.meta.bank_main} />
            </div>

            <div className={`${TW.glass} rounded-2xl p-6 xl:col-span-2 bg-gradient-to-br from-purple-500/10 to-pink-600/10 hover:shadow-2xl hover:shadow-purple-500/20 transition-all duration-300`}>
              <div className="flex items-center justify-between mb-6">
                <div>
                  <div className="text-lg font-bold">En tránsito al banco</div>
                  <div className={`text-sm ${TW.textDim}`}>(en proceso de validación interno)</div>
                </div>
                <div className="text-3xl font-black bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                  {fmt(DATA.meta.outgoing_in_transit)}
                </div>
              </div>
              {/* Mini distribution by profile */}
              <div className="space-y-3">
                {DATA.profiles.map((p) => {
                  const alloc = (p.balance_total / totalBalances) * DATA.meta.outgoing_in_transit;
                  const percentage = (alloc / DATA.meta.outgoing_in_transit) * 100;
                  return (
                    <div key={p.id} className="flex items-center gap-3">
                      <div className="w-44 truncate text-sm font-medium">{p.name}</div>
                      <div className="flex-1 h-3 rounded-full bg-white/10 overflow-hidden ring-1 ring-white/20">
                        <div
                          className="h-full bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-500 shadow-lg"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                      <div className="w-32 text-right text-sm font-semibold">{fmt(alloc)}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Profiles grid */}
          <section className="mt-8">
            <h2 className="text-3xl font-black mb-6 bg-gradient-to-r from-white to-cyan-200 bg-clip-text text-transparent">
              Balance Summary
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
              {DATA.profiles.map((p) => (
                <div
                  key={p.id}
                  className={`${TW.glass} rounded-2xl p-6 hover:bg-white/15 transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl hover:shadow-cyan-500/20 cursor-pointer group`}
                  onClick={() => openProfile(p)}
                >
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <div className="min-w-0 flex-1">
                      <div className="font-bold truncate text-lg" title={p.name}>{p.name}</div>
                      <div className={`text-xs ${TW.textDim} truncate font-mono mt-1`}>{p.account_id}</div>
                    </div>
                    <img
                      src={p.bank_icon_url}
                      alt={p.bank}
                      className="h-10 w-10 rounded-full ring-2 ring-white/30 group-hover:ring-cyan-400/50 transition-all"
                    />
                  </div>
                  <div className="text-3xl font-black bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent mb-2">
                    {fmt(p.balance_total)}
                  </div>
                  <div className={`text-sm ${TW.textDim} mb-4`}>
                    Disponible {fmt(p.balance_available)}
                  </div>
                  <div className="flex gap-2">
                    <button
                      className={`flex-1 rounded-xl px-4 py-2.5 ${TW.glassLight} hover:bg-white/30 font-medium transition-all`}
                      onClick={(e) => { e.stopPropagation(); openProfile(p); }}
                    >
                      Ver estatus
                    </button>
                    <button
                      className={`rounded-xl px-4 py-2.5 ${TW.glassLight} hover:bg-white/30 font-medium transition-all`}
                      onClick={(e) => { e.stopPropagation(); setDrawerPayments(true); }}
                    >
                      💳
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Mobile Navigation */}
          <div className="xl:hidden fixed bottom-6 left-6 right-6 z-40">
            <div className={`${TW.glassDark} rounded-2xl p-4 flex items-center justify-around shadow-2xl`}>
              <button className="flex flex-col items-center gap-1 flex-1">
                <span className="text-2xl">📊</span>
                <span className="text-xs font-medium">Dashboard</span>
              </button>
              <button
                className="flex flex-col items-center gap-1 flex-1"
                onClick={() => setDrawerPayments(true)}
              >
                <span className="text-2xl">💳</span>
                <span className="text-xs font-medium">Pagos</span>
              </button>
              <button
                className="flex flex-col items-center gap-1 flex-1"
                onClick={() => setDrawerTransfers(true)}
              >
                <span className="text-2xl">🔄</span>
                <span className="text-xs font-medium">Transferencias</span>
              </button>
            </div>
          </div>
        </main>
      </div>

      {/* Payments Drawer */}
      <Drawer open={drawerPayments} onClose={() => { setDrawerPayments(false); setSelectedPaymentSection(null); }} title="Pagos">
        {!selectedPaymentSection ? (
          <div className="space-y-4">
            <div className="text-sm text-cyan-300 mb-4 font-medium">Selecciona una sección de pago</div>
            {DATA.payment_sections.map((s) => (
              <button
                key={s}
                onClick={() => setSelectedPaymentSection(s)}
                className={`w-full text-left rounded-xl px-5 py-4 ${TW.glass} hover:bg-white/20 transition-all duration-200 hover:scale-[1.02] font-medium`}
              >
                {s}
              </button>
            ))}
          </div>
        ) : (
          <div className="space-y-5">
            <button
              onClick={() => setSelectedPaymentSection(null)}
              className="text-sm text-cyan-400 hover:text-cyan-300 transition-colors flex items-center gap-2"
            >
              <span>←</span>
              <span className="underline">Volver a secciones</span>
            </button>
            <PaymentForm section={selectedPaymentSection} />
          </div>
        )}
      </Drawer>

      {/* Transfers Drawer */}
      <Drawer open={drawerTransfers} onClose={() => setDrawerTransfers(false)} title="Transferencias por perfil">
        {!selectedProfile ? (
          <div className="space-y-4">
            {DATA.profiles.map((p) => (
              <div key={p.id} className={`${TW.glass} rounded-2xl p-5 hover:bg-white/15 transition-all`}>
                <div className="flex items-center gap-4">
                  <img src={p.bank_icon_url} alt={p.bank} className="h-12 w-12 rounded-full ring-2 ring-white/30"/>
                  <div className="min-w-0 flex-1">
                    <div className="font-bold text-lg truncate" title={p.name}>{p.name}</div>
                    <div className={`text-sm ${TW.textDim} flex items-center gap-2 mt-1`}>
                      <span>{p.bank}</span>
                      <span className="text-white/30">•</span>
                      <span className="font-mono text-xs">{p.account_id}</span>
                    </div>
                  </div>
                  <button
                    className={`rounded-xl px-4 py-2.5 ${TW.glassLight} hover:bg-white/30 font-medium transition-all`}
                    onClick={() => setSelectedProfile(p)}
                  >
                    Ver estatus
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-5">
            <button
              onClick={() => setSelectedProfile(null)}
              className="text-sm text-cyan-400 hover:text-cyan-300 transition-colors flex items-center gap-2"
            >
              <span>←</span>
              <span className="underline">Volver a perfiles</span>
            </button>
            <ProfileTransferPanel profile={selectedProfile} />
          </div>
        )}
      </Drawer>
    </div>
  );
}
