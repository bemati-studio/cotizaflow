"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import {
  ArrowUpRight,
  Building2,
  CalendarDays,
  CheckCircle2,
  CircleDollarSign,
  Download,
  Eye,
  FileText,
  LayoutDashboard,
  Package,
  Pencil,
  Plus,
  Search,
  Trash2,
  Users,
  WalletCards,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";

type View = "dashboard" | "clients" | "catalog" | "quotes" | "new-quote";
type QuoteStatus = "draft" | "sent" | "accepted" | "rejected";

type Client = {
  id: string;
  name: string;
  rut: string;
  email: string;
  phone: string;
  address: string;
};

type Service = {
  id: string;
  name: string;
  description: string;
  price: number;
  active: boolean;
};

type QuoteItem = {
  id: string;
  serviceId: string;
  description: string;
  quantity: number;
  unitPrice: number;
};

type Quote = {
  id: string;
  number: string;
  clientId: string;
  clientName: string;
  clientRut: string;
  issueDate: string;
  validUntil: string;
  status: QuoteStatus;
  discount: number;
  notes: string;
  items: QuoteItem[];
  subtotal: number;
  discountAmount: number;
  net: number;
  tax: number;
  total: number;
};

const initialClients: Client[] = [
  { id: "cl-1", name: "Constructora Horizonte", rut: "76.456.789-0", email: "contacto@horizonte.demo", phone: "+56 9 5555 0182", address: "Av. Los Robles 245, Valdivia" },
  { id: "cl-2", name: "Café Estación", rut: "77.102.334-5", email: "hola@cafeestacion.demo", phone: "+56 9 5555 0321", address: "Independencia 118, Paillaco" },
  { id: "cl-3", name: "Estudio Norte", rut: "76.998.410-2", email: "equipo@estudionorte.demo", phone: "+56 9 5555 0478", address: "Camilo Henríquez 802, Valdivia" },
];

const initialServices: Service[] = [
  { id: "sv-1", name: "Landing page corporativa", description: "Diseño y desarrollo responsive de una página informativa.", price: 650000, active: true },
  { id: "sv-2", name: "Mantención web mensual", description: "Actualizaciones de contenido, respaldo y revisión funcional.", price: 120000, active: true },
  { id: "sv-3", name: "Automatización de reportes", description: "Flujo para consolidar información y generar reportes periódicos.", price: 480000, active: true },
  { id: "sv-4", name: "Plan de pruebas QA", description: "Diseño de casos, ejecución funcional y reporte de incidencias.", price: 260000, active: true },
];

function quoteTotals(items: QuoteItem[], discount: number) {
  const subtotal = items.reduce((sum, item) => sum + Math.max(0, item.quantity) * Math.max(0, item.unitPrice), 0);
  const normalizedDiscount = Math.min(100, Math.max(0, discount));
  const discountAmount = Math.round(subtotal * (normalizedDiscount / 100));
  const net = subtotal - discountAmount;
  const tax = Math.round(net * 0.19);
  return { subtotal, discountAmount, net, tax, total: net + tax };
}

const quoteOneItems: QuoteItem[] = [
  { id: "it-1", serviceId: "sv-1", description: "Landing page corporativa", quantity: 1, unitPrice: 650000 },
  { id: "it-2", serviceId: "sv-2", description: "Mantención web mensual", quantity: 2, unitPrice: 120000 },
];
const quoteTwoItems: QuoteItem[] = [
  { id: "it-3", serviceId: "sv-3", description: "Automatización de reportes", quantity: 1, unitPrice: 480000 },
];
const quoteThreeItems: QuoteItem[] = [
  { id: "it-4", serviceId: "sv-4", description: "Plan de pruebas QA", quantity: 1, unitPrice: 260000 },
  { id: "it-5", serviceId: "sv-2", description: "Mantención web mensual", quantity: 1, unitPrice: 120000 },
];

const initialQuotes: Quote[] = [
  { id: "qt-1", number: "COT-2026-0003", clientId: "cl-1", clientName: "Constructora Horizonte", clientRut: "76.456.789-0", issueDate: "2026-08-25", validUntil: "2026-09-09", status: "sent", discount: 5, notes: "Vigencia de 15 días. Inicio sujeto a confirmación.", items: quoteOneItems, ...quoteTotals(quoteOneItems, 5) },
  { id: "qt-2", number: "COT-2026-0002", clientId: "cl-2", clientName: "Café Estación", clientRut: "77.102.334-5", issueDate: "2026-08-18", validUntil: "2026-09-02", status: "accepted", discount: 0, notes: "Entrega estimada en tres semanas.", items: quoteTwoItems, ...quoteTotals(quoteTwoItems, 0) },
  { id: "qt-3", number: "COT-2026-0001", clientId: "cl-3", clientName: "Estudio Norte", clientRut: "76.998.410-2", issueDate: "2026-08-11", validUntil: "2026-08-26", status: "draft", discount: 0, notes: "Cotización en preparación.", items: quoteThreeItems, ...quoteTotals(quoteThreeItems, 0) },
];

