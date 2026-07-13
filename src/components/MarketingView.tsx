import React, { useState, useEffect } from "react";
import { 
  Users, 
  TrendingUp, 
  Award, 
  Trash2, 
  Plus, 
  Megaphone, 
  Percent, 
  Gift, 
  Coins, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  Search, 
  User, 
  Calendar, 
  ShoppingBag, 
  DollarSign, 
  ArrowRight,
  Filter,
  PlusCircle,
  RefreshCw
} from "lucide-react";
import { Customer, Order, Product, Promotion, RestaurantConfig } from "../types";

interface MarketingViewProps {
  customers: Customer[];
  orders: Order[];
  products: Product[];
  config: RestaurantConfig;
  onRefresh: () => void;
  adminColors: {
    bg: string;
    text: string;
    textHover: string;
    border: string;
    ring: string;
    buttonBg: string;
    bgLight: string;
    activeTab: string;
  };
}

export const MarketingView: React.FC<MarketingViewProps> = ({
  customers,
  orders,
  products,
  config,
  onRefresh,
  adminColors
}) => {
  // Sub-tabs in Marketing
  const [subTab, setSubTab] = useState<'loyalty' | 'segmentation' | 'inactive' | 'promotions'>('loyalty');

  // State for promotions list
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [loadingPromos, setLoadingPromos] = useState(false);

  // New Promotion form state
  const [showPromoModal, setShowPromoModal] = useState(false);
  const [promoForm, setPromoForm] = useState({
    name: "",
    type: "descuento" as "descuento" | "producto_gratis" | "doble_puntos",
    value: "",
    productId: "",
    code: ""
  });

  // Customer detailed history drawer/modal state
  const [selectedCustPhone, setSelectedCustPhone] = useState<string | null>(null);
  const [custHistoryOrders, setCustHistoryOrders] = useState<Order[]>([]);

  // Filtering / Search state
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSegmentFilter, setSelectedSegmentFilter] = useState<'todos' | 'nuevos' | 'frecuentes' | 'vip' | 'inactivos'>('todos');
  const [inactiveDaysFilter, setInactiveDaysFilter] = useState<7 | 15 | 30>(7);

  useEffect(() => {
    fetchPromotions();
  }, []);

  const fetchPromotions = async () => {
    setLoadingPromos(true);
    try {
      const res = await fetch("/api/promotions");
      if (res.ok) {
        setPromotions(await res.json());
      }
    } catch (err) {
      console.error("Error loading promotions:", err);
    } finally {
      setLoadingPromos(false);
    }
  };

  // Create new Promotion
  const handleCreatePromo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!promoForm.name) {
      alert("Por favor ingresa un nombre para la promoción");
      return;
    }

    const payload = {
      name: promoForm.name,
      type: promoForm.type,
      value: promoForm.type === 'producto_gratis' ? 0 : parseFloat(promoForm.value || "0"),
      productId: promoForm.type === 'producto_gratis' ? promoForm.productId : undefined,
      code: promoForm.code.trim().toUpperCase() || undefined,
      isActive: true
    };

    try {
      const res = await fetch("/api/promotions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        setShowPromoModal(false);
        setPromoForm({
          name: "",
          type: "descuento",
          value: "",
          productId: products[0]?.id || "",
          code: ""
        });
        fetchPromotions();
      } else {
        const errorData = await res.json();
        alert(errorData.error || "Error al crear la promoción");
      }
    } catch (err) {
      console.error("Error creating promo:", err);
    }
  };

  // Toggle promotion active state
  const handleTogglePromo = async (promo: Promotion) => {
    try {
      const res = await fetch(`/api/promotions/${promo.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !promo.isActive })
      });
      if (res.ok) {
        fetchPromotions();
      }
    } catch (err) {
      console.error("Error toggling promo status:", err);
    }
  };

  // Delete promotion
  const handleDeletePromo = async (id: string) => {
    if (window.confirm("¿Seguro que deseas eliminar esta promoción?")) {
      try {
        const res = await fetch(`/api/promotions/${id}`, { method: "DELETE" });
        if (res.ok) {
          fetchPromotions();
        }
      } catch (err) {
        console.error("Error deleting promo:", err);
      }
    }
  };

  // Handle viewing a customer's history
  const handleViewCustomerHistory = (phone: string) => {
    setSelectedCustPhone(phone);
    const clientOrders = orders.filter(
      o => o.customerPhone.trim().replace(/\D/g, '') === phone.trim().replace(/\D/g, '')
    );
    // Sort descending
    clientOrders.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    setCustHistoryOrders(clientOrders);
  };

  // Date and Day Difference helper
  const getDaysSinceLastPurchase = (lastPurchaseStr: string) => {
    const lastPurchaseDate = new Date(lastPurchaseStr);
    const now = new Date();
    // Clear time portions for pure day difference
    const d1 = Date.UTC(lastPurchaseDate.getFullYear(), lastPurchaseDate.getMonth(), lastPurchaseDate.getDate());
    const d2 = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
    const msDiff = d2 - d1;
    const daysDiff = Math.floor(msDiff / (1000 * 60 * 60 * 24));
    return daysDiff >= 0 ? daysDiff : 0;
  };

  // Get orders count for a phone
  const getOrdersCount = (phone: string) => {
    return orders.filter(
      o => o.customerPhone.trim().replace(/\D/g, '') === phone.trim().replace(/\D/g, '')
    ).length;
  };

  // Segmentation classification
  const getCustomerSegment = (cust: Customer): 'nuevo' | 'frecuente' | 'vip' | 'inactivo' => {
    const days = getDaysSinceLastPurchase(cust.lastPurchaseAt);
    if (days >= 7) return 'inactivo';

    const orderCount = getOrdersCount(cust.phone);
    if (orderCount >= 5 || cust.totalSpent >= 250) {
      return 'vip';
    } else if (orderCount >= 2) {
      return 'frecuente';
    } else {
      return 'nuevo';
    }
  };

  // 1. Dashboard Segment Counts
  const totalClientsCount = customers.length;
  
  const segments = customers.reduce(
    (acc, cust) => {
      const seg = getCustomerSegment(cust);
      acc[seg]++;
      return acc;
    },
    { nuevo: 0, frecuente: 0, vip: 0, inactivo: 0 }
  );

  const activeCustomersCount = segments.nuevo + segments.frecuente + segments.vip;
  const inactiveCustomersCount = segments.inactivo;

  // Average purchase per customer
  const totalSpendSum = customers.reduce((sum, c) => sum + c.totalSpent, 0);
  const avgPurchasePerCustomer = totalClientsCount > 0 ? Math.round(totalSpendSum / totalClientsCount) : 0;

  // Inactive Lists Filter (7, 15, 30 days)
  const inactiveCustomersFiltered = customers.filter(cust => {
    const days = getDaysSinceLastPurchase(cust.lastPurchaseAt);
    return days >= inactiveDaysFilter;
  }).sort((a, b) => {
    return getDaysSinceLastPurchase(b.lastPurchaseAt) - getDaysSinceLastPurchase(a.lastPurchaseAt);
  });

  // Segmentation Tab filtering
  const filteredCustomers = customers.filter(cust => {
    const segment = getCustomerSegment(cust);
    const matchesSegment = selectedSegmentFilter === 'todos' || 
      (selectedSegmentFilter === 'nuevos' && segment === 'nuevo') ||
      (selectedSegmentFilter === 'frecuentes' && segment === 'frecuente') ||
      (selectedSegmentFilter === 'vip' && segment === 'vip') ||
      (selectedSegmentFilter === 'inactivos' && segment === 'inactivo');

    const matchesSearch = cust.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
      cust.phone.includes(searchQuery);

    return matchesSegment && matchesSearch;
  });

  // Quick Promotion Messages
  const getPromoTemplateText = (customerName: string, segment: string, days?: number) => {
    let msg = "";
    if (segment === 'inactivo') {
      msg = `¡Hola *${customerName}*! Te extrañamos mucho en *${config.name}* 🍔. Hace ${days || 7} días que no nos visitas. Por eso te regalamos un *Descuento Especial del 15%* en tu próximo pedido usando el código *VOLVER15*. ¡Anímate hoy! 😋`;
    } else if (segment === 'vip') {
      msg = `¡Hola *${customerName}*! Queremos agradecerte por ser un miembro *VIP* en *${config.name}* 💎. Tienes acumulados *${customers.find(c=>c.phone===customers[0]?.phone)?.points || 150} puntos*. ¡Hoy tenemos DOBLE puntos en toda la carta para consentirte! Te esperamos. 🌟`;
    } else if (segment === 'frecuente') {
      msg = `¡Hola *${customerName}*! Gracias por ser parte de nuestra familia en *${config.name}* 🍕. Queremos contarte que tenemos nuevas promociones del Club esperándote. ¡Pide hoy y canjea tus puntos por premios deliciosos!`;
    } else {
      msg = `¡Hola *${customerName}*! Bienvenido a nuestro Club de Fidelidad de *${config.name}* 🍟. Recuerda que por cada compra sumas puntos para canjear por comida gratis. ¡Revisa nuestra carta digital hoy!`;
    }
    return encodeURIComponent(msg);
  };

  return (
    <div className="space-y-6 animate-fade-in" id="marketing-module-root">
      
      {/* Header and Sub-tabs */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between border-b border-stone-200 pb-4 gap-4">
        <div>
          <h2 className="text-xl font-black text-stone-900 flex items-center gap-2">
            <Megaphone className="text-stone-900" size={22} /> Módulo de Marketing & Fidelidad
          </h2>
          <p className="text-xs text-stone-500">
            Analiza estadísticas de retención, segmenta tu clientela, recupera inactivos y crea promociones irresistibles.
          </p>
        </div>

        {/* Sub-tabs Links */}
        <div className="flex bg-stone-200 p-1 rounded-xl self-start md:self-auto scrollbar-none overflow-x-auto gap-1">
          <button
            onClick={() => setSubTab('loyalty')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1 shrink-0 ${
              subTab === 'loyalty' ? 'bg-white text-stone-900 shadow-sm' : 'text-stone-600 hover:text-stone-950'
            }`}
          >
            📊 Loyalty Dashboard
          </button>
          <button
            onClick={() => setSubTab('segmentation')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1 shrink-0 ${
              subTab === 'segmentation' ? 'bg-white text-stone-900 shadow-sm' : 'text-stone-600 hover:text-stone-950'
            }`}
          >
            👥 Segmentación
          </button>
          <button
            onClick={() => setSubTab('inactive')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1 shrink-0 ${
              subTab === 'inactive' ? 'bg-white text-stone-900 shadow-sm' : 'text-stone-600 hover:text-stone-950'
            }`}
          >
            ⏰ Clientes Inactivos
          </button>
          <button
            onClick={() => setSubTab('promotions')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1 shrink-0 ${
              subTab === 'promotions' ? 'bg-white text-stone-900 shadow-sm' : 'text-stone-600 hover:text-stone-950'
            }`}
          >
            🎁 Centro de Promos
          </button>
        </div>
      </div>

      {/* SUBTAB 1: LOYALTY DASHBOARD */}
      {subTab === 'loyalty' && (
        <div className="space-y-6" id="subtab-loyalty">
          
          {/* Dashboard Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            
            <div className="bg-white rounded-2xl p-5 border border-stone-200 shadow-sm flex items-center justify-between">
              <div>
                <span className="text-stone-400 text-[10px] font-bold uppercase tracking-wider block">Clientes Activos</span>
                <span className="text-3xl font-black text-stone-900 block mt-1">{activeCustomersCount}</span>
                <span className="text-emerald-600 text-[10px] font-bold mt-1 block">✓ Compraron hace &lt; 7 días</span>
              </div>
              <div className="p-3 rounded-2xl bg-emerald-50 text-emerald-600">
                <Users size={22} />
              </div>
            </div>

            <div className="bg-white rounded-2xl p-5 border border-stone-200 shadow-sm flex items-center justify-between">
              <div>
                <span className="text-stone-400 text-[10px] font-bold uppercase tracking-wider block">Clientes Inactivos</span>
                <span className="text-3xl font-black text-stone-900 block mt-1">{inactiveCustomersCount}</span>
                <span className="text-red-500 text-[10px] font-bold mt-1 block">⚠ Sin compras por &gt;= 7 días</span>
              </div>
              <div className="p-3 rounded-2xl bg-red-50 text-red-500">
                <Clock size={22} />
              </div>
            </div>

            <div className="bg-white rounded-2xl p-5 border border-stone-200 shadow-sm flex items-center justify-between">
              <div>
                <span className="text-stone-400 text-[10px] font-bold uppercase tracking-wider block">Miembros VIP</span>
                <span className="text-3xl font-black text-stone-900 block mt-1">{segments.vip}</span>
                <span className="text-amber-600 text-[10px] font-bold mt-1 block">★ &gt;= 5 pedidos o spent &gt;= 250 Bs</span>
              </div>
              <div className="p-3 rounded-2xl bg-amber-50 text-amber-500">
                <Award size={22} />
              </div>
            </div>

            <div className="bg-white rounded-2xl p-5 border border-stone-200 shadow-sm flex items-center justify-between">
              <div>
                <span className="text-stone-400 text-[10px] font-bold uppercase tracking-wider block">Promedio Compra</span>
                <span className="text-3xl font-black text-stone-900 block mt-1">{avgPurchasePerCustomer} Bs</span>
                <span className="text-stone-500 text-[10px] font-medium mt-1 block">Valor de vida promedio (LTV)</span>
              </div>
              <div className="p-3 rounded-2xl bg-stone-100 text-stone-700">
                <TrendingUp size={22} />
              </div>
            </div>

          </div>

          {/* Graphical Split Segment Information */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Segmentation Pie-like Visual Bars */}
            <div className="bg-white rounded-2xl border border-stone-200 p-6 shadow-sm flex flex-col justify-between">
              <div>
                <h3 className="font-extrabold text-stone-950 text-sm uppercase tracking-wider mb-1">Distribución de Clientes</h3>
                <p className="text-stone-500 text-xs mb-5">Porcentaje de clientes según su comportamiento de compra.</p>
                
                <div className="space-y-4 text-xs">
                  <div>
                    <div className="flex justify-between font-bold text-stone-800 mb-1">
                      <span>Clientes Nuevos ({segments.nuevo})</span>
                      <span>{totalClientsCount > 0 ? Math.round((segments.nuevo / totalClientsCount) * 100) : 0}%</span>
                    </div>
                    <div className="w-full bg-stone-100 h-2.5 rounded-full overflow-hidden">
                      <div className="bg-sky-500 h-full rounded-full" style={{ width: `${totalClientsCount > 0 ? (segments.nuevo / totalClientsCount) * 100 : 0}%` }}></div>
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between font-bold text-stone-800 mb-1">
                      <span>Clientes Frecuentes ({segments.frecuente})</span>
                      <span>{totalClientsCount > 0 ? Math.round((segments.frecuente / totalClientsCount) * 100) : 0}%</span>
                    </div>
                    <div className="w-full bg-stone-100 h-2.5 rounded-full overflow-hidden">
                      <div className="bg-emerald-500 h-full rounded-full" style={{ width: `${totalClientsCount > 0 ? (segments.frecuente / totalClientsCount) * 100 : 0}%` }}></div>
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between font-bold text-stone-800 mb-1">
                      <span>Clientes VIP ({segments.vip})</span>
                      <span>{totalClientsCount > 0 ? Math.round((segments.vip / totalClientsCount) * 100) : 0}%</span>
                    </div>
                    <div className="w-full bg-stone-100 h-2.5 rounded-full overflow-hidden">
                      <div className="bg-amber-500 h-full rounded-full" style={{ width: `${totalClientsCount > 0 ? (segments.vip / totalClientsCount) * 100 : 0}%` }}></div>
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between font-bold text-stone-800 mb-1">
                      <span>Clientes Inactivos ({segments.inactivo})</span>
                      <span>{totalClientsCount > 0 ? Math.round((segments.inactivo / totalClientsCount) * 100) : 0}%</span>
                    </div>
                    <div className="w-full bg-stone-100 h-2.5 rounded-full overflow-hidden">
                      <div className="bg-red-500 h-full rounded-full" style={{ width: `${totalClientsCount > 0 ? (segments.inactivo / totalClientsCount) * 100 : 0}%` }}></div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-stone-100 mt-6 flex justify-between text-xs text-stone-500">
                <span>Total de la Base de Datos:</span>
                <strong className="text-stone-900 font-extrabold">{totalClientsCount} clientes</strong>
              </div>
            </div>

            {/* Campaign recommendations Box */}
            <div className="bg-white rounded-2xl border border-stone-200 p-6 shadow-sm flex flex-col justify-between lg:col-span-2">
              <div>
                <h3 className="font-extrabold text-stone-950 text-sm uppercase tracking-wider mb-1">Campañas Recomendadas</h3>
                <p className="text-stone-500 text-xs mb-5">El sistema ha identificado estas oportunidades de recuperación de clientes.</p>

                <div className="space-y-4">
                  
                  {segments.inactivo > 0 && (
                    <div className="bg-red-50/50 border border-red-100 rounded-xl p-3.5 flex justify-between items-start text-xs">
                      <div className="space-y-1">
                        <span className="bg-red-100 text-red-800 font-black text-[9px] px-2 py-0.5 rounded-full">ALERTA RECUPERACIÓN</span>
                        <h4 className="font-extrabold text-stone-900">Recuperar {segments.inactivo} clientes inactivos</h4>
                        <p className="text-stone-500">Han pasado más de 7 días sin pedidos. Envíales un WhatsApp masivo con una recompensa rápida.</p>
                      </div>
                      <button
                        onClick={() => { setSubTab('inactive'); setInactiveDaysFilter(7); }}
                        className="bg-red-600 hover:bg-red-700 text-white font-extrabold text-[10px] py-1.5 px-3 rounded-lg flex items-center gap-1 transition shrink-0"
                      >
                        Iniciar <ArrowRight size={11} />
                      </button>
                    </div>
                  )}

                  {segments.nuevo > 0 && (
                    <div className="bg-sky-50/50 border border-sky-100 rounded-xl p-3.5 flex justify-between items-start text-xs">
                      <div className="space-y-1">
                        <span className="bg-sky-100 text-sky-800 font-black text-[9px] px-2 py-0.5 rounded-full">NUEVOS SOCIOS</span>
                        <h4 className="font-extrabold text-stone-900">Retención de Clientes Nuevos ({segments.nuevo})</h4>
                        <p className="text-stone-500">Clientes que realizaron su primera compra. Regálales doble puntos en su próximo pedido.</p>
                      </div>
                      <button
                        onClick={() => { setSubTab('segmentation'); setSelectedSegmentFilter('nuevos'); }}
                        className="bg-sky-600 hover:bg-sky-700 text-white font-extrabold text-[10px] py-1.5 px-3 rounded-lg flex items-center gap-1 transition shrink-0"
                      >
                        Ver Segmento <ArrowRight size={11} />
                      </button>
                    </div>
                  )}

                  <div className="bg-amber-50/50 border border-amber-100 rounded-xl p-3.5 flex justify-between items-start text-xs">
                    <div className="space-y-1">
                      <span className="bg-amber-100 text-amber-800 font-black text-[9px] px-2 py-0.5 rounded-full">CRECIMIENTO</span>
                      <h4 className="font-extrabold text-stone-900">Activar Doble Puntos de Fidelidad</h4>
                      <p className="text-stone-500">Ideal para fines de semana. Incentiva pedidos en horas bajas aumentando la tasa de puntos.</p>
                    </div>
                    <button
                      onClick={() => { setSubTab('promotions'); }}
                      className="bg-amber-500 hover:bg-amber-600 text-stone-950 font-bold text-[10px] py-1.5 px-3 rounded-lg flex items-center gap-1 transition shrink-0"
                    >
                      Activar Promo <ArrowRight size={11} />
                    </button>
                  </div>

                </div>
              </div>

              <div className="pt-3 text-[10px] text-stone-400 text-center italic mt-4">
                💡 Los mensajes se sincronizan directamente con WhatsApp oficial del cliente para una entrega directa y personal.
              </div>
            </div>

          </div>

        </div>
      )}

      {/* SUBTAB 2: SEGMENTACION DE CLIENTES */}
      {subTab === 'segmentation' && (
        <div className="space-y-4" id="subtab-segmentation">
          
          {/* Controls: Segmentation Filter & Search Bar */}
          <div className="flex flex-col sm:flex-row gap-3 justify-between items-start sm:items-center">
            
            {/* Segment selection pills */}
            <div className="flex bg-stone-100 p-1 rounded-xl scrollbar-none overflow-x-auto gap-1 w-full sm:w-auto">
              {(['todos', 'nuevos', 'frecuentes', 'vip', 'inactivos'] as const).map((filter) => {
                const count = filter === 'todos' ? totalClientsCount :
                  filter === 'nuevos' ? segments.nuevo :
                  filter === 'frecuentes' ? segments.frecuente :
                  filter === 'vip' ? segments.vip : segments.inactivo;
                
                return (
                  <button
                    key={filter}
                    onClick={() => setSelectedSegmentFilter(filter)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold capitalize transition shrink-0 ${
                      selectedSegmentFilter === filter ? 'bg-stone-900 text-white shadow-sm' : 'text-stone-500 hover:text-stone-800'
                    }`}
                  >
                    {filter === 'nuevos' ? 'Nuevos' : 
                     filter === 'frecuentes' ? 'Frecuentes' :
                     filter === 'vip' ? 'VIP' :
                     filter === 'inactivos' ? 'Inactivos' : 'Todos'} ({count})
                  </button>
                );
              })}
            </div>

            {/* Search Input */}
            <div className="relative w-full sm:w-64">
              <input
                type="text"
                placeholder="Buscar cliente por nombre o cel..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-white border border-stone-200 rounded-xl py-2 pl-3 pr-10 text-xs focus:outline-none focus:border-stone-900"
              />
              <Search size={14} className="absolute right-3 top-2.5 text-stone-400" />
            </div>

          </div>

          {/* Customers Table with History Drawer access */}
          {filteredCustomers.length === 0 ? (
            <div className="bg-white rounded-2xl border border-stone-200 py-12 text-center text-xs text-stone-500">
              No se encontraron clientes para la búsqueda o el segmento seleccionado.
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-stone-50 border-b border-stone-200 text-stone-500 font-bold uppercase tracking-wider">
                      <th className="p-4">Cliente</th>
                      <th className="p-4">Contacto / Celular</th>
                      <th className="p-4">Puntos</th>
                      <th className="p-4">Pedidos / Total Gastado</th>
                      <th className="p-4">Última Visita</th>
                      <th className="p-4">Segmento</th>
                      <th className="p-4 text-right">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {filteredCustomers.map((cust) => {
                      const seg = getCustomerSegment(cust);
                      const ordersCount = getOrdersCount(cust.phone);
                      const days = getDaysSinceLastPurchase(cust.lastPurchaseAt);

                      return (
                        <tr key={cust.phone} className="hover:bg-stone-50/65">
                          <td className="p-4">
                            <div className="flex items-center gap-2">
                              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-black bg-stone-100 text-stone-700`}>
                                <User size={14} />
                              </div>
                              <div>
                                <span className="font-bold text-stone-950 block text-xs">{cust.name}</span>
                                <span className="text-[10px] text-stone-400">Miembro desde: {new Date(cust.lastPurchaseAt).toLocaleDateString()}</span>
                              </div>
                            </div>
                          </td>
                          <td className="p-4 font-semibold text-stone-700">{cust.phone}</td>
                          <td className="p-4">
                            <span className="font-black text-xs text-amber-600 bg-amber-50 border border-amber-200 rounded-full px-2.5 py-1">
                              💎 {cust.points} pts
                            </span>
                          </td>
                          <td className="p-4">
                            <span className="font-bold block text-stone-800">{ordersCount} pedidos</span>
                            <span className="text-stone-400 text-[10px]">{cust.totalSpent} Bs en total</span>
                          </td>
                          <td className="p-4">
                            <span className="font-medium text-stone-700 block">{new Date(cust.lastPurchaseAt).toLocaleDateString()}</span>
                            <span className="text-[10px] text-stone-400 block mt-0.5">Hace {days} {days === 1 ? 'día' : 'días'}</span>
                          </td>
                          <td className="p-4">
                            <span className={`inline-block px-2.5 py-1 rounded-full text-[9px] font-bold uppercase tracking-wider ${
                              seg === 'vip' ? 'bg-amber-100 text-amber-800 border border-amber-200' :
                              seg === 'frecuente' ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' :
                              seg === 'nuevo' ? 'bg-sky-100 text-sky-800 border border-sky-200' :
                              'bg-red-100 text-red-800 border border-red-200'
                            }`}>
                              {seg}
                            </span>
                          </td>
                          <td className="p-4 text-right">
                            <div className="flex justify-end gap-1.5">
                              <button
                                onClick={() => handleViewCustomerHistory(cust.phone)}
                                className="bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold py-1.5 px-3 rounded-lg transition"
                              >
                                Ver Historial
                              </button>
                              
                              <a
                                href={`https://wa.me/${cust.phone.trim().replace(/\D/g, '')}?text=${getPromoTemplateText(cust.name, seg, days)}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-1.5 px-3 rounded-lg transition flex items-center gap-1 shadow-sm"
                              >
                                WhatsApp 📢
                              </a>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

        </div>
      )}

      {/* SUBTAB 3: CLIENTES INACTIVOS */}
      {subTab === 'inactive' && (
        <div className="space-y-4" id="subtab-inactive">
          
          {/* Header instructions & Threshold picker */}
          <div className="bg-red-50 border border-red-200 rounded-2xl p-5 text-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div className="space-y-1">
              <h4 className="font-extrabold text-red-950 flex items-center gap-1">
                <Clock size={14} className="text-red-600 animate-pulse" /> Campaña de Recuperación de Clientes Inactivos
              </h4>
              <p className="text-red-700">
                Apunta a clientes que disfrutan tu menú pero que no compran recientemente. Selecciona el umbral para filtrar y enviarles campañas personalizadas.
              </p>
            </div>

            {/* Threshold controls */}
            <div className="flex items-center gap-1 bg-white border border-stone-200 p-1 rounded-xl">
              <span className="text-stone-500 font-bold px-2 text-[10px] uppercase">Umbral de Inactividad:</span>
              <button
                onClick={() => setInactiveDaysFilter(7)}
                className={`py-1.5 px-3 rounded-lg font-bold text-[11px] transition ${
                  inactiveDaysFilter === 7 ? 'bg-red-600 text-white' : 'hover:bg-stone-100 text-stone-600'
                }`}
              >
                7+ días
              </button>
              <button
                onClick={() => setInactiveDaysFilter(15)}
                className={`py-1.5 px-3 rounded-lg font-bold text-[11px] transition ${
                  inactiveDaysFilter === 15 ? 'bg-red-600 text-white' : 'hover:bg-stone-100 text-stone-600'
                }`}
              >
                15+ días
              </button>
              <button
                onClick={() => setInactiveDaysFilter(30)}
                className={`py-1.5 px-3 rounded-lg font-bold text-[11px] transition ${
                  inactiveDaysFilter === 30 ? 'bg-red-600 text-white' : 'hover:bg-stone-100 text-stone-600'
                }`}
              >
                30+ días
              </button>
            </div>
          </div>

          {/* Inactive clients listing */}
          {inactiveCustomersFiltered.length === 0 ? (
            <div className="bg-white rounded-2xl border border-stone-200 py-12 text-center text-xs text-stone-500">
              🎉 ¡Excelente! No tienes clientes inactivos con más de {inactiveDaysFilter} días sin comprar.
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-stone-50 border-b border-stone-200 text-stone-500 font-bold uppercase tracking-wider">
                      <th className="p-4">Cliente</th>
                      <th className="p-4">WhatsApp / Celular</th>
                      <th className="p-4">Tiempo Inactivo</th>
                      <th className="p-4">Total Histórico</th>
                      <th className="p-4">Puntos Disponibles</th>
                      <th className="p-4 text-right">Campaña de Recuperación</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {inactiveCustomersFiltered.map((cust) => {
                      const days = getDaysSinceLastPurchase(cust.lastPurchaseAt);
                      const ordersCount = getOrdersCount(cust.phone);
                      
                      return (
                        <tr key={cust.phone} className="hover:bg-stone-50">
                          <td className="p-4 font-bold text-stone-900 flex items-center gap-2">
                            <div className="w-7 h-7 rounded-full bg-red-50 text-red-600 flex items-center justify-center text-xs font-black">
                              {cust.name.substring(0, 1).toUpperCase()}
                            </div>
                            {cust.name}
                          </td>
                          <td className="p-4 font-medium text-stone-600">{cust.phone}</td>
                          <td className="p-4">
                            <span className="text-red-600 font-black bg-red-50 border border-red-100 rounded-full px-2.5 py-1 text-[11px]">
                              Hace {days} días
                            </span>
                          </td>
                          <td className="p-4">
                            <span className="font-bold text-stone-900 block">{cust.totalSpent} Bs</span>
                            <span className="text-[10px] text-stone-400 block">{ordersCount} pedidos hechos</span>
                          </td>
                          <td className="p-4 text-stone-700 font-bold">💎 {cust.points} Pts</td>
                          <td className="p-4 text-right">
                            <a
                              href={`https://wa.me/${cust.phone.trim().replace(/\D/g, '')}?text=${getPromoTemplateText(cust.name, 'inactivo', days)}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 bg-red-600 hover:bg-red-700 text-white font-extrabold py-2 px-4 rounded-xl transition shadow-md"
                            >
                              Enviar Oferta VOLVER 🎁
                            </a>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

        </div>
      )}

      {/* SUBTAB 4: CENTRO DE PROMOCIONES */}
      {subTab === 'promotions' && (
        <div className="space-y-4" id="subtab-promotions">
          
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-md font-black text-stone-950 uppercase tracking-wider">Centro de Promociones Club</h3>
              <p className="text-xs text-stone-500">Configura incentivos globales que tus clientes verán activos en la plataforma.</p>
            </div>

            <button
              onClick={() => {
                setPromoForm({
                  name: "",
                  type: "descuento",
                  value: "",
                  productId: products[0]?.id || "",
                  code: ""
                });
                setShowPromoModal(true);
              }}
              className={`font-extrabold text-xs py-2 px-4 rounded-xl transition flex items-center gap-1.5 ${adminColors.buttonBg}`}
            >
              <PlusCircle size={15} strokeWidth={2.5} /> Nueva Promoción
            </button>
          </div>

          {/* List of current promotions */}
          {loadingPromos ? (
            <div className="py-8 text-center text-stone-500 text-xs">Cargando catálogo de promociones...</div>
          ) : promotions.length === 0 ? (
            <div className="bg-white rounded-2xl border border-stone-200 py-12 text-center text-xs text-stone-500">
              No hay promociones activas creadas en este momento. Crea una nueva promoción arriba.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {promotions.map((promo) => {
                const freeProd = products.find(p => p.id === promo.productId);
                return (
                  <div key={promo.id} className="bg-white border border-stone-200 rounded-2xl p-5 shadow-sm flex flex-col justify-between space-y-4">
                    <div className="space-y-2">
                      <div className="flex justify-between items-start">
                        <span className={`inline-block text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full ${
                          promo.type === 'descuento' ? 'bg-sky-100 text-sky-800' :
                          promo.type === 'producto_gratis' ? 'bg-emerald-100 text-emerald-800' :
                          'bg-violet-100 text-violet-800'
                        }`}>
                          {promo.type === 'descuento' ? 'Descuento' :
                           promo.type === 'producto_gratis' ? 'Producto Gratis' : 'Doble Puntos'}
                        </span>
                        
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => handleTogglePromo(promo)}
                            className={`w-11 h-6 rounded-full p-0.5 transition-colors focus:outline-none ${
                              promo.isActive ? 'bg-emerald-500' : 'bg-stone-300'
                            }`}
                          >
                            <div className={`bg-white w-5 h-5 rounded-full shadow-md transform transition-transform ${
                              promo.isActive ? 'translate-x-5' : 'translate-x-0'
                            }`} />
                          </button>
                        </div>
                      </div>

                      <h4 className="font-extrabold text-stone-900 text-sm leading-snug">{promo.name}</h4>
                      
                      {promo.code && (
                        <span className="inline-block bg-stone-100 text-stone-700 font-mono font-bold text-[10px] px-2 py-0.5 rounded border border-stone-200">
                          CÓDIGO: {promo.code}
                        </span>
                      )}

                      <div className="text-xs space-y-1 pt-1 text-stone-600">
                        {promo.type === 'descuento' && (
                          <p className="flex items-center gap-1 text-sky-700 font-bold">
                            <Percent size={13} /> {promo.value}% de descuento en el carrito
                          </p>
                        )}
                        {promo.type === 'producto_gratis' && (
                          <p className="flex items-center gap-1 text-emerald-700 font-bold">
                            <Gift size={13} /> Regalo: {freeProd ? freeProd.name : "Producto Eliminado"}
                          </p>
                        )}
                        {promo.type === 'doble_puntos' && (
                          <p className="flex items-center gap-1 text-violet-700 font-bold">
                            <Coins size={13} /> Multiplicador: x{promo.value || 2} puntos en cada Bs consumido
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="pt-3 border-t border-stone-100 flex justify-between items-center">
                      <span className="text-[10px] text-stone-400 font-bold uppercase">
                        {promo.isActive ? '🟢 Activa' : '🔴 Pausada'}
                      </span>

                      <button
                        onClick={() => handleDeletePromo(promo.id)}
                        className="text-red-500 hover:text-red-700 p-1 rounded transition"
                        title="Eliminar Promoción"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

        </div>
      )}

      {/* CUSTOMER HISTORY DRAWER / MODAL */}
      {selectedCustPhone && (
        <div className="fixed inset-0 bg-stone-950/70 z-50 flex items-center justify-end backdrop-blur-sm transition-all" id="customer-history-drawer">
          <div className="bg-white h-full w-full max-w-md p-6 flex flex-col justify-between shadow-2xl overflow-y-auto animate-slide-in">
            
            <div className="space-y-6">
              
              {/* Drawer Header */}
              <div className="flex justify-between items-center border-b border-stone-100 pb-4">
                <div className="flex items-center gap-2">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${adminColors.bgLight} ${adminColors.text} font-black text-md`}>
                    {customers.find(c => c.phone === selectedCustPhone)?.name.substring(0,1).toUpperCase() || "C"}
                  </div>
                  <div>
                    <h3 className="font-extrabold text-stone-950 text-sm">
                      {customers.find(c => c.phone === selectedCustPhone)?.name || "Cliente"}
                    </h3>
                    <p className="text-[11px] text-stone-400">WhatsApp: {selectedCustPhone}</p>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedCustPhone(null)}
                  className="p-1 hover:bg-stone-100 rounded-full text-stone-400 hover:text-stone-700 transition"
                >
                  <XCircle size={20} />
                </button>
              </div>

              {/* History Stats Cards */}
              {(() => {
                const customer = customers.find(c => c.phone === selectedCustPhone);
                if (!customer) return null;
                const days = getDaysSinceLastPurchase(customer.lastPurchaseAt);
                return (
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className="bg-stone-50 border border-stone-200 rounded-xl p-3">
                      <span className="text-stone-400 font-bold block text-[9px] uppercase">Puntos Acumulados</span>
                      <strong className="text-stone-950 font-black text-sm block mt-0.5">💎 {customer.points} Pts</strong>
                    </div>
                    <div className="bg-stone-50 border border-stone-200 rounded-xl p-3">
                      <span className="text-stone-400 font-bold block text-[9px] uppercase">Gasto Histórico</span>
                      <strong className="text-stone-950 font-black text-sm block mt-0.5">{customer.totalSpent} Bs</strong>
                    </div>
                    <div className="bg-stone-50 border border-stone-200 rounded-xl p-3">
                      <span className="text-stone-400 font-bold block text-[9px] uppercase">Pedidos Totales</span>
                      <strong className="text-stone-950 font-black text-sm block mt-0.5">{custHistoryOrders.length} pedidos</strong>
                    </div>
                    <div className="bg-stone-50 border border-stone-200 rounded-xl p-3">
                      <span className="text-stone-400 font-bold block text-[9px] uppercase">Último Pedido</span>
                      <strong className="text-stone-950 font-black text-[10px] block mt-0.5">Hace {days} días</strong>
                    </div>
                  </div>
                );
              })()}

              {/* Orders History List */}
              <div className="space-y-3">
                <h4 className="font-extrabold text-stone-950 text-xs uppercase tracking-wider flex items-center gap-1">
                  <ShoppingBag size={13} /> Historial de Compras
                </h4>

                <div className="space-y-3 divide-y divide-stone-100 max-h-[40vh] overflow-y-auto scrollbar-none pr-1">
                  {custHistoryOrders.length === 0 ? (
                    <div className="py-8 text-center text-stone-400 text-xs">No hay pedidos registrados en el sistema.</div>
                  ) : (
                    custHistoryOrders.map((order) => (
                      <div key={order.id} className="pt-3 first:pt-0 text-xs">
                        <div className="flex justify-between items-center mb-1">
                          <strong className="text-stone-900 font-black">Pedido #{order.id}</strong>
                          <span className="text-stone-400 text-[10px]">{new Date(order.createdAt).toLocaleDateString()}</span>
                        </div>
                        
                        <div className="text-stone-500 pl-1 space-y-0.5">
                          {order.items.map((item, i) => (
                            <p key={i} className="text-[11px]">
                              {item.quantity}x {item.name} {item.isReward ? <span className="text-red-500 text-[9px] font-bold">(Premio)</span> : ""}
                            </p>
                          ))}
                        </div>

                        <div className="flex justify-between items-center mt-2 pt-1 border-t border-dashed border-stone-100">
                          <span className="text-emerald-600 font-bold text-[10px]">💎 +{order.pointsEarned} pts {order.pointsDeducted ? `- ${order.pointsDeducted}` : ""}</span>
                          <span className="font-extrabold text-stone-950">{order.total} Bs</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

            </div>

            {/* Bottom Actions */}
            <div className="pt-4 border-t border-stone-100 mt-6 flex gap-2">
              <a
                href={`https://wa.me/${selectedCustPhone.trim().replace(/\D/g, '')}?text=${encodeURIComponent(`¡Hola! Tienes *${customers.find(c=>c.phone === selectedCustPhone)?.points || 0} puntos* acumulados en *${config.name}* 🍔. Recuerda que puedes canjearlos por grandes premios. ¡Esperamos tu pedido hoy!`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold py-3 rounded-2xl text-center text-xs transition flex justify-center items-center gap-1.5 shadow-md"
              >
                Enviar Campaña por WhatsApp 💬
              </a>
              <button
                onClick={() => setSelectedCustPhone(null)}
                className="bg-stone-200 hover:bg-stone-300 text-stone-700 font-bold py-3 px-5 rounded-2xl text-xs transition"
              >
                Cerrar
              </button>
            </div>

          </div>
        </div>
      )}

      {/* PROMOTION CREATION MODAL */}
      {showPromoModal && (
        <div className="fixed inset-0 bg-stone-950/70 z-50 flex items-center justify-center p-4 backdrop-blur-sm" id="promo-creation-modal">
          <div className="bg-white rounded-3xl w-full max-w-md overflow-hidden shadow-2xl">
            
            <div className="p-4 bg-stone-900 text-white flex justify-between items-center">
              <div>
                <h3 className="font-extrabold text-sm flex items-center gap-1.5">
                  <PlusCircle size={16} /> Crear Nueva Promoción
                </h3>
                <p className="text-[10px] text-stone-300">Completa los datos para activar la promoción.</p>
              </div>
              <button 
                onClick={() => setShowPromoModal(false)}
                className="p-1 hover:bg-white/10 rounded-full text-white/80 transition"
              >
                <XCircle size={20} />
              </button>
            </div>

            <form onSubmit={handleCreatePromo} className="p-6 space-y-4 text-xs">
              
              <div className="space-y-1">
                <label className="text-stone-500 font-bold block">Nombre de la Promoción *</label>
                <input
                  type="text"
                  required
                  placeholder="Ej. 15% de Descuento Fin de Semana"
                  value={promoForm.name}
                  onChange={(e) => setPromoForm({ ...promoForm, name: e.target.value })}
                  className="w-full bg-stone-50 border border-stone-200 rounded-lg p-2.5 font-semibold text-stone-900 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-stone-500 font-bold block">Código Promocional (Opcional)</label>
                  <input
                    type="text"
                    placeholder="Ej. FINDE15"
                    value={promoForm.code}
                    onChange={(e) => setPromoForm({ ...promoForm, code: e.target.value })}
                    className="w-full bg-stone-50 border border-stone-200 rounded-lg p-2.5 font-semibold text-stone-900 focus:outline-none placeholder-stone-400 uppercase"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-stone-500 font-bold block">Tipo de Beneficio *</label>
                  <select
                    value={promoForm.type}
                    onChange={(e) => setPromoForm({ ...promoForm, type: e.target.value as any })}
                    className="w-full bg-stone-50 border border-stone-200 rounded-lg p-2.5 font-bold text-stone-950 focus:outline-none"
                  >
                    <option value="descuento">Descuento Porcentual</option>
                    <option value="producto_gratis">Producto Gratis de Regalo</option>
                    <option value="doble_puntos">Doble Puntos de Fidelidad</option>
                  </select>
                </div>
              </div>

              {promoForm.type === 'descuento' && (
                <div className="space-y-1 animate-fade-in">
                  <label className="text-stone-500 font-bold block">Porcentaje de Descuento (%) *</label>
                  <input
                    type="number"
                    required
                    min="1"
                    max="100"
                    placeholder="Ej. 15"
                    value={promoForm.value}
                    onChange={(e) => setPromoForm({ ...promoForm, value: e.target.value })}
                    className="w-full bg-stone-50 border border-stone-200 rounded-lg p-2.5 font-bold text-stone-900 focus:outline-none"
                  />
                </div>
              )}

              {promoForm.type === 'doble_puntos' && (
                <div className="space-y-1 animate-fade-in">
                  <label className="text-stone-500 font-bold block">Multiplicador de Puntos *</label>
                  <input
                    type="number"
                    required
                    min="1.1"
                    step="0.1"
                    placeholder="Ej. 2 para doble puntos, 3 para triple"
                    value={promoForm.value}
                    onChange={(e) => setPromoForm({ ...promoForm, value: e.target.value })}
                    className="w-full bg-stone-50 border border-stone-200 rounded-lg p-2.5 font-bold text-stone-900 focus:outline-none"
                  />
                </div>
              )}

              {promoForm.type === 'producto_gratis' && (
                <div className="space-y-1 animate-fade-in">
                  <label className="text-stone-500 font-bold block">Selecciona el Producto de Regalo *</label>
                  <select
                    required
                    value={promoForm.productId}
                    onChange={(e) => setPromoForm({ ...promoForm, productId: e.target.value })}
                    className="w-full bg-stone-50 border border-stone-200 rounded-lg p-2.5 font-bold text-stone-950 focus:outline-none"
                  >
                    <option value="">-- Elige un producto --</option>
                    {products.map((prod) => (
                      <option key={prod.id} value={prod.id}>{prod.name} ({prod.price} Bs)</option>
                    ))}
                  </select>
                </div>
              )}

              <div className="pt-4 border-t border-stone-100 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowPromoModal(false)}
                  className="bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold py-2.5 px-4 rounded-xl transition"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className={`font-black py-2.5 px-5 rounded-xl transition shadow-md ${adminColors.buttonBg}`}
                >
                  Crear Promoción ✓
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
};
