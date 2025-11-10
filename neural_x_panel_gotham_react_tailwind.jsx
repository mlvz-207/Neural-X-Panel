import React, { useMemo, useState } from "react";

/**
 * NeuralX Global — Global Operations Panel (Gotham/Palantir style)
 * Single-file React component using Tailwind CSS.
 * - Sidebar (Dashboard, Pagos, Transferencias)
 * - Drawers for Pagos & Transferencias (responsive, full-screen on mobile)
 * - Dashboard with consolidated balance, metrics, in-transit card, profile list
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

// Tailwind helpers for the Gotham/Palantir look
const TW = {
  bgApp: "bg-[#0C0F14]",
  bgPanel: "bg-[#12161E]",
  border: "border border-white/10",
  text: "text-[#E7EAF3]",
  textDim: "text-[#A6AFC3]",
  accent: "text-[#29B6F6]",
  success: "text-[#35D07F]",
  warn: "text-[#F6A629]",
};

const Logo = () => (
  <div className="flex items-center gap-2">
    <img
      src="https://raw.githubusercontent.com/mlvz-207/neuralx-assets/main/logo%20neuralx%20solo.png"
      alt="NeuralX logo"
      className="h-6 w-6 object-contain"
    />
    <span className={`font-semibold ${TW.text}`}>NeuralX Global</span>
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
        className={`absolute inset-0 transition ${
          open ? "bg-black/40 backdrop-blur-[1px]" : "bg-transparent"
        }`}
      />
      {/* Panel */}
      <aside
        className={`absolute right-0 top-0 h-full w-full sm:w-[480px] ${TW.bgPanel} ${TW.text} ${
          TW.border
        } shadow-xl transition-transform duration-300 ease-out ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        <div className="flex items-center justify-between p-4 border-b border-white/10">
          <h3 className="text-lg font-semibold tracking-tight">{title}</h3>
          <button
            onClick={onClose}
            className="rounded-md px-3 py-1 text-sm bg-white/5 hover:bg-white/10"
            aria-label="Cerrar panel"
          >
            Cerrar
          </button>
        </div>
        <div className="h-[calc(100%-56px)] overflow-y-auto p-4">{children}</div>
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
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`absolute left-1/2 top-1/2 w-[92%] max-w-lg -translate-x-1/2 -translate-y-1/2 ${
          TW.bgPanel
        } ${TW.text} ${TW.border} rounded-xl shadow-2xl`}
      >
        <div className="p-5 border-b border-white/10 flex items-center justify-between">
          <h3 className="text-lg font-semibold">{title}</h3>
          <button className="px-3 py-1 bg-white/5 rounded-md" onClick={onClose}>
            Cerrar
          </button>
        </div>
        <div className="p-5 space-y-4">{children}</div>
        {actions && <div className="p-5 border-t border-white/10">{actions}</div>}
      </div>
    </div>
  );
}

function StatCard({
  title,
  value,
  helper,
  footer,
}: {
  title: string;
  value: React.ReactNode;
  helper?: string;
  footer?: React.ReactNode;
}) {
  return (
    <div className={`${TW.bgPanel} ${TW.border} rounded-xl p-5`}> 
      <div className="text-xs uppercase tracking-[0.12em] text-white/60">
        {title}
      </div>
      <div className="mt-2 text-2xl font-bold">{value}</div>
      {helper && <div className={`mt-1 text-sm ${TW.textDim}`}>{helper}</div>}
      {footer && <div className="mt-3 text-sm">{footer}</div>}
    </div>
  );
}

// Small bank chip
const BankChip = ({ name, icon }: { name: string; icon?: string }) => (
  <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-2 py-1 text-xs">
    {icon ? (
      <img src={icon} alt={name} className="h-4 w-4 rounded-sm object-cover" />
    ) : (
      <span className="h-4 w-4 rounded-sm bg-white/20" />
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
      <div className="mb-4 text-sm text-white/70">
        Sección: <span className="font-medium">{section}</span>
      </div>
      <form className="space-y-4" onSubmit={onSubmit}>
        <div>
          <label className="block text-sm mb-1">Beneficiario / IBAN / Cuenta</label>
          <input
            value={beneficiario}
            onChange={(e) => setBeneficiario(e.target.value)}
            placeholder="IBAN, QR-IBAN o texto"
            aria-invalid={!validBenef}
            className={`w-full rounded-lg bg-white/5 ${TW.border} px-3 py-2 outline-none focus:ring-2 focus:ring-sky-400`}
          />
          {!validBenef && (
            <p className="mt-1 text-xs text-red-400">Mínimo 6 caracteres.</p>
          )}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm mb-1">Importe</label>
            <input
              inputMode="decimal"
              value={amount}
              onChange={(e) => setAmount(e.target.value.replace(/,/g, "."))}
              placeholder="0.00"
              aria-invalid={!validAmount}
              className={`w-full rounded-lg bg-white/5 ${TW.border} px-3 py-2 outline-none focus:ring-2 focus:ring-sky-400`}
            />
            {!validAmount && (
              <p className="mt-1 text-xs text-red-400">Ingrese un número válido.</p>
            )}
          </div>
          <div>
            <label className="block text-sm mb-1">Divisa</label>
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              className={`w-full rounded-lg bg-white/5 ${TW.border} px-3 py-2 outline-none`}
            >
              {['MXN','USD','EUR','CHF','GBP'].map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
        </div>
        <div className="pt-2">
          <button
            type="submit"
            disabled={!canNext}
            className={`rounded-lg px-4 py-2 bg-[#F25A2B] hover:bg-[#e55124] disabled:opacity-40 disabled:cursor-not-allowed`}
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
          <div className="flex justify-end gap-2">
            <button
              className="rounded-lg px-4 py-2 bg-white/10 hover:bg-white/20"
              onClick={() => setConfirmOpen(false)}
            >
              Cancelar
            </button>
            <button
              className="rounded-lg px-4 py-2 bg-[#29B6F6] text-black font-semibold hover:brightness-110"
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
        <div className="space-y-2 text-sm">
          <div className="flex items-center justify-between">
            <span className="text-white/70">Sección</span>
            <span className="font-medium">{section}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-white/70">Beneficiario</span>
            <span className="font-medium">{beneficiario}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-white/70">Importe</span>
            <span className="font-semibold">{fmt(Number(amount), currency)}</span>
          </div>
          <div className="pt-2 text-xs text-white/60">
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
    <div className="space-y-4">
      <div className={`${TW.bgPanel} ${TW.border} rounded-xl p-4`}> 
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src={profile.bank_icon_url} alt={profile.bank} className="h-6 w-6 rounded-sm" />
            <div>
              <div className="font-semibold">{profile.name}</div>
              <div className={`text-xs ${TW.textDim}`}>{profile.bank} · {profile.account_id}</div>
            </div>
          </div>
          <BankChip name={profile.bank} icon={profile.bank_icon_url} />
        </div>
      </div>

      <div className={`${TW.bgPanel} ${TW.border} rounded-xl p-4 space-y-2`}>
        <div className="text-sm font-semibold">Estatus del pago</div>
        <div className="text-white/90">{DATA.movement_status_texts.outbound_title}</div>
        <div className={`text-xs ${TW.textDim}`}>{DATA.movement_status_texts.outbound_subtitle}</div>
      </div>

      <div className={`${TW.bgPanel} ${TW.border} rounded-xl p-4 space-y-3`}>
        <div className="text-sm font-semibold">Desglose de distribución</div>
        <div className={`text-xs ${TW.textDim}`}>Cantidad asignada desde el total en tránsito ({fmt(DATA.meta.outgoing_in_transit)}):</div>
        <div className="text-xl font-bold">{fmt(allocated)}</div>
        <div className="h-2 rounded bg-white/10 overflow-hidden">
          {/* proportional bar */}
          <div
            className="h-full bg-[#29B6F6]"
            style={{ width: `${Math.max(2, (allocated / DATA.meta.outgoing_in_transit) * 100)}%` }}
          />
        </div>
      </div>

      <div className={`${TW.bgPanel} ${TW.border} rounded-xl p-4 space-y-1`}>
        <div className="text-sm font-semibold">Saldos</div>
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div>
            <div className="text-white/60">Disponible</div>
            <div className="font-semibold">{fmt(profile.balance_available)}</div>
          </div>
          <div>
            <div className="text-white/60">Total</div>
            <div className="font-semibold">{fmt(profile.balance_total)}</div>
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
    <div className={`min-h-screen ${TW.bgApp} ${TW.text}`}> 
      {/* App Shell */}
      <div className="grid grid-cols-1 xl:grid-cols-[320px_1fr]">
        {/* Sidebar */}
        <aside className={`hidden xl:flex flex-col gap-4 ${TW.bgPanel} ${TW.border} p-4`}> 
          <div className="flex items-center justify-between">
            <Logo />
          </div>

          <nav className="pt-2 space-y-2 text-sm">
            <button className="w-full text-left rounded-lg px-3 py-2 bg-white/10">Dashboard</button>
            <button
              className="w-full text-left rounded-lg px-3 py-2 hover:bg-white/10"
              onClick={() => setDrawerPayments(true)}
            >
              Pagos
            </button>
            <button
              className="w-full text-left rounded-lg px-3 py-2 hover:bg-white/10"
              onClick={() => setDrawerTransfers(true)}
            >
              Transferencias
            </button>
          </nav>

          {/* Quick profile list */}
          <div className="pt-4">
            <div className="text-xs uppercase tracking-widest text-white/60 mb-2">Perfiles</div>
            <div className="space-y-2">
              {DATA.profiles.map((p) => (
                <button
                  key={p.id}
                  onClick={() => openProfile(p)}
                  className="w-full text-left rounded-lg p-3 bg-white/5 hover:bg-white/10 border border-white/10"
                >
                  <div className="font-medium truncate">{p.name}</div>
                  <div className={`text-xs ${TW.textDim}`}>{fmt(p.balance_total)}</div>
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* Main */}
        <main className="p-4 sm:p-6 xl:p-8">
          {/* Header / Hero */}
          <div className="mb-6">
            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight">Global Operations</h1>
            <p className={`mt-2 ${TW.textDim}`}>
              Comprehensive asset management and transaction tracking across all connected accounts.
            </p>
          </div>

          {/* Alert Banner */}
          <div className={`${TW.bgPanel} ${TW.border} rounded-xl p-4 mb-6 flex items-start gap-3`}>
            <span className={`${TW.warn}`}>⚠️</span>
            <div className="text-sm">
              <div className="font-semibold">Transfer delay due to upcoming holiday</div>
              <div className={`${TW.textDim}`}>Mexico: Banks will be closed for Mexican Revolution on Monday. Transfers will be credited on the next business day.</div>
            </div>
          </div>

          {/* Summary Row */}
          <section className="grid grid-cols-1 gap-4 xl:grid-cols-4">
            {/* Consolidated Balance Card (spans 2 cols on xl) */}
            <div className={`xl:col-span-2 ${TW.bgPanel} ${TW.border} rounded-2xl p-6`}> 
              <div className="text-xs uppercase tracking-[0.12em] text-white/60">Total Consolidated Balance</div>
              <div className="mt-2 text-3xl sm:text-5xl font-black">
                MXN {DATA.meta.total_consolidated_balance.toLocaleString("es-MX", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </div>
              <div className="mt-5 flex flex-wrap gap-2">
                <button className="rounded-lg px-4 py-2 bg-white/10 hover:bg-white/20">→ Transferir</button>
                <button className="rounded-lg px-4 py-2 bg-white/10 hover:bg-white/20">＋ Agregar fondos</button>
                <button className="rounded-lg px-4 py-2 bg-white/10 hover:bg-white/20">🗂️ Ver reportes</button>
                <button className="rounded-lg px-4 py-2 bg-white/10 hover:bg-white/20">⚙️ Gestionar</button>
              </div>
            </div>

            <StatCard title="Active accounts" value={<span>{totalProfiles}</span>} helper="All operational" />
            <StatCard title="Available" value={<span>$0.00</span>} helper="In transit to bank" />
            <StatCard
              title="Lifetime volume"
              value={<span>$4.4M</span>}
              footer={<span className={TW.success}>+15% vs last month</span>}
            />
          </section>

          {/* Account Capsule */}
          <section className="mt-6 grid grid-cols-1 xl:grid-cols-3 gap-4">
            <div className={`${TW.bgPanel} ${TW.border} rounded-xl p-5 flex items-center justify-between`}> 
              <div>
                <div className="text-sm text-white/60">Cuenta principal</div>
                <div className="text-lg font-semibold">{DATA.meta.brand} — {DATA.meta.bank_main}</div>
                <div className={`text-xs ${TW.textDim}`}>Titular: {DATA.meta.owner_name} · IBAN: CHxx xxxx xxxx xxxx xxxx x</div>
              </div>
              <BankChip name={DATA.meta.bank_main} />
            </div>

            <div className={`${TW.bgPanel} ${TW.border} rounded-xl p-5 xl:col-span-2`}> 
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm font-semibold">En tránsito al banco</div>
                  <div className={`text-xs ${TW.textDim}`}>(en proceso de validación interno)</div>
                </div>
                <div className="text-2xl font-bold">{fmt(DATA.meta.outgoing_in_transit)}</div>
              </div>
              {/* Mini distribution by profile */}
              <div className="mt-4 space-y-2">
                {DATA.profiles.map((p) => {
                  const alloc = (p.balance_total / totalBalances) * DATA.meta.outgoing_in_transit;
                  return (
                    <div key={p.id} className="flex items-center gap-3">
                      <div className="w-40 truncate text-sm">{p.name}</div>
                      <div className="flex-1 h-2 rounded bg-white/10 overflow-hidden">
                        <div className="h-full bg-[#29B6F6]" style={{ width: `${(alloc / DATA.meta.outgoing_in_transit) * 100}%` }} />
                      </div>
                      <div className="w-32 text-right text-sm">{fmt(alloc)}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Profiles grid */}
          <section className="mt-6">
            <h2 className="text-xl font-bold mb-3">Balance Summary</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
              {DATA.profiles.map((p) => (
                <div key={p.id} className={`${TW.bgPanel} ${TW.border} rounded-xl p-4`}>
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="font-semibold truncate" title={p.name}>{p.name}</div>
                      <div className={`text-xs ${TW.textDim} truncate`}>{p.account_id}</div>
                    </div>
                    <img src={p.bank_icon_url} alt={p.bank} className="h-6 w-6 rounded-sm" />
                  </div>
                  <div className="mt-3 text-2xl font-bold">{fmt(p.balance_total)}</div>
                  <div className={`text-xs ${TW.textDim}`}>Disponible {fmt(p.balance_available)}</div>
                  <div className="mt-4 flex gap-2">
                    <button className="flex-1 rounded-lg px-3 py-2 bg-white/10 hover:bg-white/20" onClick={() => openProfile(p)}>Ver estatus</button>
                    <button className="rounded-lg px-3 py-2 bg-white/10 hover:bg-white/20" onClick={() => setDrawerPayments(true)}>Pagar</button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </main>
      </div>

      {/* Payments Drawer */}
      <Drawer open={drawerPayments} onClose={() => { setDrawerPayments(false); setSelectedPaymentSection(null); }} title="Pagos">
        {!selectedPaymentSection ? (
          <div className="space-y-3">
            <div className="text-sm text-white/70 mb-2">Selecciona una sección de pago</div>
            {DATA.payment_sections.map((s) => (
              <button
                key={s}
                onClick={() => setSelectedPaymentSection(s)}
                className="w-full text-left rounded-lg px-4 py-3 bg-white/5 hover:bg-white/10 border border-white/10"
              >
                {s}
              </button>
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            <button
              onClick={() => setSelectedPaymentSection(null)}
              className="text-sm text-white/70 hover:underline"
            >
              ← Volver a secciones
            </button>
            <PaymentForm section={selectedPaymentSection} />
          </div>
        )}
      </Drawer>

      {/* Transfers Drawer */}
      <Drawer open={drawerTransfers} onClose={() => setDrawerTransfers(false)} title="Transferencias por perfil">
        {!selectedProfile ? (
          <div className="space-y-3">
            {DATA.profiles.map((p) => (
              <div key={p.id} className={`${TW.bgPanel} ${TW.border} rounded-xl p-4`}> 
                <div className="flex items-center gap-3">
                  <img src={p.bank_icon_url} alt={p.bank} className="h-8 w-8 rounded"/>
                  <div className="min-w-0 flex-1">
                    <div className="font-semibold truncate" title={p.name}>{p.name}</div>
                    <div className={`text-xs ${TW.textDim}`}>{p.bank} · {p.account_id}</div>
                  </div>
                  <button className="rounded-lg px-3 py-2 bg-white/10 hover:bg-white/20" onClick={() => setSelectedProfile(p)}>Ver estatus</button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            <button
              onClick={() => setSelectedProfile(null)}
              className="text-sm text-white/70 hover:underline"
            >
              ← Volver a perfiles
            </button>
            <ProfileTransferPanel profile={selectedProfile} />
          </div>
        )}
      </Drawer>
    </div>
  );
}