const statusLabels: Record<QuoteStatus, string> = {
  draft: "Borrador",
  sent: "Enviada",
  accepted: "Aceptada",
  rejected: "Rechazada",
};

const viewTitles: Record<View, { eyebrow: string; title: string; description: string }> = {
  dashboard: { eyebrow: "Resumen general", title: "Tu negocio, en orden.", description: "Cotiza, organiza y acompaña cada oportunidad desde una sola vista." },
  clients: { eyebrow: "Directorio comercial", title: "Clientes", description: "Mantén los datos de contacto disponibles para cada nueva propuesta." },
  catalog: { eyebrow: "Productos y servicios", title: "Catálogo", description: "Define tus servicios una vez y reutilízalos al cotizar." },
  quotes: { eyebrow: "Gestión comercial", title: "Cotizaciones", description: "Revisa, filtra y actualiza el avance de cada documento." },
  "new-quote": { eyebrow: "Nuevo documento", title: "Crear cotización", description: "Arma una propuesta profesional y calcula sus valores automáticamente." },
};

const currency = new Intl.NumberFormat("es-CL", { style: "currency", currency: "CLP", maximumFractionDigits: 0 });
const dateFormatter = new Intl.DateTimeFormat("es-CL", { day: "2-digit", month: "short", year: "numeric" });

function formatDate(value: string) {
  return dateFormatter.format(new Date(`${value}T12:00:00`));
}

