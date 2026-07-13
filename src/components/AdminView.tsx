import React, { useState, useEffect } from "react";
import { 
  DollarSign, 
  ShoppingBag, 
  Users, 
  Plus, 
  Edit, 
  Trash2, 
  TrendingUp, 
  Check, 
  RotateCcw,
  RefreshCw,
  Search,
  ExternalLink,
  ChevronLeft,
  X,
  Eye,
  Settings,
  Gift,
  Award,
  MapPin,
  Phone,
  Palette,
  BarChart3,
  Flame,
  UtensilsCrossed
} from "lucide-react";
import { Category, Product, Order, Customer, DashboardStats, Reward, RestaurantConfig } from "../types";
import { DynamicIcon } from "./Icons";
import { MarketingView } from "./MarketingView";

interface AdminViewProps {
  onNavigateToClient: () => void;
}

export const AdminView: React.FC<AdminViewProps> = ({ onNavigateToClient }) => {
  // Navigation / Tabs within Admin Panel
  const [activeTab, setActiveTab] = useState<'dashboard' | 'pedidos' | 'clientes' | 'productos' | 'categorias' | 'recompensas' | 'configuracion' | 'marketing'>('dashboard');

  // Backend States
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [config, setConfig] = useState<RestaurantConfig>({
    name: "FoodClub Premium",
    logo: "https://images.unsplash.com/photo-1552566626-52f8b828add9?w=300&auto=format&fit=crop&q=80",
    primaryColor: "amber",
    address: "Av. San Martín #456, Equipetrol, Santa Cruz de la Sierra",
    phone: "76543210",
    pointsRatio: 1
  });

  const [stats, setStats] = useState<DashboardStats>({ 
    dailySales: 0, 
    dailyOrders: 0, 
    totalCustomers: 0,
    totalSales: 0,
    totalPointsGiven: 0,
    topProducts: [],
    topCustomers: []
  });

  // UI / Form States
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // Product Modals / Forms
  const [showProductModal, setShowProductModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [prodForm, setProdForm] = useState({
    name: "",
    description: "",
    price: "",
    image: "",
    categoryId: "",
    available: true
  });

  // Category Modals / Forms
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [catForm, setCatForm] = useState({
    name: "",
    icon: "Utensils"
  });

  // Reward Modals / Forms
  const [showRewardModal, setShowRewardModal] = useState(false);
  const [editingReward, setEditingReward] = useState<Reward | null>(null);
  const [rewardForm, setRewardForm] = useState({
    name: "",
    pointsRequired: ""
  });

  // Restaurant Config Form
  const [configForm, setConfigForm] = useState<RestaurantConfig>({
    name: "",
    logo: "",
    primaryColor: "amber",
    address: "",
    phone: "",
    pointsRatio: 1
  });

  // Selected Order Detail Modal (for reviewing items list)
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  // Available lucide-icon list to pick from in category form
  const availableIcons = ["Beef", "Pizza", "Flame", "CupSoda", "CakeSlice", "Coffee", "Cookie", "Salad", "Wine", "IceCream"];

  useEffect(() => {
    fetchAllData();
  }, [activeTab]);

  const fetchAllData = async () => {
    setLoading(true);
    try {
      await Promise.all([
        fetchConfig(),
        fetchCategories(),
        fetchProducts(),
        fetchOrders(),
        fetchCustomers(),
        fetchRewards(),
        fetchStats()
      ]);
    } catch (err) {
      console.error("Error fetching admin data:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchConfig = async () => {
    const res = await fetch("/api/config");
    if (res.ok) {
      const data = await res.json();
      setConfig(data);
      setConfigForm(data);
    }
  };

  const fetchCategories = async () => {
    const res = await fetch("/api/categories");
    if (res.ok) setCategories(await res.json());
  };

  const fetchProducts = async () => {
    const res = await fetch("/api/products");
    if (res.ok) setProducts(await res.json());
  };

  const fetchOrders = async () => {
    const res = await fetch("/api/orders");
    if (res.ok) {
      const data: Order[] = await res.json();
      data.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      setOrders(data);
    }
  };

  const fetchCustomers = async () => {
    const res = await fetch("/api/customers");
    if (res.ok) {
      const data: Customer[] = await res.json();
      data.sort((a, b) => b.totalSpent - a.totalSpent);
      setCustomers(data);
    }
  };

  const fetchRewards = async () => {
    const res = await fetch("/api/rewards");
    if (res.ok) setRewards(await res.json());
  };

  const fetchStats = async () => {
    const res = await fetch("/api/stats");
    if (res.ok) setStats(await res.json());
  };

  // Reset demo store
  const handleResetDemo = async () => {
    if (window.confirm("¿Estás seguro de que deseas restablecer los datos de demostración? Se borrarán todos los pedidos y clientes registrados.")) {
      try {
        const res = await fetch("/api/reset-demo", { method: "POST" });
        if (res.ok) {
          alert("Datos restaurados al modo de demostración.");
          fetchAllData();
        }
      } catch (err) {
        alert("Error de conexión al restablecer datos.");
      }
    }
  };

  // Restaurant Config Save
  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/config", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(configForm)
      });
      if (res.ok) {
        const updated = await res.json();
        setConfig(updated);
        alert("Configuración de restaurante guardada con éxito.");
        fetchAllData();
      } else {
        alert("Error al guardar la configuración");
      }
    } catch (err) {
      console.error(err);
      alert("Error de red");
    }
  };

  // Product CRUD Handlers
  const handleOpenProductCreate = () => {
    setEditingProduct(null);
    setProdForm({
      name: "",
      description: "",
      price: "",
      image: "",
      categoryId: categories[0]?.id || "",
      available: true
    });
    setShowProductModal(true);
  };

  const handleOpenProductEdit = (prod: Product) => {
    setEditingProduct(prod);
    setProdForm({
      name: prod.name,
      description: prod.description,
      price: prod.price.toString(),
      image: prod.image,
      categoryId: prod.categoryId,
      available: prod.available
    });
    setShowProductModal(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prodForm.name || !prodForm.price || !prodForm.categoryId) {
      alert("Por favor completa los campos obligatorios.");
      return;
    }

    const payload = {
      name: prodForm.name,
      description: prodForm.description,
      price: parseFloat(prodForm.price),
      image: prodForm.image,
      categoryId: prodForm.categoryId,
      available: prodForm.available
    };

    const url = editingProduct ? `/api/products/${editingProduct.id}` : "/api/products";
    const method = editingProduct ? "PUT" : "POST";

    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        setShowProductModal(false);
        fetchProducts();
        fetchStats();
      } else {
        alert("Error al guardar el producto");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (window.confirm("¿Seguro que deseas eliminar este producto?")) {
      try {
        const res = await fetch(`/api/products/${id}`, { method: "DELETE" });
        if (res.ok) {
          fetchProducts();
        } else {
          alert("Error al eliminar");
        }
      } catch (err) {
        console.error(err);
      }
    }
  };

  // Category CRUD Handlers
  const handleOpenCategoryCreate = () => {
    setEditingCategory(null);
    setCatForm({
      name: "",
      icon: "Utensils"
    });
    setShowCategoryModal(true);
  };

  const handleOpenCategoryEdit = (cat: Category) => {
    setEditingCategory(cat);
    setCatForm({
      name: cat.name,
      icon: cat.icon
    });
    setShowCategoryModal(true);
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catForm.name) return;

    const url = editingCategory ? `/api/categories/${editingCategory.id}` : "/api/categories";
    const method = editingCategory ? "PUT" : "POST";

    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(catForm)
      });

      if (res.ok) {
        setShowCategoryModal(false);
        fetchCategories();
      } else {
        alert("Error al guardar la categoría");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteCategory = async (id: string) => {
    if (window.confirm("¿Seguro que deseas eliminar esta categoría? Esto también eliminará todos los productos en ella de forma automática.")) {
      try {
        const res = await fetch(`/api/categories/${id}`, { method: "DELETE" });
        if (res.ok) {
          fetchCategories();
          fetchProducts();
        } else {
          alert("Error al eliminar la categoría");
        }
      } catch (err) {
        console.error(err);
      }
    }
  };

  // Reward CRUD Handlers
  const handleOpenRewardCreate = () => {
    setEditingReward(null);
    setRewardForm({ name: "", pointsRequired: "" });
    setShowRewardModal(true);
  };

  const handleOpenRewardEdit = (rew: Reward) => {
    setEditingReward(rew);
    setRewardForm({
      name: rew.name,
      pointsRequired: rew.pointsRequired.toString()
    });
    setShowRewardModal(true);
  };

  const handleSaveReward = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rewardForm.name || !rewardForm.pointsRequired) {
      alert("Por favor completa los campos obligatorios.");
      return;
    }

    const payload = {
      name: rewardForm.name,
      pointsRequired: parseInt(rewardForm.pointsRequired)
    };

    const url = editingReward ? `/api/rewards/${editingReward.id}` : "/api/rewards";
    const method = editingReward ? "PUT" : "POST";

    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        setShowRewardModal(false);
        fetchRewards();
      } else {
        alert("Error al guardar la recompensa");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteReward = async (id: string) => {
    if (window.confirm("¿Seguro que deseas eliminar este premio del catálogo?")) {
      try {
        const res = await fetch(`/api/rewards/${id}`, { method: "DELETE" });
        if (res.ok) {
          fetchRewards();
        } else {
          alert("Error al eliminar");
        }
      } catch (err) {
        console.error(err);
      }
    }
  };

  // Order status progression handler
  const handleUpdateOrderStatus = async (orderId: string, status: 'pendiente' | 'preparando' | 'entregado') => {
    try {
      const res = await fetch(`/api/orders/${orderId}/status`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status })
      });
      if (res.ok) {
        fetchOrders();
        fetchStats();
        // Update local modal if open
        if (selectedOrder && selectedOrder.id === orderId) {
          setSelectedOrder({ ...selectedOrder, status });
        }
      } else {
        alert("Error al actualizar el estado");
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Filter lists based on search
  const filteredOrders = orders.filter(o => 
    o.customerName.toLowerCase().includes(searchQuery.toLowerCase()) || 
    o.customerPhone.includes(searchQuery) ||
    o.id.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredCustomers = customers.filter(c => 
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    c.phone.includes(searchQuery)
  );

  const filteredProductsList = products.filter(p => 
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (categories.find(c => c.id === p.categoryId)?.name || "").toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Dynamic colors matching config primaryColor
  const adminColors = (() => {
    switch (config.primaryColor) {
      case 'emerald':
        return {
          bg: 'bg-emerald-500',
          text: 'text-emerald-500',
          textHover: 'hover:text-emerald-600',
          border: 'border-emerald-500',
          ring: 'focus:ring-emerald-500',
          buttonBg: 'bg-emerald-500 hover:bg-emerald-600 text-white',
          bgLight: 'bg-emerald-50',
          activeTab: 'bg-emerald-500 text-white'
        };
      case 'rose':
        return {
          bg: 'bg-rose-500',
          text: 'text-rose-500',
          textHover: 'hover:text-rose-600',
          border: 'border-rose-500',
          ring: 'focus:ring-rose-500',
          buttonBg: 'bg-rose-500 hover:bg-rose-600 text-white',
          bgLight: 'bg-rose-50',
          activeTab: 'bg-rose-500 text-white'
        };
      case 'indigo':
        return {
          bg: 'bg-indigo-500',
          text: 'text-indigo-500',
          textHover: 'hover:text-indigo-600',
          border: 'border-indigo-500',
          ring: 'focus:ring-indigo-500',
          buttonBg: 'bg-indigo-500 hover:bg-indigo-600 text-white',
          bgLight: 'bg-indigo-50',
          activeTab: 'bg-indigo-500 text-white'
        };
      case 'orange':
        return {
          bg: 'bg-orange-500',
          text: 'text-orange-500',
          textHover: 'hover:text-orange-600',
          border: 'border-orange-500',
          ring: 'focus:ring-orange-500',
          buttonBg: 'bg-orange-500 hover:bg-orange-600 text-white',
          bgLight: 'bg-orange-50',
          activeTab: 'bg-orange-500 text-white'
        };
      case 'amber':
      default:
        return {
          bg: 'bg-amber-500',
          text: 'text-amber-500',
          textHover: 'hover:text-amber-600',
          border: 'border-amber-500',
          ring: 'focus:ring-amber-500',
          buttonBg: 'bg-amber-500 hover:bg-amber-600 text-stone-950',
          bgLight: 'bg-amber-50',
          activeTab: 'bg-amber-500 text-stone-950'
        };
    }
  })();

  return (
    <div className="min-h-screen bg-stone-100 text-stone-800 font-sans pb-16 animate-fade-in" id="admin-view-root">
      
      {/* Admin Navbar */}
      <nav className="bg-stone-900 text-white py-4 px-4 sticky top-0 z-40 shadow-md">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className={`text-xl font-black tracking-tight ${adminColors.text}`}>{config.name}</span>
              <span className="bg-stone-800 text-stone-300 text-[10px] font-bold px-2 py-0.5 rounded-full border border-stone-700">
                PLATAFORMA MULTI-LOCAL
              </span>
            </div>

            <button 
              onClick={onNavigateToClient}
              className={`sm:hidden flex items-center gap-1.5 font-bold text-xs py-1.5 px-3 rounded-lg transition ${adminColors.buttonBg}`}
            >
              <ChevronLeft size={14} strokeWidth={2.5} /> Ver Menú (Cliente)
            </button>
          </div>

          {/* Nav Links */}
          <div className="flex gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
            <button
              onClick={() => { setActiveTab('dashboard'); setSearchQuery(""); }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 transition ${
                activeTab === 'dashboard' ? adminColors.activeTab : 'bg-stone-800 text-stone-300 hover:bg-stone-700'
              }`}
            >
              📊 Resumen
            </button>
            <button
              onClick={() => { setActiveTab('pedidos'); setSearchQuery(""); }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 transition relative ${
                activeTab === 'pedidos' ? adminColors.activeTab : 'bg-stone-800 text-stone-300 hover:bg-stone-700'
              }`}
            >
              🛍️ Pedidos {orders.filter(o => o.status === 'pendiente').length > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-red-500 text-white w-4.5 h-4.5 text-[9px] rounded-full flex items-center justify-center font-bold">
                  {orders.filter(o => o.status === 'pendiente').length}
                </span>
              )}
            </button>
            <button
              onClick={() => { setActiveTab('clientes'); setSearchQuery(""); }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 transition ${
                activeTab === 'clientes' ? adminColors.activeTab : 'bg-stone-800 text-stone-300 hover:bg-stone-700'
              }`}
            >
              👥 Clientes
            </button>
            <button
              onClick={() => { setActiveTab('productos'); setSearchQuery(""); }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 transition ${
                activeTab === 'productos' ? adminColors.activeTab : 'bg-stone-800 text-stone-300 hover:bg-stone-700'
              }`}
            >
              🍔 Productos
            </button>
            <button
              onClick={() => { setActiveTab('categorias'); setSearchQuery(""); }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 transition ${
                activeTab === 'categorias' ? adminColors.activeTab : 'bg-stone-800 text-stone-300 hover:bg-stone-700'
              }`}
            >
              📂 Categorías
            </button>
            <button
              onClick={() => { setActiveTab('recompensas'); setSearchQuery(""); }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 transition ${
                activeTab === 'recompensas' ? adminColors.activeTab : 'bg-stone-800 text-stone-300 hover:bg-stone-700'
              }`}
            >
              🎁 Premios Club
            </button>
            <button
              onClick={() => { setActiveTab('marketing'); setSearchQuery(""); }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 transition ${
                activeTab === 'marketing' ? adminColors.activeTab : 'bg-stone-800 text-stone-300 hover:bg-stone-700'
              }`}
            >
              📢 Marketing
            </button>
            <button
              onClick={() => { setActiveTab('configuracion'); setSearchQuery(""); }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 transition ${
                activeTab === 'configuracion' ? adminColors.activeTab : 'bg-stone-800 text-stone-300 hover:bg-stone-700'
              }`}
            >
              ⚙️ Configurar Local
            </button>
          </div>

          <button 
            onClick={onNavigateToClient}
            className={`hidden sm:flex items-center gap-1.5 font-bold text-xs py-2 px-4 rounded-xl transition ${adminColors.buttonBg}`}
          >
            Ver Menú (Cliente) <ExternalLink size={14} />
          </button>
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="max-w-6xl mx-auto px-4 mt-6">
        
        {/* Loading Overlay */}
        {loading && (
          <div className="flex justify-center items-center py-12">
            <span className="animate-spin h-8 w-8 border-4 border-stone-900 border-t-transparent rounded-full mr-3"></span>
            <span className="text-stone-500 font-semibold text-sm">Cargando datos del Club...</span>
          </div>
        )}

        {/* TAB: DASHBOARD */}
        {!loading && activeTab === 'dashboard' && (
          <div className="space-y-6" id="admin-tab-dashboard">
            
            {/* Quick Demo Utilities banner */}
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <h4 className="font-extrabold text-stone-900 text-sm">Simulador y Demo del Club</h4>
                <p className="text-xs text-stone-600 mt-0.5">El sistema simula un flujo real. Configura premios, pide desde el cliente para sumar puntos y canjea regalos sin código de mentira.</p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={handleResetDemo}
                  className="bg-stone-900 text-white font-bold text-xs py-2 px-3.5 rounded-xl hover:bg-stone-950 transition flex items-center gap-1.5 shadow-sm"
                >
                  <RotateCcw size={13} /> Reiniciar Demo
                </button>
                <button
                  onClick={fetchAllData}
                  className="bg-white text-stone-700 border border-stone-200 font-bold text-xs py-2 px-3.5 rounded-xl hover:bg-stone-50 transition flex items-center gap-1.5 shadow-sm"
                >
                  <RefreshCw size={13} /> Sincronizar
                </button>
              </div>
            </div>

            {/* Daily statistics Grid (5 columns on desktop) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4" id="stats-grid">
              
              <div className="bg-white rounded-2xl p-4 border border-stone-200 shadow-sm flex items-center justify-between">
                <div>
                  <span className="text-stone-400 text-[10px] font-bold uppercase tracking-wider block">Ventas de Hoy</span>
                  <span className="text-2xl font-black text-stone-900 block mt-1">{stats.dailySales} Bs</span>
                  <span className="text-emerald-600 text-[9px] font-semibold mt-1 block">✓ Hoy</span>
                </div>
                <div className={`p-2.5 rounded-xl ${adminColors.bgLight} ${adminColors.text}`}>
                  <DollarSign size={20} />
                </div>
              </div>

              <div className="bg-white rounded-2xl p-4 border border-stone-200 shadow-sm flex items-center justify-between">
                <div>
                  <span className="text-stone-400 text-[10px] font-bold uppercase tracking-wider block">Pedidos Hoy</span>
                  <span className="text-2xl font-black text-stone-900 block mt-1">{stats.dailyOrders}</span>
                  <span className="text-stone-400 text-[9px] font-medium mt-1 block">En cola</span>
                </div>
                <div className="bg-sky-50 text-sky-500 p-2.5 rounded-xl">
                  <ShoppingBag size={20} />
                </div>
              </div>

              <div className="bg-white rounded-2xl p-4 border border-stone-200 shadow-sm flex items-center justify-between">
                <div>
                  <span className="text-stone-400 text-[10px] font-bold uppercase tracking-wider block">Clientes Registrados</span>
                  <span className="text-2xl font-black text-stone-900 block mt-1">{stats.totalCustomers}</span>
                  <span className="text-amber-600 text-[9px] font-semibold mt-1 block">Miembros Club</span>
                </div>
                <div className="bg-amber-50 text-amber-500 p-2.5 rounded-xl">
                  <Users size={20} />
                </div>
              </div>

              <div className="bg-white rounded-2xl p-4 border border-stone-200 shadow-sm flex items-center justify-between">
                <div>
                  <span className="text-stone-400 text-[10px] font-bold uppercase tracking-wider block">Ventas Totales</span>
                  <span className="text-2xl font-black text-stone-900 block mt-1">{stats.totalSales || 0} Bs</span>
                  <span className="text-stone-400 text-[9px] font-medium mt-1 block">Histórico acumulado</span>
                </div>
                <div className="bg-emerald-50 text-emerald-500 p-2.5 rounded-xl">
                  <TrendingUp size={20} />
                </div>
              </div>

              <div className="bg-white rounded-2xl p-4 border border-stone-200 shadow-sm flex items-center justify-between">
                <div>
                  <span className="text-stone-400 text-[10px] font-bold uppercase tracking-wider block">Puntos Entregados</span>
                  <span className="text-2xl font-black text-stone-900 block mt-1">💎 {stats.totalPointsGiven || 0}</span>
                  <span className="text-amber-600 text-[9px] font-bold mt-1 block">Puntos acumulados</span>
                </div>
                <div className="bg-violet-50 text-violet-500 p-2.5 rounded-xl">
                  <Award size={20} />
                </div>
              </div>

            </div>

            {/* Split Row for Pending Orders & Analytics lists */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Box 1: Pending orders (takes 1/3) */}
              <div className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden flex flex-col lg:col-span-1">
                <div className="p-4 bg-stone-50 border-b border-stone-150 flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span>
                    <h3 className="font-extrabold text-stone-900 text-xs uppercase tracking-wider">Pedidos en Espera</h3>
                  </div>
                  <span className="bg-amber-100 text-amber-800 text-[10px] font-bold px-2 py-0.5 rounded-full">
                    {orders.filter(o => o.status === 'pendiente').length}
                  </span>
                </div>

                <div className="p-4 flex-1 divide-y divide-stone-100 overflow-y-auto max-h-[350px]">
                  {orders.filter(o => o.status === 'pendiente').length === 0 ? (
                    <div className="text-center py-12 text-stone-400 text-xs">
                      🎉 No hay pedidos en cola hoy.
                    </div>
                  ) : (
                    orders.filter(o => o.status === 'pendiente').map((order) => (
                      <div key={order.id} className="py-3 first:pt-0 last:pb-0 flex justify-between items-center">
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="font-black text-stone-900 text-xs">#{order.id}</span>
                            <span className="font-bold text-stone-700 text-[11px]">{order.customerName}</span>
                          </div>
                          <p className="text-stone-500 text-[10px] mt-0.5">
                            {order.total} Bs • +{order.pointsEarned} Pts {order.pointsDeducted ? `• Canjeó` : ''}
                          </p>
                        </div>

                        <div className="flex gap-1">
                          <button
                            onClick={() => setSelectedOrder(order)}
                            className="bg-stone-100 hover:bg-stone-200 text-stone-700 p-1.5 rounded-lg transition"
                          >
                            <Eye size={12} />
                          </button>
                          <button
                            onClick={() => handleUpdateOrderStatus(order.id, 'preparando')}
                            className={`font-bold text-[10px] py-1 px-2.5 rounded-lg transition ${adminColors.buttonBg}`}
                          >
                            Atender
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Box 2: Top Products (takes 1/3) */}
              <div className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden flex flex-col lg:col-span-1">
                <div className="p-4 bg-stone-50 border-b border-stone-150">
                  <h3 className="font-extrabold text-stone-900 text-xs uppercase tracking-wider flex items-center gap-1">
                    <Flame size={13} className="text-orange-500" /> Productos más vendidos
                  </h3>
                </div>

                <div className="p-4 flex-1 divide-y divide-stone-100">
                  {!stats.topProducts || stats.topProducts.length === 0 ? (
                    <div className="text-center py-12 text-stone-400 text-xs">
                      Sin datos de ventas disponibles.
                    </div>
                  ) : (
                    stats.topProducts.map((p, idx) => (
                      <div key={idx} className="py-3 first:pt-0 last:pb-0 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <span className="font-black text-stone-400 text-xs">#{idx + 1}</span>
                          <span className="font-bold text-stone-800 text-xs">{p.name}</span>
                        </div>
                        <span className="bg-stone-100 text-stone-700 font-extrabold text-[11px] px-2.5 py-1 rounded-full">
                          {p.quantity} uds sold
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Box 3: VIP Customers (takes 1/3) */}
              <div className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden flex flex-col lg:col-span-1">
                <div className="p-4 bg-stone-50 border-b border-stone-150">
                  <h3 className="font-extrabold text-stone-900 text-xs uppercase tracking-wider flex items-center gap-1">
                    <Award size={13} className="text-amber-500" /> Clientes más frecuentes
                  </h3>
                </div>

                <div className="p-4 flex-1 space-y-3.5">
                  {!stats.topCustomers || stats.topCustomers.length === 0 ? (
                    <div className="text-center py-12 text-stone-400 text-xs">
                      No hay clientes registrados en el Club.
                    </div>
                  ) : (
                    stats.topCustomers.map((c, idx) => (
                      <div key={idx} className="flex justify-between items-center">
                        <div>
                          <p className="font-bold text-stone-900 text-xs">{c.name}</p>
                          <p className="text-stone-400 text-[10px] mt-0.5">WhatsApp: {c.phone}</p>
                        </div>
                        <div className="text-right">
                          <span className="text-amber-600 font-extrabold text-xs block">💎 {c.points} Pts</span>
                          <span className="text-stone-400 text-[9px] block mt-0.5">{c.totalSpent} Bs total</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

            </div>

          </div>
        )}

        {/* TAB: ORDERS */}
        {!loading && activeTab === 'pedidos' && (
          <div className="space-y-4" id="admin-tab-orders">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h2 className="text-lg font-black text-stone-900">Listado de Pedidos</h2>
                <p className="text-xs text-stone-500">Administra, prepara y entrega pedidos de tus clientes en tiempo real.</p>
              </div>

              {/* Search Bar */}
              <div className="relative w-full sm:w-64">
                <input
                  type="text"
                  placeholder="Buscar por cliente, id, cel..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-white border border-stone-200 rounded-xl py-2 pl-3 pr-10 text-xs focus:outline-none focus:border-stone-900"
                />
                <Search size={14} className="absolute right-3 top-3 text-stone-400" />
              </div>
            </div>

            {/* Orders Table/List */}
            {filteredOrders.length === 0 ? (
              <div className="text-center py-12 bg-white rounded-2xl border border-stone-200">
                <p className="text-stone-500 text-sm">No se encontraron pedidos.</p>
              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-stone-50 border-b border-stone-200 text-stone-500 font-bold uppercase tracking-wider">
                        <th className="p-4">Pedido ID</th>
                        <th className="p-4">Cliente / WhatsApp</th>
                        <th className="p-4">Fecha</th>
                        <th className="p-4">Total</th>
                        <th className="p-4">Puntos</th>
                        <th className="p-4">Estado</th>
                        <th className="p-4 text-right">Acciones</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-100">
                      {filteredOrders.map((order) => (
                        <tr key={order.id} className="hover:bg-stone-50">
                          <td className="p-4 font-black text-stone-900">#{order.id}</td>
                          <td className="p-4">
                            <span className="font-bold text-stone-800 block">{order.customerName}</span>
                            <span className="text-stone-400 text-[10px] block">{order.customerPhone}</span>
                          </td>
                          <td className="p-4 text-stone-500">
                            {new Date(order.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                            <span className="block text-[10px] text-stone-400">
                              {new Date(order.createdAt).toLocaleDateString()}
                            </span>
                          </td>
                          <td className="p-4 font-bold text-stone-900">{order.total} Bs</td>
                          <td className="p-4 text-amber-600 font-bold">
                            +{order.pointsEarned} pts {order.pointsDeducted ? <span className="text-red-500 block text-[9px]">Canje: -{order.pointsDeducted} pts</span> : ''}
                          </td>
                          <td className="p-4">
                            <span className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-bold ${
                              order.status === 'pendiente' ? 'bg-amber-100 text-amber-800' :
                              order.status === 'preparando' ? 'bg-sky-100 text-sky-800' : 'bg-emerald-100 text-emerald-800'
                            }`}>
                              {order.status.toUpperCase()}
                            </span>
                          </td>
                          <td className="p-4 text-right">
                            <div className="flex justify-end gap-1.5">
                              <button
                                onClick={() => setSelectedOrder(order)}
                                className="bg-stone-100 hover:bg-stone-200 text-stone-700 py-1.5 px-2.5 rounded-lg font-semibold text-[11px] transition flex items-center gap-1"
                              >
                                Ver Detalle
                              </button>
                              
                              {order.status === 'pendiente' && (
                                <button
                                  onClick={() => handleUpdateOrderStatus(order.id, 'preparando')}
                                  className={`font-bold py-1.5 px-2.5 rounded-lg text-[11px] transition ${adminColors.buttonBg}`}
                                >
                                  Preparar
                                </button>
                              )}

                              {order.status === 'preparando' && (
                                <button
                                  onClick={() => handleUpdateOrderStatus(order.id, 'entregado')}
                                  className="bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-1.5 px-2.5 rounded-lg text-[11px] transition"
                                >
                                  Entregar ✓
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB: CUSTOMERS */}
        {!loading && activeTab === 'clientes' && (
          <div className="space-y-4" id="admin-tab-customers">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h2 className="text-lg font-black text-stone-900">Base de Clientes / Fidelidad</h2>
                <p className="text-xs text-stone-500">Monitorea los puntos, total consumido y última visita de tus clientes registrados.</p>
              </div>

              {/* Search Bar */}
              <div className="relative w-full sm:w-64">
                <input
                  type="text"
                  placeholder="Buscar por nombre o celular..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-white border border-stone-200 rounded-xl py-2 pl-3 pr-10 text-xs focus:outline-none focus:border-stone-900"
                />
                <Search size={14} className="absolute right-3 top-3 text-stone-400" />
              </div>
            </div>

            {/* Customers Table/List */}
            {filteredCustomers.length === 0 ? (
              <div className="text-center py-12 bg-white rounded-2xl border border-stone-200">
                <p className="text-stone-500 text-sm">No se encontraron clientes registrados en el sistema de puntos.</p>
              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-stone-50 border-b border-stone-200 text-stone-500 font-bold uppercase tracking-wider">
                        <th className="p-4">Cliente</th>
                        <th className="p-4">WhatsApp / Celular</th>
                        <th className="p-4">Puntos Acumulados</th>
                        <th className="p-4">Total Gastado</th>
                        <th className="p-4">Última Visita</th>
                        <th className="p-4 text-right">Marketing</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-100">
                      {filteredCustomers.map((cust) => (
                        <tr key={cust.phone} className="hover:bg-stone-50">
                          <td className="p-4 font-bold text-stone-900">{cust.name}</td>
                          <td className="p-4 text-stone-600 font-medium">{cust.phone}</td>
                          <td className="p-4">
                            <span className="bg-amber-100 text-amber-800 font-black text-xs px-2.5 py-1 rounded-full border border-amber-200">
                              💎 {cust.points} pts
                            </span>
                          </td>
                          <td className="p-4 font-bold text-stone-900">{cust.totalSpent} Bs</td>
                          <td className="p-4 text-stone-500">
                            {new Date(cust.lastPurchaseAt).toLocaleDateString()}
                            <span className="block text-[10px] text-stone-400">
                              {new Date(cust.lastPurchaseAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                            </span>
                          </td>
                          <td className="p-4 text-right">
                            {/* WhatsApp Marketing Promotion action */}
                            <a
                              href={`https://wa.me/${cust.phone.trim().replace(/\D/g, '')}?text=${encodeURIComponent(`¡Hola ${cust.name}! Te saludamos de ${config.name} 🍔. Actualmente tienes *${cust.points} puntos* acumulados para canjear por delicias. ¡Te esperamos hoy!`)}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-1.5 px-3 rounded-lg text-[10px] transition shadow-sm"
                            >
                              Enviar Promoción 📢
                            </a>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB: PRODUCTS */}
        {!loading && activeTab === 'productos' && (
          <div className="space-y-4" id="admin-tab-products">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h2 className="text-lg font-black text-stone-900">Gestión de Productos</h2>
                <p className="text-xs text-stone-500">Configura, crea, edita o deshabilita platos y de tu carta.</p>
              </div>

              <div className="flex gap-2 w-full sm:w-auto">
                <div className="relative flex-1 sm:w-48">
                  <input
                    type="text"
                    placeholder="Buscar producto..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-white border border-stone-200 rounded-xl py-2 pl-3 pr-10 text-xs focus:outline-none"
                  />
                  <Search size={14} className="absolute right-3 top-3 text-stone-400" />
                </div>

                <button
                  onClick={handleOpenProductCreate}
                  className={`font-extrabold text-xs py-2 px-4 rounded-xl transition flex items-center gap-1.5 shrink-0 ${adminColors.buttonBg}`}
                >
                  <Plus size={14} strokeWidth={2.5} /> Nuevo Producto
                </button>
              </div>
            </div>

            {/* Products grid */}
            {filteredProductsList.length === 0 ? (
              <div className="text-center py-12 bg-white rounded-2xl border border-stone-200">
                <p className="text-stone-500 text-sm">No se encontraron productos.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {filteredProductsList.map((prod) => {
                  const cat = categories.find(c => c.id === prod.categoryId);
                  return (
                    <div key={prod.id} className="bg-white border border-stone-200 rounded-2xl overflow-hidden flex flex-col shadow-sm">
                      <div className="h-40 bg-stone-100 relative">
                        <img 
                          src={prod.image} 
                          alt={prod.name} 
                          className="w-full h-full object-cover"
                        />
                        <span className="absolute top-2 left-2 bg-stone-900/80 text-white font-black text-xs px-2.5 py-1 rounded-lg">
                          {prod.price} Bs
                        </span>
                        
                        <span className={`absolute top-2 right-2 text-[10px] font-bold px-2 py-0.5 rounded ${
                          prod.available ? 'bg-emerald-500 text-white' : 'bg-red-500 text-white'
                        }`}>
                          {prod.available ? 'Disponible' : 'Agotado'}
                        </span>
                      </div>

                      <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                        <div>
                          <span className="text-[10px] font-bold text-stone-400 bg-stone-100 px-2 py-0.5 rounded uppercase">
                            📂 {cat ? cat.name : "Sin categoría"}
                          </span>
                          <h3 className="font-extrabold text-stone-900 text-sm mt-1.5">{prod.name}</h3>
                          <p className="text-stone-500 text-xs mt-1 line-clamp-2 leading-relaxed">
                            {prod.description}
                          </p>
                        </div>

                        <div className="flex gap-2 pt-2 border-t border-stone-100">
                          <button
                            onClick={() => handleOpenProductEdit(prod)}
                            className="flex-1 bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold text-[11px] py-2 px-3 rounded-lg transition flex items-center justify-center gap-1"
                          >
                            <Edit size={12} /> Editar
                          </button>
                          <button
                            onClick={() => handleDeleteProduct(prod.id)}
                            className="bg-red-50 hover:bg-red-100 text-red-600 p-2 rounded-lg transition"
                            title="Eliminar"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB: CATEGORIES */}
        {!loading && activeTab === 'categorias' && (
          <div className="space-y-4" id="admin-tab-categories">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-lg font-black text-stone-900">Gestión de Categorías</h2>
                <p className="text-xs text-stone-500">Define las agrupaciones que verán tus clientes en el menú digital.</p>
              </div>

              <button
                onClick={handleOpenCategoryCreate}
                className={`font-extrabold text-xs py-2 px-4 rounded-xl transition flex items-center gap-1.5 ${adminColors.buttonBg}`}
              >
                <Plus size={14} strokeWidth={2.5} /> Nueva Categoría
              </button>
            </div>

            {/* Categories Table */}
            <div className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-stone-50 border-b border-stone-200 text-stone-500 font-bold uppercase tracking-wider">
                    <th className="p-4">Icono</th>
                    <th className="p-4">Nombre de Categoría</th>
                    <th className="p-4">Productos Asociados</th>
                    <th className="p-4 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {categories.map((cat) => {
                    const prodCount = products.filter(p => p.categoryId === cat.id).length;
                    return (
                      <tr key={cat.id} className="hover:bg-stone-50">
                        <td className="p-4">
                          <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${adminColors.bgLight} ${adminColors.text}`}>
                            <DynamicIcon name={cat.icon} size={18} />
                          </div>
                        </td>
                        <td className="p-4 font-bold text-stone-900 text-sm">{cat.name}</td>
                        <td className="p-4 text-stone-500 font-medium">{prodCount} productos</td>
                        <td className="p-4 text-right">
                          <div className="flex justify-end gap-1.5">
                            <button
                              onClick={() => handleOpenCategoryEdit(cat)}
                              className="bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold text-[11px] py-1.5 px-3 rounded-lg transition flex items-center gap-1"
                            >
                              <Edit size={11} /> Editar
                            </button>
                            <button
                              onClick={() => handleDeleteCategory(cat.id)}
                              className="bg-red-50 hover:bg-red-100 text-red-600 p-1.5 rounded-lg transition"
                              title="Eliminar"
                            >
                              <Trash2 size={13} />
                            </button>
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

        {/* TAB: REWARDS / PREMIOS */}
        {!loading && activeTab === 'recompensas' && (
          <div className="space-y-4" id="admin-tab-rewards">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-lg font-black text-stone-900">Catálogo de Premios Club</h2>
                <p className="text-xs text-stone-500">Configura los premios y cuántos puntos requiere un cliente para canjearlos.</p>
              </div>

              <button
                onClick={handleOpenRewardCreate}
                className={`font-extrabold text-xs py-2 px-4 rounded-xl transition flex items-center gap-1.5 ${adminColors.buttonBg}`}
              >
                <Plus size={14} strokeWidth={2.5} /> Nueva Recompensa
              </button>
            </div>

            {/* Rewards Table */}
            <div className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-stone-50 border-b border-stone-200 text-stone-500 font-bold uppercase tracking-wider">
                    <th className="p-4">Recompensa / Premio</th>
                    <th className="p-4">Puntos Requeridos</th>
                    <th className="p-4 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {rewards.length === 0 ? (
                    <tr>
                      <td colSpan={3} className="p-8 text-center text-stone-400">
                        No hay recompensas configuradas por el momento. ¡Crea una nueva!
                      </td>
                    </tr>
                  ) : (
                    rewards.map((reward) => (
                      <tr key={reward.id} className="hover:bg-stone-50">
                        <td className="p-4 font-bold text-stone-900 text-sm flex items-center gap-2">
                          <Gift size={16} className="text-amber-500" /> {reward.name}
                        </td>
                        <td className="p-4">
                          <span className={`font-black text-xs px-2.5 py-1 rounded-full ${adminColors.bgLight} ${adminColors.text} border`}>
                            ⭐ {reward.pointsRequired} Pts
                          </span>
                        </td>
                        <td className="p-4 text-right">
                          <div className="flex justify-end gap-1.5">
                            <button
                              onClick={() => handleOpenRewardEdit(reward)}
                              className="bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold text-[11px] py-1.5 px-3 rounded-lg transition flex items-center gap-1"
                            >
                              <Edit size={11} /> Editar
                            </button>
                            <button
                              onClick={() => handleDeleteReward(reward.id)}
                              className="bg-red-50 hover:bg-red-100 text-red-600 p-1.5 rounded-lg transition"
                              title="Eliminar"
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB: MARKETING & FIDELIDAD */}
        {!loading && activeTab === 'marketing' && (
          <MarketingView
            customers={customers}
            orders={orders}
            products={products}
            config={config}
            onRefresh={fetchAllData}
            adminColors={adminColors}
          />
        )}

        {/* TAB: CONFIGURACION / AJUSTES */}
        {!loading && activeTab === 'configuracion' && (
          <div className="max-w-xl mx-auto space-y-6" id="admin-tab-config">
            <div>
              <h2 className="text-lg font-black text-stone-900">Ajustes del Local / Plataforma</h2>
              <p className="text-xs text-stone-500">Configura la identidad, colores y tasa de fidelidad para este restaurante.</p>
            </div>

            <form onSubmit={handleSaveConfig} className="bg-white border border-stone-200 rounded-3xl p-6 shadow-sm space-y-4">
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1 text-xs">
                  <label className="text-stone-500 font-bold">Nombre del Restaurante *</label>
                  <input
                    type="text"
                    required
                    value={configForm.name}
                    onChange={(e) => setConfigForm({ ...configForm, name: e.target.value })}
                    className="w-full bg-stone-50 border border-stone-200 rounded-lg p-2.5 focus:outline-none"
                  />
                </div>

                <div className="space-y-1 text-xs">
                  <label className="text-stone-500 font-bold">WhatsApp de Recepción *</label>
                  <input
                    type="text"
                    required
                    placeholder="Ej. 76543210"
                    value={configForm.phone}
                    onChange={(e) => setConfigForm({ ...configForm, phone: e.target.value })}
                    className="w-full bg-stone-50 border border-stone-200 rounded-lg p-2.5 focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1 text-xs">
                <label className="text-stone-500 font-bold">Dirección Física del Local *</label>
                <input
                  type="text"
                  required
                  value={configForm.address}
                  onChange={(e) => setConfigForm({ ...configForm, address: e.target.value })}
                  className="w-full bg-stone-50 border border-stone-200 rounded-lg p-2.5 focus:outline-none"
                />
              </div>

              <div className="space-y-1 text-xs">
                <label className="text-stone-500 font-bold">URL Logo del Restaurante *</label>
                <input
                  type="url"
                  required
                  value={configForm.logo}
                  onChange={(e) => setConfigForm({ ...configForm, logo: e.target.value })}
                  className="w-full bg-stone-50 border border-stone-200 rounded-lg p-2.5 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                
                {/* Brand Colors picker */}
                <div className="space-y-1 text-xs">
                  <label className="text-stone-500 font-bold flex items-center gap-1">
                    <Palette size={13} /> Color Primario (Branding)
                  </label>
                  <select
                    value={configForm.primaryColor}
                    onChange={(e) => setConfigForm({ ...configForm, primaryColor: e.target.value })}
                    className="w-full bg-stone-50 border border-stone-200 rounded-lg p-2.5 focus:outline-none"
                  >
                    <option value="amber">Ambar Intenso (Cálido)</option>
                    <option value="emerald">Esmeralda (Fresco)</option>
                    <option value="rose">Rosado / Fresa (Juvenil)</option>
                    <option value="indigo">Indigo / Azul (Moderno)</option>
                    <option value="orange">Naranja (Comida Rápida)</option>
                  </select>
                </div>

                {/* Conversion Factor ratio */}
                <div className="space-y-1 text-xs">
                  <label className="text-stone-500 font-bold flex items-center gap-1">
                    <Award size={13} /> Conversión: Puntos por 1 Bs. *
                  </label>
                  <input
                    type="number"
                    required
                    min="0.1"
                    step="0.1"
                    value={configForm.pointsRatio}
                    onChange={(e) => setConfigForm({ ...configForm, pointsRatio: parseFloat(e.target.value) })}
                    className="w-full bg-stone-50 border border-stone-200 rounded-lg p-2.5 focus:outline-none"
                  />
                </div>

              </div>

              <div className="border-t border-stone-100 pt-4 flex justify-end">
                <button
                  type="submit"
                  className={`font-extrabold text-xs py-3 px-6 rounded-xl transition shadow-md ${adminColors.buttonBg}`}
                >
                  Guardar Configuración de Marca ✓
                </button>
              </div>

            </form>
          </div>
        )}

      </main>

      {/* --- MODAL: ORDER DETAILS --- */}
      {selectedOrder && (
        <div className="fixed inset-0 bg-stone-950/70 z-50 flex items-center justify-center p-4 backdrop-blur-sm" id="order-details-modal">
          <div className="bg-white rounded-3xl w-full max-w-md overflow-hidden shadow-2xl">
            
            <div className="p-4 bg-stone-900 text-white flex justify-between items-center">
              <div>
                <span className="text-[10px] font-bold text-amber-400 tracking-wider block">ID PEDIDO: #{selectedOrder.id}</span>
                <h3 className="font-extrabold text-sm">{selectedOrder.customerName}</h3>
              </div>
              <button 
                onClick={() => setSelectedOrder(null)}
                className="p-1 hover:bg-white/10 rounded-full text-white/80 transition"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-5 space-y-4 max-h-[70vh] overflow-y-auto text-xs">
              
              <div className="space-y-1">
                <span className="text-stone-400 font-bold text-[10px] uppercase block">Datos de Contacto</span>
                <p className="font-semibold text-stone-800">WhatsApp: <strong className="text-stone-950 text-sm">{selectedOrder.customerPhone}</strong></p>
                <p className="text-stone-500">Fecha: {new Date(selectedOrder.createdAt).toLocaleString()}</p>
              </div>

              <div className="border-t border-stone-100 pt-3 space-y-2">
                <span className="text-stone-400 font-bold text-[10px] uppercase block">Modificar Estado del Pedido</span>
                <div className="grid grid-cols-3 gap-1">
                  <button
                    onClick={() => handleUpdateOrderStatus(selectedOrder.id, 'pendiente')}
                    className={`py-2 rounded-lg font-bold text-[10px] text-center transition ${
                      selectedOrder.status === 'pendiente' 
                        ? 'bg-amber-500 text-stone-950' 
                        : 'bg-stone-100 hover:bg-stone-200 text-stone-600'
                    }`}
                  >
                    Pendiente
                  </button>
                  <button
                    onClick={() => handleUpdateOrderStatus(selectedOrder.id, 'preparando')}
                    className={`py-2 rounded-lg font-bold text-[10px] text-center transition ${
                      selectedOrder.status === 'preparando' 
                        ? 'bg-sky-500 text-white' 
                        : 'bg-stone-100 hover:bg-stone-200 text-stone-600'
                    }`}
                  >
                    Preparando
                  </button>
                  <button
                    onClick={() => handleUpdateOrderStatus(selectedOrder.id, 'entregado')}
                    className={`py-2 rounded-lg font-bold text-[10px] text-center transition ${
                      selectedOrder.status === 'entregado' 
                        ? 'bg-emerald-500 text-white' 
                        : 'bg-stone-100 hover:bg-stone-200 text-stone-600'
                    }`}
                  >
                    Entregado ✓
                  </button>
                </div>
              </div>

              {/* Items Table */}
              <div className="border-t border-stone-100 pt-3 space-y-2">
                <span className="text-stone-400 font-bold text-[10px] uppercase block">Lista de Productos</span>
                <div className="space-y-2">
                  {selectedOrder.items.map((item, idx) => (
                    <div key={idx} className="flex justify-between items-center py-1">
                      <div>
                        <span className="font-bold text-stone-900">{item.quantity}x</span> {item.name}
                        <span className="block text-[10px] text-stone-400">{item.price === 0 ? "Premio Recompensa" : `${item.price} Bs c/u`}</span>
                      </div>
                      <span className="font-extrabold text-stone-900">{item.price * item.quantity} Bs</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Points summary */}
              <div className="border-t border-stone-150 pt-3 flex justify-between items-baseline font-bold text-sm">
                <span className="text-stone-500">Puntos Acumulados hoy:</span>
                <span className="text-emerald-600">💎 +{selectedOrder.pointsEarned} pts</span>
              </div>

              {selectedOrder.pointsDeducted && (
                <div className="flex justify-between items-baseline font-bold text-sm text-red-600">
                  <span>Puntos Canjeados:</span>
                  <span>-{selectedOrder.pointsDeducted} pts</span>
                </div>
              )}

              <div className="flex justify-between items-baseline font-black text-base border-t border-stone-200 pt-3">
                <span className="text-stone-900">Total del Pedido</span>
                <span className="text-stone-900 text-lg">{selectedOrder.total} Bs</span>
              </div>

            </div>

            <div className="p-4 bg-stone-50 border-t border-stone-100 flex gap-2">
              <a
                href={`https://wa.me/${selectedOrder.customerPhone.trim().replace(/\D/g, '')}?text=${encodeURIComponent(
                  `¡Hola ${selectedOrder.customerName}! Tu pedido #${selectedOrder.id} ha cambiado de estado a: *${selectedOrder.status.toUpperCase()}*. ¡Gracias por preferir ${config.name}!`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-2.5 rounded-xl text-center transition flex justify-center items-center gap-1"
              >
                Notificar por WhatsApp 💬
              </a>
              <button
                onClick={() => setSelectedOrder(null)}
                className="bg-stone-200 hover:bg-stone-300 text-stone-700 font-bold py-2.5 px-4 rounded-xl transition"
              >
                Cerrar
              </button>
            </div>

          </div>
        </div>
      )}

      {/* --- MODAL: REWARD CREATE / EDIT --- */}
      {showRewardModal && (
        <div className="fixed inset-0 bg-stone-950/70 z-50 flex items-center justify-center p-4 backdrop-blur-sm" id="reward-modal">
          <form onSubmit={handleSaveReward} className="bg-white rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl animate-scale-up">
            
            <div className="p-4 bg-stone-900 text-white flex justify-between items-center">
              <h3 className="font-extrabold text-sm">{editingReward ? 'Editar Premio' : 'Nuevo Premio'}</h3>
              <button 
                type="button"
                onClick={() => setShowRewardModal(false)}
                className="p-1 hover:bg-white/10 rounded-full text-white/80 transition"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-5 space-y-3 text-xs">
              
              <div className="space-y-1">
                <label className="text-stone-500 font-bold block">Nombre del Premio *</label>
                <input
                  type="text"
                  required
                  placeholder="Ej. Bebida gratis o Porción de papas"
                  value={rewardForm.name}
                  onChange={(e) => setRewardForm({ ...rewardForm, name: e.target.value })}
                  className="w-full bg-stone-50 border border-stone-200 rounded-lg p-2.5 text-xs focus:outline-none focus:border-stone-900"
                />
              </div>

              <div className="space-y-1">
                <label className="text-stone-500 font-bold block">Puntos Requeridos *</label>
                <input
                  type="number"
                  required
                  min="5"
                  placeholder="100"
                  value={rewardForm.pointsRequired}
                  onChange={(e) => setRewardForm({ ...rewardForm, pointsRequired: e.target.value })}
                  className="w-full bg-stone-50 border border-stone-200 rounded-lg p-2.5 text-xs focus:outline-none focus:border-stone-900"
                />
              </div>

            </div>

            <div className="p-4 bg-stone-50 border-t border-stone-100 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowRewardModal(false)}
                className="bg-stone-200 hover:bg-stone-300 text-stone-700 font-bold py-2 px-4 rounded-xl transition"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className={`font-extrabold py-2 px-5 rounded-xl transition ${adminColors.buttonBg}`}
              >
                Guardar Premio
              </button>
            </div>

          </form>
        </div>
      )}

      {/* --- MODAL: PRODUCT CREATE / EDIT --- */}
      {showProductModal && (
        <div className="fixed inset-0 bg-stone-950/70 z-50 flex items-center justify-center p-4 backdrop-blur-sm" id="product-modal">
          <form onSubmit={handleSaveProduct} className="bg-white rounded-3xl w-full max-w-md overflow-hidden shadow-2xl animate-scale-up">
            
            <div className="p-4 bg-stone-900 text-white flex justify-between items-center">
              <h3 className="font-extrabold text-sm">{editingProduct ? 'Editar Producto' : 'Nuevo Producto'}</h3>
              <button 
                type="button"
                onClick={() => setShowProductModal(false)}
                className="p-1 hover:bg-white/10 rounded-full text-white/80 transition"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-5 space-y-3 max-h-[75vh] overflow-y-auto text-xs">
              
              <div className="space-y-1">
                <label className="text-stone-500 font-bold block">Nombre del Producto *</label>
                <input
                  type="text"
                  required
                  placeholder="Ej. Hamburguesa Doble"
                  value={prodForm.name}
                  onChange={(e) => setProdForm({ ...prodForm, name: e.target.value })}
                  className="w-full bg-stone-50 border border-stone-200 rounded-lg p-2.5 text-xs focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-stone-500 font-bold block">Descripción</label>
                <textarea
                  rows={2}
                  placeholder="Describe los ingredientes, tamaño, etc..."
                  value={prodForm.description}
                  onChange={(e) => setProdForm({ ...prodForm, description: e.target.value })}
                  className="w-full bg-stone-50 border border-stone-200 rounded-lg p-2.5 text-xs focus:outline-none resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-stone-500 font-bold block">Precio (Bs) *</label>
                  <input
                    type="number"
                    required
                    min="0"
                    step="0.5"
                    placeholder="35"
                    value={prodForm.price}
                    onChange={(e) => setProdForm({ ...prodForm, price: e.target.value })}
                    className="w-full bg-stone-50 border border-stone-200 rounded-lg p-2.5 text-xs focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-stone-500 font-bold block">Categoría *</label>
                  <select
                    value={prodForm.categoryId}
                    onChange={(e) => setProdForm({ ...prodForm, categoryId: e.target.value })}
                    className="w-full bg-stone-50 border border-stone-200 rounded-lg p-2.5 text-xs focus:outline-none"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-stone-500 font-bold block">URL Imagen del Producto</label>
                <input
                  type="url"
                  placeholder="https://images.unsplash.com/..."
                  value={prodForm.image}
                  onChange={(e) => setProdForm({ ...prodForm, image: e.target.value })}
                  className="w-full bg-stone-50 border border-stone-200 rounded-lg p-2.5 text-xs focus:outline-none"
                />
                <p className="text-[10px] text-stone-400">Deja vacío para usar una imagen genérica premium.</p>
              </div>

              <label className="flex items-center gap-2 pt-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={prodForm.available}
                  onChange={(e) => setProdForm({ ...prodForm, available: e.target.checked })}
                  className="accent-stone-900"
                />
                <span className="text-stone-700 font-semibold text-xs">Producto disponible para la venta</span>
              </label>

            </div>

            <div className="p-4 bg-stone-50 border-t border-stone-100 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowProductModal(false)}
                className="bg-stone-200 hover:bg-stone-300 text-stone-700 font-bold py-2 px-4 rounded-xl transition"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className={`font-extrabold py-2 px-5 rounded-xl transition ${adminColors.buttonBg}`}
              >
                Guardar Producto
              </button>
            </div>

          </form>
        </div>
      )}

      {/* --- MODAL: CATEGORY CREATE / EDIT --- */}
      {showCategoryModal && (
        <div className="fixed inset-0 bg-stone-950/70 z-50 flex items-center justify-center p-4 backdrop-blur-sm" id="category-modal">
          <form onSubmit={handleSaveCategory} className="bg-white rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl animate-scale-up">
            
            <div className="p-4 bg-stone-900 text-white flex justify-between items-center">
              <h3 className="font-extrabold text-sm">{editingCategory ? 'Editar Categoría' : 'Nueva Categoría'}</h3>
              <button 
                type="button"
                onClick={() => setShowCategoryModal(false)}
                className="p-1 hover:bg-white/10 rounded-full text-white/80 transition"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-5 space-y-3 text-xs">
              
              <div className="space-y-1">
                <label className="text-stone-500 font-bold block">Nombre de Categoría *</label>
                <input
                  type="text"
                  required
                  placeholder="Ej. Pizzas, Refrescos"
                  value={catForm.name}
                  onChange={(e) => setCatForm({ ...catForm, name: e.target.value })}
                  className="w-full bg-stone-50 border border-stone-200 rounded-lg p-2.5 text-xs focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-stone-500 font-bold block">Icono de la Categoría</label>
                <div className="grid grid-cols-5 gap-2 border border-stone-200 p-2 rounded-xl bg-stone-50 max-h-32 overflow-y-auto">
                  {availableIcons.map((ic) => (
                    <button
                      key={ic}
                      type="button"
                      onClick={() => setCatForm({ ...catForm, icon: ic })}
                      className={`p-2 rounded-lg flex items-center justify-center transition border ${
                        catForm.icon === ic ? 'bg-amber-500 border-amber-600 text-stone-950' : 'bg-white hover:bg-stone-100 text-stone-600'
                      }`}
                    >
                      <DynamicIcon name={ic} size={16} />
                    </button>
                  ))}
                </div>
              </div>

            </div>

            <div className="p-4 bg-stone-50 border-t border-stone-100 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowCategoryModal(false)}
                className="bg-stone-200 hover:bg-stone-300 text-stone-700 font-bold py-2 px-4 rounded-xl transition"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className={`font-extrabold py-2 px-5 rounded-xl transition ${adminColors.buttonBg}`}
              >
                Guardar Categoría
              </button>
            </div>

          </form>
        </div>
      )}

    </div>
  );
};
export default AdminView;