function uid(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function Navigation({ view, setView }: { view: View; setView: (view: View) => void }) {
  const { setOpenMobile } = useSidebar();
  const items = [
    { id: "dashboard" as View, label: "Resumen", icon: LayoutDashboard },
    { id: "clients" as View, label: "Clientes", icon: Users },
    { id: "catalog" as View, label: "Catálogo", icon: Package },
    { id: "quotes" as View, label: "Cotizaciones", icon: FileText },
  ];

  return (
    <SidebarMenu>
      {items.map((item) => (
        <SidebarMenuItem key={item.id}>
          <SidebarMenuButton
            isActive={view === item.id}
            tooltip={item.label}
            onClick={() => {
              setView(item.id);
              setOpenMobile(false);
            }}
            className="cf-nav-button"
          >
            <item.icon />
            <span>{item.label}</span>
          </SidebarMenuButton>
        </SidebarMenuItem>
      ))}
    </SidebarMenu>
  );
}

function StatusBadge({ status }: { status: QuoteStatus }) {
  return <Badge variant="outline" className={`cf-status status-${status}`}>{statusLabels[status]}</Badge>;
}

function FlowMark({ className = "" }: { className?: string }) {
  return <span className={`cf-logo-mark ${className}`} aria-hidden="true"><Image src="/cotizaflow-mark.svg" alt="" width={64} height={64} /></span>;
}

export default function Home() {
  const [view, setView] = useState<View>("dashboard");
  const [clients, setClients] = useState<Client[]>(initialClients);
  const [services, setServices] = useState<Service[]>(initialServices);
  const [quotes, setQuotes] = useState<Quote[]>(initialQuotes);
  const [hydrated, setHydrated] = useState(false);
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | QuoteStatus>("all");
  const [selectedQuote, setSelectedQuote] = useState<Quote | null>(null);

  const [clientDialog, setClientDialog] = useState(false);
  const [editingClientId, setEditingClientId] = useState<string | null>(null);
  const [clientForm, setClientForm] = useState({ name: "", rut: "", email: "", phone: "", address: "" });

  const [serviceDialog, setServiceDialog] = useState(false);
  const [editingServiceId, setEditingServiceId] = useState<string | null>(null);
  const [serviceForm, setServiceForm] = useState({ name: "", description: "", price: 0, active: true });
  const [deleteTarget, setDeleteTarget] = useState<{ kind: "client" | "service"; id: string; name: string } | null>(null);

  const defaultValidUntil = useMemo(() => {
    const date = new Date();
    date.setDate(date.getDate() + 15);
    return date.toISOString().slice(0, 10);
  }, []);
  const [quoteClientId, setQuoteClientId] = useState(initialClients[0].id);
  const [quoteValidUntil, setQuoteValidUntil] = useState(defaultValidUntil);
  const [quoteDiscount, setQuoteDiscount] = useState(0);
  const [quoteNotes, setQuoteNotes] = useState("Vigencia de 15 días. Valores expresados en pesos chilenos.");
  const [quoteItems, setQuoteItems] = useState<QuoteItem[]>([
    { id: uid("item"), serviceId: initialServices[0].id, description: initialServices[0].name, quantity: 1, unitPrice: initialServices[0].price },
  ]);
  const [quoteError, setQuoteError] = useState("");

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const saved = window.localStorage.getItem("cotizaflow-demo-v1");
        if (saved) {
          const data = JSON.parse(saved) as { clients: Client[]; services: Service[]; quotes: Quote[] };
          setClients(data.clients);
          setServices(data.services);
          setQuotes(data.quotes);
        }
      } catch {
        // La demostración continúa con datos iniciales si el navegador bloquea el almacenamiento.
      } finally {
        setHydrated(true);
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem("cotizaflow-demo-v1", JSON.stringify({ clients, services, quotes }));
  }, [clients, services, quotes, hydrated]);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(""), 2800);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const totals = useMemo(() => quoteTotals(quoteItems, quoteDiscount), [quoteItems, quoteDiscount]);
  const acceptedTotal = quotes.filter((quote) => quote.status === "accepted").reduce((sum, quote) => sum + quote.total, 0);
  const pendingCount = quotes.filter((quote) => quote.status === "draft" || quote.status === "sent").length;
  const filteredQuotes = quotes.filter((quote) => {
    const matchesText = `${quote.number} ${quote.clientName}`.toLowerCase().includes(search.toLowerCase());
    return matchesText && (statusFilter === "all" || quote.status === statusFilter);
  });

  function notify(message: string) {
    setNotice(message);
  }

  function openNewClient() {
    setEditingClientId(null);
    setClientForm({ name: "", rut: "", email: "", phone: "", address: "" });
    setClientDialog(true);
  }

  function openEditClient(client: Client) {
    setEditingClientId(client.id);
    setClientForm({ name: client.name, rut: client.rut, email: client.email, phone: client.phone, address: client.address });
    setClientDialog(true);
  }

  function saveClient() {
    if (!clientForm.name.trim() || !clientForm.email.trim()) return;
    if (editingClientId) {
      setClients((current) => current.map((client) => client.id === editingClientId ? { ...client, ...clientForm } : client));
      notify("Cliente actualizado correctamente");
    } else {
      setClients((current) => [...current, { id: uid("cl"), ...clientForm }]);
      notify("Cliente agregado correctamente");
    }
    setClientDialog(false);
  }

  function openNewService() {
    setEditingServiceId(null);
    setServiceForm({ name: "", description: "", price: 0, active: true });
    setServiceDialog(true);
  }

  function openEditService(service: Service) {
    setEditingServiceId(service.id);
    setServiceForm({ name: service.name, description: service.description, price: service.price, active: service.active });
    setServiceDialog(true);
  }

  function saveService() {
    if (!serviceForm.name.trim() || serviceForm.price < 0) return;
    if (editingServiceId) {
      setServices((current) => current.map((service) => service.id === editingServiceId ? { ...service, ...serviceForm } : service));
      notify("Servicio actualizado correctamente");
    } else {
      setServices((current) => [...current, { id: uid("sv"), ...serviceForm }]);
      notify("Servicio agregado al catálogo");
    }
    setServiceDialog(false);
  }

  function confirmDelete() {
    if (!deleteTarget) return;
    if (deleteTarget.kind === "client") setClients((current) => current.filter((client) => client.id !== deleteTarget.id));
    if (deleteTarget.kind === "service") setServices((current) => current.filter((service) => service.id !== deleteTarget.id));
    notify(`${deleteTarget.kind === "client" ? "Cliente" : "Servicio"} eliminado`);
    setDeleteTarget(null);
  }

  function selectService(itemId: string, serviceId: string) {
    const service = services.find((entry) => entry.id === serviceId);
    setQuoteItems((current) => current.map((item) => item.id === itemId ? {
      ...item,
      serviceId,
      description: service?.name ?? item.description,
      unitPrice: service?.price ?? item.unitPrice,
    } : item));
  }

  function updateQuoteItem(itemId: string, field: "description" | "quantity" | "unitPrice", value: string | number) {
    setQuoteItems((current) => current.map((item) => item.id === itemId ? { ...item, [field]: value } : item));
  }

  function addQuoteItem() {
    const service = services.find((entry) => entry.active) ?? services[0];
    setQuoteItems((current) => [...current, {
      id: uid("item"),
      serviceId: service?.id ?? "custom",
      description: service?.name ?? "Servicio personalizado",
      quantity: 1,
      unitPrice: service?.price ?? 0,
    }]);
  }

  function resetQuoteForm() {
    const service = services.find((entry) => entry.active) ?? services[0];
    setQuoteClientId(clients[0]?.id ?? "");
    setQuoteValidUntil(defaultValidUntil);
    setQuoteDiscount(0);
    setQuoteNotes("Vigencia de 15 días. Valores expresados en pesos chilenos.");
    setQuoteItems([{ id: uid("item"), serviceId: service?.id ?? "custom", description: service?.name ?? "Servicio personalizado", quantity: 1, unitPrice: service?.price ?? 0 }]);
    setQuoteError("");
  }

  function saveQuote() {
    const client = clients.find((entry) => entry.id === quoteClientId);
    if (!client) {
      setQuoteError("Selecciona un cliente antes de guardar.");
      return;
    }
    if (!quoteItems.length || quoteItems.some((item) => !item.description.trim() || item.quantity <= 0 || item.unitPrice < 0)) {
      setQuoteError("Revisa los ítems: descripción, cantidad y precio deben ser válidos.");
      return;
    }
    const sequence = Math.max(0, ...quotes.map((quote) => Number(quote.number.split("-").pop()) || 0)) + 1;
    const today = new Date().toISOString().slice(0, 10);
    const quote: Quote = {
      id: uid("qt"),
      number: `COT-${new Date().getFullYear()}-${String(sequence).padStart(4, "0")}`,
      clientId: client.id,
      clientName: client.name,
      clientRut: client.rut,
      issueDate: today,
      validUntil: quoteValidUntil,
      status: "draft",
      discount: quoteDiscount,
      notes: quoteNotes,
      items: quoteItems,
      ...totals,
    };
    setQuotes((current) => [quote, ...current]);
    resetQuoteForm();
    setView("quotes");
    notify(`${quote.number} guardada como borrador`);
  }

  function updateQuoteStatus(id: string, status: QuoteStatus) {
    setQuotes((current) => current.map((quote) => quote.id === id ? { ...quote, status } : quote));
    setSelectedQuote((current) => current?.id === id ? { ...current, status } : current);
    notify(`Estado actualizado a ${statusLabels[status].toLowerCase()}`);
  }

  async function downloadQuote(quote: Quote) {
    const { jsPDF } = await import("jspdf");
    const doc = new jsPDF();
    doc.setFillColor(15, 42, 37);
    doc.rect(0, 0, 210, 38, "F");
    doc.setFillColor(93, 225, 181);
    doc.roundedRect(16, 9, 18, 18, 5, 5, "F");
    doc.setTextColor(15, 42, 37);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.text("CF", 25, 20.5, { align: "center" });
    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(22);
    doc.text("CotizaFlow", 40, 17);
    doc.setFontSize(9);
    doc.setFont("helvetica", "normal");
    doc.text("BEMATI STUDIO · DOCUMENTO DE DEMOSTRACIÓN", 40, 27);
    doc.setTextColor(19, 35, 31);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(17);
    doc.text("COTIZACIÓN", 16, 53);
    doc.setFontSize(10);
    doc.text(quote.number, 16, 61);
    doc.setFont("helvetica", "normal");
    doc.text(`Emisión: ${formatDate(quote.issueDate)}`, 132, 53);
    doc.text(`Válida hasta: ${formatDate(quote.validUntil)}`, 132, 61);
    doc.setDrawColor(220, 230, 225);
    doc.line(16, 70, 194, 70);
    doc.setFont("helvetica", "bold");
    doc.text("CLIENTE", 16, 82);
    doc.setFont("helvetica", "normal");
    doc.text(quote.clientName, 16, 90);
    doc.text(`RUT: ${quote.clientRut}`, 16, 97);
    doc.setFillColor(235, 247, 242);
    doc.rect(16, 108, 178, 10, "F");
    doc.setFont("helvetica", "bold");
    doc.text("DESCRIPCIÓN", 20, 115);
    doc.text("CANT.", 132, 115);
    doc.text("PRECIO", 151, 115);
    doc.text("TOTAL", 178, 115);
    let y = 127;
    doc.setFont("helvetica", "normal");
    quote.items.forEach((item) => {
      const label = item.description.length > 48 ? `${item.description.slice(0, 45)}…` : item.description;
      doc.text(label, 20, y);
      doc.text(String(item.quantity), 136, y);
      doc.text(currency.format(item.unitPrice), 151, y);
      doc.text(currency.format(item.quantity * item.unitPrice), 178, y);
      doc.setDrawColor(235, 239, 237);
      doc.line(16, y + 5, 194, y + 5);
      y += 13;
    });
    y = Math.max(y + 4, 158);
    const totalsX = 145;
    doc.text("Subtotal", totalsX, y);
    doc.text(currency.format(quote.subtotal), 194, y, { align: "right" });
    if (quote.discountAmount > 0) {
      y += 8;
      doc.text(`Descuento (${quote.discount}%)`, totalsX, y);
      doc.text(`-${currency.format(quote.discountAmount)}`, 194, y, { align: "right" });
    }
    y += 8;
    doc.text("IVA (19%)", totalsX, y);
    doc.text(currency.format(quote.tax), 194, y, { align: "right" });
    y += 11;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    doc.text("TOTAL", totalsX, y);
    doc.text(currency.format(quote.total), 194, y, { align: "right" });
    doc.setFontSize(9);
    doc.setFont("helvetica", "normal");
    doc.text("Observaciones", 16, 217);
    doc.setTextColor(90, 104, 98);
    doc.text(doc.splitTextToSize(quote.notes || "Sin observaciones.", 178), 16, 225);
    doc.setTextColor(110, 120, 116);
    doc.text("Documento generado desde CotizaFlow. Datos ficticios para fines demostrativos.", 16, 282);
    doc.save(`${quote.number}.pdf`);
    notify("PDF generado correctamente");
  }

  const currentHeading = viewTitles[view];

  return (
    <SidebarProvider className="cf-app" style={{ "--sidebar-width": "17rem" } as React.CSSProperties}>
      <Sidebar variant="sidebar" collapsible="offcanvas" className="cf-sidebar">
        <SidebarHeader className="cf-sidebar-header">
          <button className="cf-brand" onClick={() => setView("dashboard")} aria-label="Ir al resumen">
            <FlowMark />
            <span><b>CotizaFlow</b><small>Gestión simple</small></span>
          </button>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel className="cf-nav-label">Espacio de trabajo</SidebarGroupLabel>
            <SidebarGroupContent><Navigation view={view} setView={setView} /></SidebarGroupContent>
          </SidebarGroup>
          <div className="cf-sidebar-callout">
            <span>Documento rápido</span>
            <strong>¿Nueva oportunidad?</strong>
            <p>Crea una cotización clara en pocos minutos.</p>
            <Button onClick={() => setView("new-quote")} className="cf-sidebar-cta"><Plus /> Nueva cotización</Button>
          </div>
        </SidebarContent>
        <SidebarFooter className="cf-sidebar-footer">
          <div className="cf-avatar">BM</div>
          <div><b>Bemati Studio</b><span>Cuenta demostrativa</span></div>
        </SidebarFooter>
      </Sidebar>

      <SidebarInset className="cf-main">
        <header className="cf-topbar">
          <div className="cf-topbar-left">
            <SidebarTrigger className="cf-sidebar-trigger" />
            <FlowMark className="cf-mobile-logo" />
            <span className="cf-demo-pill">● Modo demostración</span>
          </div>
          <div className="cf-topbar-actions">
            <span className="cf-date"><CalendarDays /> {new Date().toLocaleDateString("es-CL", { day: "2-digit", month: "short", year: "numeric" })}</span>
            <Button onClick={() => setView("new-quote")} className="cf-primary-button"><Plus /> Crear cotización</Button>
          </div>
        </header>

        <div className="cf-content">
          <section className={`cf-page-heading ${view === "dashboard" ? "is-dashboard" : ""}`}>
            <div><p>{currentHeading.eyebrow}</p><h1>{currentHeading.title}</h1><span>{currentHeading.description}</span></div>
            {view === "dashboard" && <div className="cf-heading-flow" aria-label="Flujo de una cotización"><span>Cliente</span><i /><span>Propuesta</span><i /><span>Cierre</span><FlowMark className="cf-heading-logo" /></div>}
            {view === "clients" && <Button onClick={openNewClient} className="cf-primary-button"><Plus /> Nuevo cliente</Button>}
            {view === "catalog" && <Button onClick={openNewService} className="cf-primary-button"><Plus /> Nuevo servicio</Button>}
          </section>

          {view === "dashboard" && (
            <div className="cf-dashboard">
              <section className="cf-stats-grid">
                <article className="cf-stat-card featured"><div><span>Ventas aceptadas</span><strong>{currency.format(acceptedTotal)}</strong><small>Documentos confirmados</small></div><span className="cf-stat-icon"><CircleDollarSign /></span></article>
                <article className="cf-stat-card tone-blue"><div><span>Cotizaciones</span><strong>{quotes.length}</strong><small>Total registrado</small></div><span className="cf-stat-icon"><FileText /></span></article>
                <article className="cf-stat-card tone-gold"><div><span>Pendientes</span><strong>{pendingCount}</strong><small>Borradores y enviadas</small></div><span className="cf-stat-icon"><WalletCards /></span></article>
                <article className="cf-stat-card tone-violet"><div><span>Clientes</span><strong>{clients.length}</strong><small>Contactos activos</small></div><span className="cf-stat-icon"><Users /></span></article>
              </section>

              <section className="cf-dashboard-grid">
                <article className="cf-panel cf-performance">
                  <div className="cf-panel-heading"><div><p>Distribución</p><h2>Estado de cotizaciones</h2></div><span>Últimos documentos</span></div>
                  {(["accepted", "sent", "draft", "rejected"] as QuoteStatus[]).map((status) => {
                    const count = quotes.filter((quote) => quote.status === status).length;
                    const percent = quotes.length ? Math.round((count / quotes.length) * 100) : 0;
                    return <div className="cf-progress-row" key={status}><div><span>{statusLabels[status]}</span><b>{count}</b></div><div className="cf-progress-track"><span className={`bar-${status}`} style={{ width: `${percent}%` }} /></div><small>{percent}%</small></div>;
                  })}
                </article>
                <article className="cf-panel cf-quick-card">
                  <FlowMark className="cf-quick-watermark" />
                  <span className="cf-quick-icon"><ArrowUpRight /></span>
                  <p>Siguiente paso</p>
                  <h2>Convierte una conversación en una propuesta clara.</h2>
                  <Button onClick={() => setView("new-quote")} className="cf-quick-button">Comenzar ahora <ArrowUpRight /></Button>
                </article>
              </section>

              <section className="cf-panel cf-recent">
                <div className="cf-panel-heading"><div><p>Actividad reciente</p><h2>Últimas cotizaciones</h2></div><Button variant="ghost" onClick={() => setView("quotes")}>Ver todas <ArrowUpRight /></Button></div>
                <QuoteTable quotes={quotes.slice(0, 5)} onView={setSelectedQuote} />
              </section>
            </div>
          )}

          {view === "clients" && (
            <section className="cf-panel cf-list-panel">
              <div className="cf-list-toolbar"><div className="cf-search"><Search /><Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar cliente..." /></div><span>{clients.length} clientes registrados</span></div>
              <Table>
                <TableHeader><TableRow><TableHead>Cliente</TableHead><TableHead>RUT</TableHead><TableHead>Contacto</TableHead><TableHead>Ubicación</TableHead><TableHead className="text-right">Acciones</TableHead></TableRow></TableHeader>
                <TableBody>
                  {clients.filter((client) => `${client.name} ${client.rut}`.toLowerCase().includes(search.toLowerCase())).map((client) => (
                    <TableRow key={client.id}>
                      <TableCell><div className="cf-name-cell"><span>{client.name.slice(0, 2).toUpperCase()}</span><b>{client.name}</b></div></TableCell>
                      <TableCell>{client.rut}</TableCell>
                      <TableCell><div className="cf-contact-cell"><span>{client.email}</span><small>{client.phone}</small></div></TableCell>
                      <TableCell>{client.address}</TableCell>
                      <TableCell><div className="cf-row-actions"><Button variant="ghost" size="icon-sm" onClick={() => openEditClient(client)} aria-label={`Editar ${client.name}`}><Pencil /></Button><Button variant="ghost" size="icon-sm" onClick={() => setDeleteTarget({ kind: "client", id: client.id, name: client.name })} aria-label={`Eliminar ${client.name}`}><Trash2 /></Button></div></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </section>
          )}

          {view === "catalog" && (
            <section className="cf-catalog-grid">
              {services.map((service) => (
                <article className="cf-service-card" key={service.id}>
                  <div className="cf-service-top"><span className="cf-service-icon"><Package /></span><Badge variant="outline" className={service.active ? "cf-active" : "cf-inactive"}>{service.active ? "Activo" : "Inactivo"}</Badge></div>
                  <h2>{service.name}</h2><p>{service.description}</p><strong>{currency.format(service.price)}</strong><small>Precio base</small>
                  <div className="cf-service-actions"><Button variant="outline" onClick={() => openEditService(service)}><Pencil /> Editar</Button><Button variant="ghost" size="icon" onClick={() => setDeleteTarget({ kind: "service", id: service.id, name: service.name })} aria-label={`Eliminar ${service.name}`}><Trash2 /></Button></div>
                </article>
              ))}
            </section>
          )}

          {view === "quotes" && (
            <section className="cf-panel cf-list-panel">
              <div className="cf-list-toolbar quotes-toolbar">
                <div className="cf-search"><Search /><Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar número o cliente..." /></div>
                <NativeSelect value={statusFilter} onChange={(event) => setStatusFilter(event.target.value as "all" | QuoteStatus)} className="cf-filter-select">
                  <NativeSelectOption value="all">Todos los estados</NativeSelectOption>
                  {Object.entries(statusLabels).map(([value, label]) => <NativeSelectOption value={value} key={value}>{label}</NativeSelectOption>)}
                </NativeSelect>
              </div>
              <QuoteTable quotes={filteredQuotes} onView={setSelectedQuote} />
            </section>
          )}

          {view === "new-quote" && (
            <section className="cf-quote-builder">
              <div className="cf-quote-form">
                <article className="cf-panel cf-form-section">
                  <div className="cf-section-title"><span>01</span><div><h2>Cliente y vigencia</h2><p>Selecciona a quién irá dirigida la propuesta.</p></div></div>
                  <div className="cf-form-grid">
                    <label><span>Cliente</span><NativeSelect value={quoteClientId} onChange={(event) => setQuoteClientId(event.target.value)} className="w-full">{clients.map((client) => <NativeSelectOption key={client.id} value={client.id}>{client.name}</NativeSelectOption>)}</NativeSelect></label>
                    <label><span>Válida hasta</span><Input type="date" value={quoteValidUntil} min={new Date().toISOString().slice(0, 10)} onChange={(event) => setQuoteValidUntil(event.target.value)} /></label>
                  </div>
                </article>

                <article className="cf-panel cf-form-section">
                  <div className="cf-section-title"><span>02</span><div><h2>Ítems de la cotización</h2><p>Agrega servicios, cantidades y precios.</p></div></div>
                  <div className="cf-items-table">
                    <div className="cf-item-head"><span>Servicio</span><span>Descripción</span><span>Cant.</span><span>Precio</span><span /></div>
                    {quoteItems.map((item) => (
                      <div className="cf-item-row" key={item.id}>
                        <NativeSelect value={item.serviceId} onChange={(event) => selectService(item.id, event.target.value)} className="w-full"><NativeSelectOption value="custom">Personalizado</NativeSelectOption>{services.filter((service) => service.active).map((service) => <NativeSelectOption key={service.id} value={service.id}>{service.name}</NativeSelectOption>)}</NativeSelect>
                        <Input value={item.description} onChange={(event) => updateQuoteItem(item.id, "description", event.target.value)} aria-label="Descripción del ítem" />
                        <Input type="number" min="1" value={item.quantity} onChange={(event) => updateQuoteItem(item.id, "quantity", Number(event.target.value))} aria-label="Cantidad" />
                        <Input type="number" min="0" value={item.unitPrice} onChange={(event) => updateQuoteItem(item.id, "unitPrice", Number(event.target.value))} aria-label="Precio unitario" />
                        <Button variant="ghost" size="icon" onClick={() => setQuoteItems((current) => current.filter((entry) => entry.id !== item.id))} disabled={quoteItems.length === 1} aria-label="Quitar ítem"><Trash2 /></Button>
                      </div>
                    ))}
                  </div>
                  <Button variant="outline" onClick={addQuoteItem} className="cf-add-line"><Plus /> Agregar ítem</Button>
                </article>

                <article className="cf-panel cf-form-section">
                  <div className="cf-section-title"><span>03</span><div><h2>Condiciones</h2><p>Agrega descuento y observaciones finales.</p></div></div>
                  <div className="cf-form-grid conditions">
                    <label><span>Descuento (%)</span><Input type="number" min="0" max="100" value={quoteDiscount} onChange={(event) => setQuoteDiscount(Number(event.target.value))} /></label>
                    <label className="wide"><span>Observaciones</span><Textarea value={quoteNotes} onChange={(event) => setQuoteNotes(event.target.value)} /></label>
                  </div>
                </article>
              </div>

              <aside className="cf-quote-summary">
                <div className="cf-summary-top"><span>Resumen</span><Badge variant="outline" className="cf-status status-draft">Borrador</Badge></div>
                <div className="cf-summary-client"><span className="cf-service-icon"><Building2 /></span><div><small>Cliente</small><b>{clients.find((client) => client.id === quoteClientId)?.name ?? "Sin seleccionar"}</b></div></div>
                <div className="cf-summary-lines"><div><span>Subtotal</span><b>{currency.format(totals.subtotal)}</b></div><div><span>Descuento ({quoteDiscount || 0}%)</span><b>-{currency.format(totals.discountAmount)}</b></div><div><span>Neto</span><b>{currency.format(totals.net)}</b></div><div><span>IVA (19%)</span><b>{currency.format(totals.tax)}</b></div></div>
                <div className="cf-summary-total"><span>Total</span><strong>{currency.format(totals.total)}</strong></div>
                {quoteError && <p className="cf-form-error">{quoteError}</p>}
                <Button onClick={saveQuote} className="cf-save-quote"><CheckCircle2 /> Guardar cotización</Button>
                <Button variant="ghost" onClick={() => { resetQuoteForm(); setView("quotes"); }}>Cancelar</Button>
                <small className="cf-summary-note">El documento quedará guardado en este navegador.</small>
              </aside>
            </section>
          )}
        </div>
      </SidebarInset>

      <Dialog open={clientDialog} onOpenChange={setClientDialog}>
        <DialogContent className="cf-dialog">
          <DialogHeader><DialogTitle>{editingClientId ? "Editar cliente" : "Nuevo cliente"}</DialogTitle><DialogDescription>Completa los datos comerciales y de contacto.</DialogDescription></DialogHeader>
          <div className="cf-dialog-form"><label><span>Nombre o razón social *</span><Input value={clientForm.name} onChange={(event) => setClientForm({ ...clientForm, name: event.target.value })} /></label><label><span>RUT</span><Input value={clientForm.rut} onChange={(event) => setClientForm({ ...clientForm, rut: event.target.value })} /></label><label><span>Correo *</span><Input type="email" value={clientForm.email} onChange={(event) => setClientForm({ ...clientForm, email: event.target.value })} /></label><label><span>Teléfono</span><Input value={clientForm.phone} onChange={(event) => setClientForm({ ...clientForm, phone: event.target.value })} /></label><label className="wide"><span>Dirección</span><Input value={clientForm.address} onChange={(event) => setClientForm({ ...clientForm, address: event.target.value })} /></label></div>
          <DialogFooter><Button variant="outline" onClick={() => setClientDialog(false)}>Cancelar</Button><Button onClick={saveClient} className="cf-primary-button" disabled={!clientForm.name.trim() || !clientForm.email.trim()}>Guardar cliente</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={serviceDialog} onOpenChange={setServiceDialog}>
        <DialogContent className="cf-dialog">
          <DialogHeader><DialogTitle>{editingServiceId ? "Editar servicio" : "Nuevo servicio"}</DialogTitle><DialogDescription>Define el concepto que podrás agregar a tus cotizaciones.</DialogDescription></DialogHeader>
          <div className="cf-dialog-form"><label className="wide"><span>Nombre *</span><Input value={serviceForm.name} onChange={(event) => setServiceForm({ ...serviceForm, name: event.target.value })} /></label><label className="wide"><span>Descripción</span><Textarea value={serviceForm.description} onChange={(event) => setServiceForm({ ...serviceForm, description: event.target.value })} /></label><label><span>Precio base</span><Input type="number" min="0" value={serviceForm.price} onChange={(event) => setServiceForm({ ...serviceForm, price: Number(event.target.value) })} /></label><label><span>Estado</span><NativeSelect value={serviceForm.active ? "active" : "inactive"} onChange={(event) => setServiceForm({ ...serviceForm, active: event.target.value === "active" })} className="w-full"><NativeSelectOption value="active">Activo</NativeSelectOption><NativeSelectOption value="inactive">Inactivo</NativeSelectOption></NativeSelect></label></div>
          <DialogFooter><Button variant="outline" onClick={() => setServiceDialog(false)}>Cancelar</Button><Button onClick={saveService} className="cf-primary-button" disabled={!serviceForm.name.trim()}>Guardar servicio</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <DialogContent className="cf-confirm-dialog"><DialogHeader><DialogTitle>¿Eliminar este registro?</DialogTitle><DialogDescription>Se eliminará “{deleteTarget?.name}” de esta demostración. Las cotizaciones existentes conservarán sus datos.</DialogDescription></DialogHeader><DialogFooter><Button variant="outline" onClick={() => setDeleteTarget(null)}>Cancelar</Button><Button variant="destructive" onClick={confirmDelete}><Trash2 /> Eliminar</Button></DialogFooter></DialogContent>
      </Dialog>

      <Dialog open={!!selectedQuote} onOpenChange={(open) => !open && setSelectedQuote(null)}>
        {selectedQuote && <DialogContent className="cf-quote-dialog">
          <DialogHeader><DialogTitle>{selectedQuote.number}</DialogTitle><DialogDescription>Cotización emitida para {selectedQuote.clientName}.</DialogDescription></DialogHeader>
          <div className="cf-document-preview">
            <div className="cf-document-header"><div><FlowMark /><b>CotizaFlow</b></div><div><small>Fecha de emisión</small><b>{formatDate(selectedQuote.issueDate)}</b></div></div>
            <div className="cf-document-meta"><div><small>Cliente</small><b>{selectedQuote.clientName}</b><span>{selectedQuote.clientRut}</span></div><div><small>Vigencia</small><b>{formatDate(selectedQuote.validUntil)}</b></div></div>
            <div className="cf-document-items">{selectedQuote.items.map((item) => <div key={item.id}><span>{item.description}<small>{item.quantity} × {currency.format(item.unitPrice)}</small></span><b>{currency.format(item.quantity * item.unitPrice)}</b></div>)}</div>
            <div className="cf-document-total"><span>Total con IVA</span><strong>{currency.format(selectedQuote.total)}</strong></div>
          </div>
          <div className="cf-detail-controls"><label><span>Estado</span><NativeSelect value={selectedQuote.status} onChange={(event) => updateQuoteStatus(selectedQuote.id, event.target.value as QuoteStatus)}>{Object.entries(statusLabels).map(([value, label]) => <NativeSelectOption key={value} value={value}>{label}</NativeSelectOption>)}</NativeSelect></label><StatusBadge status={selectedQuote.status} /></div>
          <DialogFooter><Button variant="outline" onClick={() => setSelectedQuote(null)}>Cerrar</Button><Button onClick={() => downloadQuote(selectedQuote)} className="cf-primary-button"><Download /> Descargar PDF</Button></DialogFooter>
        </DialogContent>}
      </Dialog>

      {notice && <div className="cf-toast" role="status"><CheckCircle2 /> {notice}</div>}
    </SidebarProvider>
  );
}

function QuoteTable({ quotes, onView }: { quotes: Quote[]; onView: (quote: Quote) => void }) {
  return (
    <Table>
      <TableHeader><TableRow><TableHead>Número</TableHead><TableHead>Cliente</TableHead><TableHead>Emisión</TableHead><TableHead>Estado</TableHead><TableHead className="text-right">Total</TableHead><TableHead className="text-right">Acción</TableHead></TableRow></TableHeader>
      <TableBody>
        {quotes.map((quote) => <TableRow key={quote.id}><TableCell><b>{quote.number}</b></TableCell><TableCell>{quote.clientName}</TableCell><TableCell>{formatDate(quote.issueDate)}</TableCell><TableCell><StatusBadge status={quote.status} /></TableCell><TableCell className="text-right"><b>{currency.format(quote.total)}</b></TableCell><TableCell><div className="cf-row-actions"><Button variant="ghost" size="sm" onClick={() => onView(quote)}><Eye /> Ver</Button></div></TableCell></TableRow>)}
        {!quotes.length && <TableRow><TableCell colSpan={6}><div className="cf-empty-state"><FileText /><b>No hay cotizaciones para mostrar</b><span>Prueba otra búsqueda o crea un nuevo documento.</span></div></TableCell></TableRow>}
      </TableBody>
    </Table>
  );
}
