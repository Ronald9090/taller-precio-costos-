import React, { useState, useEffect } from "react";
import { 
  ShoppingCart, 
  Plus, 
  Minus, 
  Trash2, 
  User, 
  Phone, 
  ArrowRight, 
  CheckCircle, 
  Gift, 
  Clock, 
  X,
  MessageCircle,
  Search,
  MapPin,
  Utensils,
  History,
  Store,
  Compass,
  Award,
  Calendar
} from "lucide-react";
import { Category, Product, OrderItem, Order, Customer, Reward, RestaurantConfig } from "../types";
import { DynamicIcon } from "./Icons";

interface ClientViewProps {
  onNavigateToAdmin: () => void;
}

export const ClientView: React.FC<ClientViewProps> = ({ onNavigateToAdmin }) => {
  // Restaurant Customization Config
  const [config, setConfig] = useState<RestaurantConfig>({
    name: "FoodClub Premium",
    logo: "https://images.unsplash.com/photo-1552566626-52f8b828add9?w=300&auto=format&fit=crop&q=80",
    primaryColor: "amber",
    address: "Av. San Martín #456, Equipetrol, Santa Cruz de la Sierra",
    phone: "76543210",
    pointsRatio: 1
  });

  // Data state
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [rewards, setRewards] = useState<Reward[]>([]);
  
  // Navigation tabs within client view
  const [activeTab, setActiveTab] = useState<'menu' | 'rewards' | 'profile' | 'about'>('menu');

  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const [cart, setCart] = useState<OrderItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  
  // User profile lookup
  const [lookupPhone, setLookupPhone] = useState("");
  const [isSearchingProfile, setIsSearchingProfile] = useState(false);
  const [searchedCustomer, setSearchedCustomer] = useState<Customer | null>(null);
  const [searchedHistory, setSearchedHistory] = useState<Order[]>([]);
  
  // Quick active customer (last ordered or logged in)
  const [activeCustomer, setActiveCustomer] = useState<Customer | null>(null);

  // Checkout Form
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(true);

  // Placed Order Result
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null);
  const [viewState, setViewState] = useState<'browse' | 'checkout' | 'confirmed'>('browse');
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // Load configuration and core data
  useEffect(() => {
    fetchConfig();
    fetchCategories();
    fetchProducts();
    fetchRewards();
    
    // Restore customer info from local storage
    const savedName = localStorage.getItem("fc_customer_name");
    const savedPhone = localStorage.getItem("fc_customer_phone");
    if (savedName) setCustomerName(savedName);
    if (savedPhone) {
      setCustomerPhone(savedPhone);
      setLookupPhone(savedPhone);
      fetchCustomerProfile(savedPhone);
    }
  }, []);

  const fetchConfig = async () => {
    try {
      const res = await fetch("/api/config");
      if (res.ok) {
        const data = await res.json();
        setConfig(data);
      }
    } catch (err) {
      console.error("Error fetching config:", err);
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await fetch("/api/categories");
      if (res.ok) setCategories(await res.json());
    } catch (err) {
      console.error(err);
    }
  };

  const fetchProducts = async () => {
    try {
      const res = await fetch("/api/products");
      if (res.ok) setProducts(await res.json());
    } catch (err) {
      console.error(err);
    }
  };

  const fetchRewards = async () => {
    try {
      const res = await fetch("/api/rewards");
      if (res.ok) setRewards(await res.json());
    } catch (err) {
      console.error(err);
    }
  };

  const fetchCustomerProfile = async (phone: string) => {
    if (!phone) return;
    setIsSearchingProfile(true);
    try {
      const cleanPhone = phone.trim().replace(/\D/g, '');
      const res = await fetch(`/api/customers/${cleanPhone}/history`);
      if (res.ok) {
        const data = await res.json();
        setSearchedCustomer(data.customer);
        setSearchedHistory(data.history);
        if (data.customer) {
          setActiveCustomer(data.customer);
          // Auto-fill checkout form names
          if (!customerName) setCustomerName(data.customer.name);
        }
      }
    } catch (err) {
      console.error("Error loading profile:", err);
    } finally {
      setIsSearchingProfile(false);
    }
  };

  const handleLookupProfileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!lookupPhone) return;
    fetchCustomerProfile(lookupPhone);
  };

  // Color mapper helper based on multi-restaurant configuration
  const colors = (() => {
    switch (config.primaryColor) {
      case 'emerald':
        return {
          bg: 'bg-emerald-500',
          bgHover: 'hover:bg-emerald-600',
          bgLight: 'bg-emerald-50',
          text: 'text-emerald-500',
          textDark: 'text-emerald-900',
          border: 'border-emerald-200',
          borderHover: 'hover:border-emerald-500',
          ring: 'focus:ring-emerald-500',
          borderFocus: 'focus:border-emerald-500',
          badge: 'bg-emerald-500 text-white',
          gradient: 'from-emerald-500 to-emerald-600',
          gradientLight: 'from-emerald-100 to-emerald-200'
        };
      case 'rose':
        return {
          bg: 'bg-rose-500',
          bgHover: 'hover:bg-rose-600',
          bgLight: 'bg-rose-50',
          text: 'text-rose-500',
          textDark: 'text-rose-900',
          border: 'border-rose-200',
          borderHover: 'hover:border-rose-500',
          ring: 'focus:ring-rose-500',
          borderFocus: 'focus:border-rose-500',
          badge: 'bg-rose-500 text-white',
          gradient: 'from-rose-500 to-rose-600',
          gradientLight: 'from-rose-100 to-rose-200'
        };
      case 'indigo':
        return {
          bg: 'bg-indigo-500',
          bgHover: 'hover:bg-indigo-600',
          bgLight: 'bg-indigo-50',
          text: 'text-indigo-500',
          textDark: 'text-indigo-900',
          border: 'border-indigo-200',
          borderHover: 'hover:border-indigo-500',
          ring: 'focus:ring-indigo-500',
          borderFocus: 'focus:border-indigo-500',
          badge: 'bg-indigo-500 text-white',
          gradient: 'from-indigo-500 to-indigo-600',
          gradientLight: 'from-indigo-100 to-indigo-200'
        };
      case 'orange':
        return {
          bg: 'bg-orange-500',
          bgHover: 'hover:bg-orange-600',
          bgLight: 'bg-orange-50',
          text: 'text-orange-500',
          textDark: 'text-orange-900',
          border: 'border-orange-200',
          borderHover: 'hover:border-orange-500',
          ring: 'focus:ring-orange-500',
          borderFocus: 'focus:border-orange-500',
          badge: 'bg-orange-500 text-white',
          gradient: 'from-orange-500 to-orange-600',
          gradientLight: 'from-orange-100 to-orange-200'
        };
      case 'amber':
      default:
        return {
          bg: 'bg-amber-500',
          bgHover: 'hover:bg-amber-600',
          bgLight: 'bg-amber-50',
          text: 'text-amber-500',
          textDark: 'text-amber-950',
          border: 'border-amber-200',
          borderHover: 'hover:border-amber-500',
          ring: 'focus:ring-amber-500',
          borderFocus: 'focus:border-amber-500',
          badge: 'bg-amber-500 text-stone-950',
          gradient: 'from-amber-500 to-amber-600',
          gradientLight: 'from-amber-100 to-amber-200'
        };
    }
  })();

  const handleAddToCart = (product: Product) => {
    setCart((prevCart) => {
      const existing = prevCart.find((item) => item.productId === product.id && !item.isReward);
      if (existing) {
        return prevCart.map((item) =>
          item.productId === product.id && !item.isReward
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [
        ...prevCart,
        {
          id: "item-" + Date.now(),
          productId: product.id,
          name: product.name,
          price: product.price,
          quantity: 1,
        },
      ];
    });
  };

  // Reward Claims Logic - Claim prize as a free product in cart!
  const handleClaimReward = (reward: Reward) => {
    // Check if customer is registered and has enough points
    const currentPoints = activeCustomer?.points || 0;
    if (!activeCustomer) {
      alert("Por favor regístrate o inicia sesión en 'Mi Perfil' con tu número de WhatsApp para canjear recompensas.");
      setActiveTab('profile');
      return;
    }

    if (currentPoints < reward.pointsRequired) {
      alert(`Puntos insuficientes. Necesitas ${reward.pointsRequired} pts pero actualmente tienes ${currentPoints} pts.`);
      return;
    }

    // Check if they already added this reward to cart
    const rewardExists = cart.find(item => item.productId === reward.id && item.isReward);
    if (rewardExists) {
      alert("Ya tienes esta recompensa agregada en tu carrito.");
      return;
    }

    // Add free reward to cart
    setCart((prev) => [
      ...prev,
      {
        id: "rew-item-" + Date.now(),
        productId: reward.id, // reference reward id so backend can track
        name: `🎁 PREMIO: ${reward.name}`,
        price: 0,
        quantity: 1,
        isReward: true
      }
    ]);

    alert(`¡Felicidades! Recompensa "${reward.name}" agregada a tu carrito por 0 Bs. Los ${reward.pointsRequired} puntos se descontarán de tu saldo al completar el pedido.`);
    setIsCartOpen(true);
  };

  const handleUpdateQuantity = (productId: string, delta: number, isReward?: boolean) => {
    setCart((prevCart) => {
      return prevCart
        .map((item) => {
          if (item.productId === productId && item.isReward === isReward) {
            const newQty = item.quantity + delta;
            return { ...item, quantity: newQty };
          }
          return item;
        })
        .filter((item) => item.quantity > 0);
    });
  };

  const handleRemoveFromCart = (productId: string, isReward?: boolean) => {
    setCart((prevCart) => prevCart.filter((item) => !(item.productId === productId && item.isReward === isReward)));
  };

  const getProductQuantity = (productId: string) => {
    return cart.find((item) => item.productId === productId && !item.isReward)?.quantity || 0;
  };

  const cartTotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const cartItemsCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  // Calculate points to deduct from cart rewards
  const getPointsToDeduct = () => {
    let pts = 0;
    cart.forEach(item => {
      if (item.isReward) {
        // find reward points cost
        const matchedReward = rewards.find(r => r.id === item.productId);
        if (matchedReward) {
          pts += matchedReward.pointsRequired * item.quantity;
        }
      }
    });
    return pts;
  };

  const pointsDeducted = getPointsToDeduct();

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setCustomerPhone(val);
    if (val.length >= 7) {
      const cleanPhone = val.trim().replace(/\D/g, '');
      fetch(`/api/customers/${cleanPhone}/history`)
        .then(r => r.ok ? r.json() : null)
        .then(data => {
          if (data && data.customer) {
            setActiveCustomer(data.customer);
            if (!customerName) setCustomerName(data.customer.name);
          } else {
            setActiveCustomer(null);
          }
        });
    } else {
      setActiveCustomer(null);
    }
  };

  // Submit Order to backend
  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !customerPhone.trim()) {
      alert("Por favor ingresa tu nombre y celular para continuar.");
      return;
    }
    if (cart.length === 0) {
      alert("Tu carrito está vacío.");
      return;
    }

    if (activeCustomer && activeCustomer.points < pointsDeducted) {
      alert(`No tienes suficientes puntos para reclamar los premios. Tienes ${activeCustomer.points} pts y requieres ${pointsDeducted} pts.`);
      return;
    }

    setLoading(true);
    try {
      const orderPayload = {
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        items: cart,
        total: cartTotal,
        pointsDeducted: pointsDeducted
      };

      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(orderPayload),
      });

      if (res.ok) {
        const orderData: Order = await res.json();
        setPlacedOrder(orderData);
        
        // Save locally for persistence
        localStorage.setItem("fc_customer_name", customerName.trim());
        localStorage.setItem("fc_customer_phone", customerPhone.trim());

        // Refresh dynamic user status
        fetchCustomerProfile(customerPhone);
        
        setCart([]);
        setViewState('confirmed');
        setIsCartOpen(false);
      } else {
        const errData = await res.json();
        alert(`Error al procesar el pedido: ${errData.error || 'Intenta de nuevo'}`);
      }
    } catch (err) {
      console.error(err);
      alert("Ocurrió un error al registrar el pedido.");
    } finally {
      setLoading(false);
    }
  };

  const handleSendWhatsApp = () => {
    if (!placedOrder) return;
    
    let message = `*🍔 ¡NUEVO PEDIDO - ${config.name.toUpperCase()}!* \n\n`;
    message += `*Pedido:* #${placedOrder.id}\n`;
    message += `*Cliente:* ${placedOrder.customerName}\n`;
    message += `*WhatsApp:* ${placedOrder.customerPhone}\n`;
    message += `*Fecha:* ${new Date(placedOrder.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}\n\n`;
    
    message += `*Detalle de la Orden:*\n`;
    placedOrder.items.forEach((item) => {
      if (item.isReward) {
        message += `• ${item.quantity}x ${item.name} = *PREMIO (0 Bs.)*\n`;
      } else {
        message += `• ${item.quantity}x ${item.name} (${item.price} Bs.) = *${item.quantity * item.price} Bs.*\n`;
      }
    });
    
    message += `\n*TOTAL:* *${placedOrder.total} Bs.*\n`;
    message += `*Puntos ganados hoy:* *+${placedOrder.pointsEarned} Pts.*\n`;
    if (placedOrder.pointsDeducted) {
      message += `*Puntos canjeados:* *-${placedOrder.pointsDeducted} Pts.*\n`;
    }
    
    message += `\n📍 *Dirección de Entrega / Retiro:* Favor acordar con el restaurante.\n`;
    message += `_¡Enviado desde FoodClub App!_`;

    const encodedMessage = encodeURIComponent(message);
    window.open(`https://wa.me/${config.phone.trim().replace(/\D/g, '')}?text=${encodedMessage}`, "_blank");
  };

  const filteredProducts = products.filter((prod) => {
    if (!prod.available) return false;
    const matchesCategory = selectedCategoryId === null || prod.categoryId === selectedCategoryId;
    const matchesSearch = prod.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          prod.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-stone-50 pb-28 text-stone-800 font-sans relative">
      
      {/* Dynamic Cover & Cover branding colors */}
      {viewState === 'browse' && (
        <div className="relative h-56 bg-stone-950 overflow-hidden" id="dynamic-restaurant-banner">
          <img 
            src="https://images.unsplash.com/photo-1498654896293-37aacf113fd9?w=1600&auto=format&fit=crop&q=80" 
            alt="Fondo Restaurante" 
            className="w-full h-full object-cover opacity-50 pointer-events-none"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-stone-900 via-stone-950/40 to-transparent" />
          
          <div className="absolute top-4 left-4 right-4 flex justify-between items-center z-10">
            <div className="flex items-center gap-2 bg-white/10 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/20">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
              <span className="text-[11px] text-white font-bold tracking-wider">MÓDULO AUTOSERVICIO</span>
            </div>
            
            <button 
              onClick={onNavigateToAdmin} 
              className="bg-white text-stone-950 hover:bg-stone-100 font-extrabold px-3 py-1.5 rounded-xl text-xs shadow-md transition"
              id="admin-button-link"
            >
              ⚙️ Administrar
            </button>
          </div>

          <div className="absolute bottom-4 left-4 right-4 text-white flex gap-4 items-center">
            {/* Logo */}
            <div className="w-16 h-16 rounded-2xl bg-white border-2 border-white overflow-hidden shadow-lg shrink-0">
              <img 
                src={config.logo || "https://images.unsplash.com/photo-1552566626-52f8b828add9?w=120&auto=format&fit=crop&q=80"} 
                alt="Logo Restaurante" 
                className="w-full h-full object-cover"
              />
            </div>

            <div>
              <h1 className="text-2xl font-black tracking-tight leading-none" id="brand-restaurant-name">
                {config.name}
              </h1>
              <p className="text-stone-300 text-[11px] mt-1.5 font-light line-clamp-1 flex items-center gap-1">
                <MapPin size={11} className="text-amber-400" /> {config.address}
              </p>
              
              {activeCustomer && (
                <div className={`mt-2.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold shadow-sm ${colors.bgLight} ${colors.text}`}>
                  <Award size={13} />
                  <span>Socio: {activeCustomer.name} (💎 {activeCustomer.points} pts)</span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Main Responsive Layout Wrapper */}
      <div className="max-w-md mx-auto px-4 mt-6">
        
        {/* VIEWSTATE: BROWSE (All main tabs) */}
        {viewState === 'browse' && (
          <div className="space-y-6">

            {/* TAB: MENU */}
            {activeTab === 'menu' && (
              <div className="space-y-6" id="client-tab-menu">
                
                {/* Search Inputs */}
                <div className="relative">
                  <input 
                    type="text"
                    placeholder="¿Qué te apetece pedir hoy?..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className={`w-full bg-white border border-stone-200 rounded-2xl py-3 pl-4 pr-12 text-sm focus:outline-none focus:ring-1 shadow-sm transition ${colors.ring} ${colors.borderFocus}`}
                  />
                  <span className="absolute right-4 top-3.5 text-stone-400">
                    <Search size={18} />
                  </span>
                </div>

                {/* Categories */}
                <div>
                  <h3 className="text-stone-900 text-xs font-extrabold uppercase tracking-wider mb-3">Categorías</h3>
                  <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none snap-x -mx-4 px-4">
                    
                    <button
                      onClick={() => setSelectedCategoryId(null)}
                      className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold shrink-0 snap-start transition shadow-sm ${
                        selectedCategoryId === null
                          ? `${colors.bg} ${colors.textDark}`
                          : "bg-white text-stone-600 border border-stone-200/80 hover:bg-stone-100"
                      }`}
                    >
                      🍔 Todos
                    </button>

                    {categories.map((cat) => (
                      <button
                        key={cat.id}
                        onClick={() => setSelectedCategoryId(cat.id)}
                        className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold shrink-0 snap-start transition shadow-sm ${
                          selectedCategoryId === cat.id
                            ? `${colors.bg} ${colors.textDark}`
                            : "bg-white text-stone-600 border border-stone-200/80 hover:bg-stone-100"
                        }`}
                      >
                        <DynamicIcon name={cat.icon} size={15} />
                        {cat.name}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Products List */}
                <div className="space-y-4">
                  <div className="flex justify-between items-baseline">
                    <h3 className="text-stone-900 font-extrabold text-lg tracking-tight">Carta de Especialidades</h3>
                    <span className="text-xs text-stone-500 font-semibold">{filteredProducts.length} ítems</span>
                  </div>

                  {filteredProducts.length === 0 ? (
                    <div className="text-center py-12 bg-white rounded-2xl border border-stone-200">
                      <p className="text-stone-500 text-sm font-semibold">No se encontraron delicias hoy.</p>
                      <p className="text-xs text-stone-400 mt-1">Intenta con otra palabra o categoría.</p>
                    </div>
                  ) : (
                    <div className="grid gap-4" id="products-list-element">
                      {filteredProducts.map((prod) => {
                        const qty = getProductQuantity(prod.id);
                        return (
                          <div 
                            key={prod.id} 
                            className={`bg-white rounded-2xl p-3 border border-stone-100 shadow-sm flex gap-3.5 transition hover:border-2 ${colors.borderHover}`}
                            id={`product-card-${prod.id}`}
                          >
                            {/* Img */}
                            <div className="w-24 h-24 rounded-xl overflow-hidden shrink-0 bg-stone-100 relative">
                              <img 
                                src={prod.image} 
                                alt={prod.name} 
                                className="w-full h-full object-cover"
                              />
                              <div className="absolute bottom-1 right-1 bg-stone-950/90 px-2 py-0.5 rounded-md text-white text-[11px] font-bold">
                                {prod.price} Bs
                              </div>
                            </div>

                            {/* Info */}
                            <div className="flex flex-col justify-between flex-1 py-0.5">
                              <div>
                                <h4 className="font-bold text-stone-900 text-sm leading-snug">{prod.name}</h4>
                                <p className="text-stone-500 text-[11px] line-clamp-2 mt-1 leading-relaxed">
                                  {prod.description}
                                </p>
                              </div>

                              <div className="flex justify-between items-center mt-2">
                                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 ${colors.bgLight} ${colors.text}`}>
                                  💎 +{Math.round(prod.price * config.pointsRatio)} pts
                                </span>

                                {qty === 0 ? (
                                  <button
                                    onClick={() => handleAddToCart(prod)}
                                    className={`text-white font-extrabold text-xs py-1.5 px-3.5 rounded-xl transition shadow-sm active:scale-95 flex items-center gap-1 ${colors.bg} ${colors.bgHover}`}
                                  >
                                    <Plus size={14} strokeWidth={3} /> Agregar
                                  </button>
                                ) : (
                                  <div className="flex items-center bg-stone-100 rounded-xl p-0.5 border border-stone-200">
                                    <button
                                      onClick={() => handleUpdateQuantity(prod.id, -1, false)}
                                      className="p-1 hover:bg-white text-stone-600 rounded-lg transition"
                                    >
                                      <Minus size={13} strokeWidth={2.5} />
                                    </button>
                                    <span className="px-2.5 font-bold text-stone-900 text-xs min-w-[20px] text-center">
                                      {qty}
                                    </span>
                                    <button
                                      onClick={() => handleUpdateQuantity(prod.id, 1, false)}
                                      className="p-1 hover:bg-white text-stone-600 rounded-lg transition"
                                    >
                                      <Plus size={13} strokeWidth={2.5} />
                                    </button>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB: REWARDS / PREMIOS */}
            {activeTab === 'rewards' && (
              <div className="space-y-5 animate-fade-in" id="client-tab-rewards">
                <div className="text-center space-y-2 py-4">
                  <div className={`inline-flex p-3 rounded-2xl ${colors.bgLight} ${colors.text} mb-1 animate-bounce`}>
                    <Gift size={32} />
                  </div>
                  <h2 className="text-xl font-black text-stone-900 tracking-tight">Catálogo de Premios</h2>
                  <p className="text-xs text-stone-500 max-w-sm mx-auto">
                    Canjea tus puntos acumulados por tus productos favoritos gratis. Cada consumo te acerca más a tu próximo premio.
                  </p>
                </div>

                {/* Loyalty Card status */}
                <div className="bg-gradient-to-br from-stone-900 to-stone-950 text-white rounded-3xl p-5 shadow-lg border border-stone-800 relative overflow-hidden">
                  <div className={`absolute right-0 bottom-0 opacity-15 pointer-events-none transform translate-x-4 translate-y-4 ${colors.text}`}>
                    <Award size={160} />
                  </div>

                  <div className="relative z-10 space-y-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider bg-white/10 text-stone-300 px-2.5 py-1 rounded-full border border-white/10">
                          Socio Club {config.name}
                        </span>
                        <h3 className="text-lg font-black mt-2">
                          {activeCustomer ? activeCustomer.name : "Invitado"}
                        </h3>
                      </div>
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-black ${colors.bg} ${colors.textDark}`}>
                        💎
                      </div>
                    </div>

                    <div className="border-t border-stone-800 pt-3 flex justify-between items-center">
                      <div>
                        <p className="text-stone-400 text-[10px] uppercase font-bold tracking-wide">Tus puntos:</p>
                        <p className={`text-2xl font-black mt-0.5 ${colors.text}`}>
                          {activeCustomer ? `${activeCustomer.points} pts` : "0 pts"}
                        </p>
                      </div>
                      {!activeCustomer ? (
                        <button
                          onClick={() => setActiveTab('profile')}
                          className="bg-white/10 text-white font-bold text-xs py-1.5 px-3 rounded-lg border border-white/15 hover:bg-white/20 transition"
                        >
                          Iniciar Sesión
                        </button>
                      ) : (
                        <span className="text-[10px] text-emerald-400 font-semibold bg-emerald-500/10 border border-emerald-500/20 px-2 py-1 rounded">
                          ✓ Cuenta Activa
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Rewards List */}
                <div className="space-y-3">
                  <h3 className="text-xs font-bold text-stone-500 uppercase tracking-wider">Premios Disponibles</h3>
                  
                  {rewards.length === 0 ? (
                    <div className="text-center py-8 bg-white rounded-2xl border border-stone-200">
                      <p className="text-stone-500 text-xs">No hay premios configurados por el momento.</p>
                    </div>
                  ) : (
                    rewards.map((reward) => {
                      const isClaimable = activeCustomer && activeCustomer.points >= reward.pointsRequired;
                      return (
                        <div 
                          key={reward.id}
                          className="bg-white border border-stone-150 rounded-2xl p-4 flex justify-between items-center shadow-sm"
                        >
                          <div className="space-y-1 pr-3">
                            <span className="text-[10px] font-bold text-amber-600 bg-amber-50 px-2.5 py-0.5 rounded-full">
                              ⭐ Recompensa
                            </span>
                            <h4 className="font-bold text-stone-900 text-sm mt-1">{reward.name}</h4>
                            <p className="text-xs text-stone-500 font-medium">Requisito: <strong>{reward.pointsRequired} puntos</strong></p>
                          </div>

                          <button
                            onClick={() => handleClaimReward(reward)}
                            className={`py-2 px-3.5 rounded-xl font-bold text-xs shrink-0 transition ${
                              isClaimable 
                                ? `${colors.bg} ${colors.textDark} hover:scale-105 active:scale-95` 
                                : "bg-stone-100 text-stone-400 cursor-not-allowed"
                            }`}
                          >
                            Canjear 🎁
                          </button>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            )}

            {/* TAB: PROFILE / HISTORIAL */}
            {activeTab === 'profile' && (
              <div className="space-y-6 animate-fade-in" id="client-tab-profile">
                
                {/* Lookup Phone Form if not loaded */}
                {!searchedCustomer && (
                  <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-sm space-y-4">
                    <div className="text-center space-y-1">
                      <div className="inline-flex p-3 rounded-2xl bg-amber-50 text-amber-500 mb-1">
                        <User size={24} />
                      </div>
                      <h3 className="font-black text-stone-950 text-base leading-tight">Consulta tus Puntos</h3>
                      <p className="text-stone-500 text-xs">Ingresa tu WhatsApp para verificar tus puntos acumulados e historial de compras.</p>
                    </div>

                    <form onSubmit={handleLookupProfileSubmit} className="space-y-3">
                      <div className="relative">
                        <Phone size={16} className="absolute left-3.5 top-3.5 text-stone-400" />
                        <input
                          type="tel"
                          required
                          placeholder="Número de WhatsApp..."
                          value={lookupPhone}
                          onChange={(e) => setLookupPhone(e.target.value)}
                          className={`w-full bg-stone-50 border border-stone-200 rounded-2xl py-3 pl-10 pr-4 text-xs focus:outline-none focus:bg-white ${colors.ring}`}
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={isSearchingProfile}
                        className={`w-full text-white font-bold py-3 px-4 rounded-2xl transition shadow-md flex justify-center items-center gap-2 text-xs uppercase tracking-wider ${colors.bg} ${colors.bgHover}`}
                      >
                        {isSearchingProfile ? (
                          <span className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"></span>
                        ) : (
                          "Consultar Club"
                        )}
                      </button>
                    </form>
                  </div>
                )}

                {/* Logged Customer Detail Info */}
                {searchedCustomer && (
                  <div className="space-y-5">
                    
                    {/* Customer Profile card */}
                    <div className="bg-white rounded-3xl p-5 border border-stone-200 shadow-sm space-y-4 relative">
                      <button 
                        onClick={() => {
                          setSearchedCustomer(null);
                          setSearchedHistory([]);
                        }}
                        className="absolute top-4 right-4 text-stone-400 hover:text-stone-600 text-xs font-medium"
                      >
                        Cerrar Sesión ✕
                      </button>

                      <div className="flex items-center gap-3">
                        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-bold text-lg ${colors.bgLight} ${colors.text}`}>
                          {searchedCustomer.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <h3 className="font-black text-stone-900 text-base leading-none">{searchedCustomer.name}</h3>
                          <p className="text-stone-400 text-xs mt-1.5">WhatsApp: {searchedCustomer.phone}</p>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3 border-t border-stone-100 pt-4">
                        <div className="bg-stone-50 p-3 rounded-2xl border border-stone-100">
                          <span className="text-[10px] text-stone-400 font-bold uppercase tracking-wider block">Saldo Club</span>
                          <span className={`text-xl font-black block mt-0.5 ${colors.text}`}>💎 {searchedCustomer.points} Pts</span>
                        </div>
                        <div className="bg-stone-50 p-3 rounded-2xl border border-stone-100">
                          <span className="text-[10px] text-stone-400 font-bold uppercase tracking-wider block">Total Comprado</span>
                          <span className="text-xl font-black text-stone-900 block mt-0.5">{searchedCustomer.totalSpent} Bs</span>
                        </div>
                      </div>
                    </div>

                    {/* Order History */}
                    <div className="space-y-3">
                      <h3 className="text-stone-900 font-extrabold text-sm tracking-tight flex items-center gap-1">
                        <History size={15} /> Historial de tus Pedidos
                      </h3>

                      {searchedHistory.length === 0 ? (
                        <div className="text-center py-8 bg-white rounded-2xl border border-stone-200 text-stone-500 text-xs">
                          Aún no registras pedidos con este número.
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {searchedHistory.map((order) => (
                            <div key={order.id} className="bg-white border border-stone-150 rounded-2xl p-4 shadow-sm space-y-3">
                              
                              <div className="flex justify-between items-center text-xs">
                                <span className="font-black text-stone-900">Pedido #{order.id}</span>
                                <span className={`px-2.5 py-0.5 rounded-full font-bold uppercase text-[9px] ${
                                  order.status === 'pendiente' ? 'bg-amber-100 text-amber-800' :
                                  order.status === 'preparando' ? 'bg-sky-100 text-sky-800' : 'bg-emerald-100 text-emerald-800'
                                }`}>
                                  {order.status}
                                </span>
                              </div>

                              <div className="text-[11px] text-stone-600 space-y-1 divide-y divide-stone-50">
                                {order.items.map((item, index) => (
                                  <div key={index} className="flex justify-between py-1 first:pt-0">
                                    <span>{item.quantity}x {item.name}</span>
                                    <span className="font-semibold">{item.price === 0 ? "Gratis" : `${item.price * item.quantity} Bs`}</span>
                                  </div>
                                ))}
                              </div>

                              <div className="border-t border-stone-100 pt-2 flex justify-between items-center text-xs">
                                <span className="text-stone-400 flex items-center gap-1">
                                  <Calendar size={11} /> {new Date(order.createdAt).toLocaleDateString()}
                                </span>
                                
                                <div className="text-right">
                                  <span className="text-stone-500 font-semibold mr-2">Total: {order.total} Bs</span>
                                  <span className="text-amber-600 font-bold">💎 +{order.pointsEarned} pts</span>
                                </div>
                              </div>

                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                  </div>
                )}
              </div>
            )}

            {/* TAB: ABOUT / SOBRE NOSOTROS */}
            {activeTab === 'about' && (
              <div className="space-y-5 animate-fade-in text-center py-4" id="client-tab-about">
                <div className="w-20 h-20 rounded-3xl bg-white shadow-md mx-auto overflow-hidden border">
                  <img src={config.logo} alt="Logo" className="w-full h-full object-cover" />
                </div>

                <div className="space-y-2">
                  <h2 className="text-xl font-black text-stone-900">{config.name}</h2>
                  <p className="text-xs text-stone-500 max-w-sm mx-auto">
                    Nos enorgullece ofrecer el mejor sabor, ingredientes frescos y una experiencia digital ágil. Cada compra acumula puntos en nuestro Club de Fidelidad.
                  </p>
                </div>

                <div className="bg-white border border-stone-200 rounded-3xl p-5 text-left space-y-4 max-w-sm mx-auto">
                  <h3 className="font-bold text-stone-900 text-xs uppercase tracking-wider border-b border-stone-100 pb-2">Información del Local</h3>
                  
                  <div className="flex gap-3 text-xs text-stone-700">
                    <MapPin className="text-amber-500 shrink-0" size={16} />
                    <div>
                      <p className="font-bold">Dirección</p>
                      <p className="text-stone-500 mt-0.5">{config.address}</p>
                    </div>
                  </div>

                  <div className="flex gap-3 text-xs text-stone-700">
                    <Phone className="text-emerald-500 shrink-0" size={16} />
                    <div>
                      <p className="font-bold">WhatsApp Directo</p>
                      <p className="text-stone-500 mt-0.5">{config.phone}</p>
                    </div>
                  </div>

                  <div className="flex gap-3 text-xs text-stone-700">
                    <Award className="text-sky-500 shrink-0" size={16} />
                    <div>
                      <p className="font-bold">Factor de Conversión</p>
                      <p className="text-stone-500 mt-0.5">1 Bs gastado = {config.pointsRatio} punto en el club.</p>
                    </div>
                  </div>
                </div>

                <a
                  href={`https://wa.me/${config.phone.trim().replace(/\D/g, '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold py-3 px-6 rounded-2xl shadow-md transition text-xs uppercase tracking-wider"
                >
                  <MessageCircle size={16} fill="currentColor" /> Chatear por WhatsApp
                </a>
              </div>
            )}

          </div>
        )}

        {/* VIEWSTATE: CHECKOUT (Capture form) */}
        {viewState === 'checkout' && (
          <div className="space-y-6" id="client-checkout-flow">
            <div className="flex items-center gap-3">
              <button 
                onClick={() => setViewState('browse')}
                className="p-2 bg-white rounded-xl border border-stone-200 hover:bg-stone-100 text-stone-600 transition text-xs font-bold"
              >
                ← Menú
              </button>
              <div>
                <h2 className="text-lg font-black text-stone-900 leading-none">Registra tu Pedido</h2>
                <p className="text-stone-500 text-[11px] mt-1">Acumula puntos FoodClub con tu número de WhatsApp</p>
              </div>
            </div>

            {/* Loyalty points card */}
            <div className="bg-gradient-to-br from-stone-900 to-stone-950 text-white rounded-3xl p-5 shadow-lg border border-stone-800 relative overflow-hidden">
              <div className="absolute right-0 bottom-0 opacity-10 pointer-events-none transform translate-y-4 translate-x-4 text-amber-500">
                <Gift size={160} />
              </div>
              <div className="relative z-10 space-y-4">
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-[9px] font-bold uppercase tracking-wider bg-white/10 text-stone-300 px-2.5 py-1 rounded-full">
                      Club de Recompensas
                    </span>
                    <h3 className="text-lg font-black tracking-tight mt-2">Puntos del Pedido</h3>
                  </div>
                  <Gift size={24} className="text-amber-400 animate-pulse" />
                </div>
                
                <div className="border-t border-stone-800 pt-3 flex justify-between items-center text-xs">
                  <div>
                    <p className="text-stone-400">Puntos a Ganar hoy:</p>
                    <p className={`text-xl font-black mt-0.5 ${colors.text}`}>+{Math.round(cartTotal * config.pointsRatio)} Pts</p>
                  </div>
                  
                  {pointsDeducted > 0 && (
                    <div className="text-right">
                      <p className="text-red-400">Puntos a Canjear hoy:</p>
                      <p className="text-red-400 text-xl font-black mt-0.5">-{pointsDeducted} Pts</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmitOrder} className="bg-white rounded-3xl p-5 border border-stone-200 shadow-sm space-y-4">
              <h3 className="font-bold text-stone-900 text-xs uppercase tracking-wider border-b border-stone-100 pb-2">Información de Entrega</h3>
              
              <div className="space-y-1">
                <label className="text-[10px] text-stone-400 font-extrabold uppercase">Tu Nombre Completo *</label>
                <div className="relative">
                  <User className="absolute left-3.5 top-3.5 text-stone-400" size={14} />
                  <input
                    type="text"
                    required
                    placeholder="Ej. Juan Pérez"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full bg-stone-50 border border-stone-200 rounded-xl py-3.5 pl-9 pr-4 text-xs focus:outline-none focus:bg-white transition"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-stone-400 font-extrabold uppercase">WhatsApp (Celular) *</label>
                <div className="relative">
                  <Phone className="absolute left-3.5 top-3.5 text-stone-400" size={14} />
                  <input
                    type="tel"
                    required
                    placeholder="Ej. 76543210"
                    value={customerPhone}
                    onChange={handlePhoneChange}
                    className="w-full bg-stone-50 border border-stone-200 rounded-xl py-3.5 pl-9 pr-4 text-xs focus:outline-none focus:bg-white transition"
                  />
                </div>
                {activeCustomer ? (
                  <p className="text-emerald-600 text-[10px] font-semibold mt-1">
                    ✓ Socio registrado encontrado: Tienes actualmente <strong>{activeCustomer.points} pts</strong>.
                  </p>
                ) : (
                  <p className="text-stone-400 text-[10px] mt-1">
                    Si eres socio nuevo, se creará tu perfil automáticamente al confirmar tu pedido.
                  </p>
                )}
              </div>

              {/* Terms */}
              <label className="flex gap-2 items-start pt-2 cursor-pointer">
                <input 
                  type="checkbox"
                  required
                  checked={acceptedTerms}
                  onChange={(e) => setAcceptedTerms(e.target.checked)}
                  className="mt-0.5 accent-stone-900 rounded"
                />
                <span className="text-[11px] text-stone-500 leading-normal">
                  Acepto unirme al Club de {config.name} para acumular <strong>1 Bs = {config.pointsRatio} punto</strong>, canjear premios y recibir promociones por WhatsApp.
                </span>
              </label>

              {/* Tiny Summary list */}
              <div className="bg-stone-50 rounded-2xl p-4 border border-stone-100 space-y-2.5">
                <span className="text-[9px] font-bold text-stone-400 uppercase tracking-wider block">Resumen del Pedido</span>
                <div className="max-h-32 overflow-y-auto space-y-1.5 divide-y divide-stone-150 text-[11px] text-stone-700">
                  {cart.map((item, idx) => (
                    <div key={idx} className="flex justify-between py-1 first:pt-0">
                      <span>{item.quantity}x {item.name}</span>
                      <span className="font-bold text-stone-900">{item.price === 0 ? "Premio (0 Bs)" : `${item.price * item.quantity} Bs`}</span>
                    </div>
                  ))}
                </div>

                <div className="border-t border-stone-200/80 pt-2 flex justify-between font-extrabold text-stone-950 text-xs">
                  <span>Total estimado a pagar:</span>
                  <span className={`${colors.text} text-sm`}>{cartTotal} Bs</span>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading || cart.length === 0}
                className={`w-full text-stone-950 font-extrabold py-4 px-4 rounded-xl transition shadow-md flex justify-center items-center gap-2 text-xs uppercase tracking-wider disabled:opacity-50 ${colors.bg} ${colors.bgHover}`}
              >
                {loading ? (
                  <span className="animate-spin h-5 w-5 border-2 border-stone-900 border-t-transparent rounded-full"></span>
                ) : (
                  <>Enviar Pedido & Acumular Puntos <ArrowRight size={15} /></>
                )}
              </button>
            </form>
          </div>
        )}

        {/* VIEWSTATE: CONFIRMED */}
        {viewState === 'confirmed' && placedOrder && (
          <div className="space-y-6 text-center py-6" id="client-confirmed-element">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-emerald-100 text-emerald-600 animate-bounce mb-2">
              <CheckCircle size={40} />
            </div>

            <div>
              <h2 className="text-2xl font-black text-stone-900 tracking-tight">¡Pedido Recibido!</h2>
              <p className="text-stone-500 text-xs mt-1">Tu pedido se registró exitosamente en el club de fidelidad.</p>
              <div className="mt-3 inline-block bg-stone-900 text-white font-bold text-xs py-1 px-3.5 rounded-full tracking-wider">
                CÓDIGO: #{placedOrder.id}
              </div>
            </div>

            {/* Points Splash card */}
            <div className={`bg-gradient-to-br text-stone-950 rounded-3xl p-5 shadow-md text-left space-y-3.5 ${colors.gradient}`}>
              <div className="flex justify-between items-center">
                <h3 className="font-black text-base">Tus Puntos Club</h3>
                <Gift size={22} className="animate-pulse" />
              </div>
              
              <div className="flex items-baseline gap-2">
                <span className="text-4xl font-black tracking-tight">+{placedOrder.pointsEarned}</span>
                <span className="font-bold text-xs">puntos ganados hoy</span>
              </div>

              {placedOrder.pointsDeducted && (
                <p className="text-xs font-bold text-red-950/80">
                  ⚠️ Se canjearon {placedOrder.pointsDeducted} puntos de tu saldo por tus premios seleccionados.
                </p>
              )}

              <p className="text-xs text-stone-950/85 leading-relaxed font-medium">
                ¡Gracias por tu compra! Acumulaste <strong>{placedOrder.pointsEarned} puntos</strong>. Los canjes te permiten reclamar bebidas, postres y platos gratis de nuestro catálogo en cualquier momento.
              </p>
            </div>

            {/* Action buttons */}
            <div className="space-y-3">
              <button
                onClick={handleSendWhatsApp}
                className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold py-4 px-4 rounded-xl transition shadow-md flex justify-center items-center gap-2 text-xs uppercase tracking-wider"
              >
                <MessageCircle size={16} fill="currentColor" /> Enviar por WhatsApp al Local
              </button>

              <button
                onClick={() => {
                  setPlacedOrder(null);
                  setViewState('browse');
                  setActiveTab('menu');
                }}
                className="w-full bg-white hover:bg-stone-50 text-stone-700 font-bold py-3 px-4 rounded-xl border border-stone-200 transition text-xs"
              >
                Volver a la Carta
              </button>
            </div>
          </div>
        )}

      </div>

      {/* FLOATING CART BAR */}
      {viewState === 'browse' && cart.length > 0 && (
        <div className="fixed bottom-20 left-4 right-4 max-w-md mx-auto z-40 animate-slide-up">
          <button
            onClick={() => setIsCartOpen(true)}
            className="w-full bg-stone-950 hover:bg-stone-900 text-white p-4 rounded-2xl shadow-xl flex justify-between items-center border border-stone-850 transition active:scale-[0.98]"
          >
            <div className="flex items-center gap-3">
              <div className={`font-bold text-xs w-6 h-6 rounded-lg flex items-center justify-center shadow-inner ${colors.badge}`}>
                {cartItemsCount}
              </div>
              <div className="text-left">
                <p className="text-[10px] text-stone-400 font-bold tracking-wider uppercase">Ver mi pedido</p>
                <p className="text-xs font-black">Cesta de Compra</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className={`font-black text-sm ${colors.text}`}>{cartTotal} Bs</span>
              <ShoppingCart size={16} className="text-stone-300" />
            </div>
          </button>
        </div>
      )}

      {/* MOBILE BOTTOM NAVIGATION BAR */}
      {viewState === 'browse' && (
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-stone-200 py-2 px-4 shadow-xl z-30 flex justify-around items-center">
          <button
            onClick={() => setActiveTab('menu')}
            className={`flex flex-col items-center gap-1 transition-all ${
              activeTab === 'menu' ? `${colors.text} scale-105 font-bold` : 'text-stone-400 hover:text-stone-600'
            }`}
          >
            <Compass size={20} />
            <span className="text-[9px] uppercase tracking-wider font-extrabold">Carta</span>
          </button>

          <button
            onClick={() => setActiveTab('rewards')}
            className={`flex flex-col items-center gap-1 transition-all ${
              activeTab === 'rewards' ? `${colors.text} scale-105 font-bold` : 'text-stone-400 hover:text-stone-600'
            }`}
          >
            <Gift size={20} />
            <span className="text-[9px] uppercase tracking-wider font-extrabold">Premios</span>
          </button>

          <button
            onClick={() => setActiveTab('profile')}
            className={`flex flex-col items-center gap-1 transition-all ${
              activeTab === 'profile' ? `${colors.text} scale-105 font-bold` : 'text-stone-400 hover:text-stone-600'
            }`}
          >
            <History size={20} />
            <span className="text-[9px] uppercase tracking-wider font-extrabold">Mis Puntos</span>
          </button>

          <button
            onClick={() => setActiveTab('about')}
            className={`flex flex-col items-center gap-1 transition-all ${
              activeTab === 'about' ? `${colors.text} scale-105 font-bold` : 'text-stone-400 hover:text-stone-600'
            }`}
          >
            <Store size={20} />
            <span className="text-[9px] uppercase tracking-wider font-extrabold">Local</span>
          </button>
        </div>
      )}

      {/* SLIDING CART DRAWER (MODAL) */}
      {isCartOpen && (
        <div className="fixed inset-0 bg-stone-950/75 z-50 flex items-end justify-center backdrop-blur-sm">
          <div className="bg-white w-full max-w-md rounded-t-3xl max-h-[85vh] flex flex-col shadow-2xl overflow-hidden animate-slide-up">
            
            {/* Drawer Header */}
            <div className="p-4 border-b border-stone-100 flex justify-between items-center bg-stone-50">
              <div className="flex items-center gap-2">
                <ShoppingCart className="text-stone-900" size={18} />
                <h3 className="font-extrabold text-stone-900 text-sm">Mi Cesta</h3>
                <span className="bg-stone-200 text-stone-700 text-[10px] font-bold px-2 py-0.5 rounded-full">
                  {cartItemsCount} ítems
                </span>
              </div>
              
              <button 
                onClick={() => setIsCartOpen(false)}
                className="p-1.5 bg-stone-100 hover:bg-stone-200 rounded-full text-stone-500 transition"
              >
                <X size={16} />
              </button>
            </div>

            {/* Items list */}
            <div className="p-4 flex-1 overflow-y-auto space-y-4">
              {cart.length === 0 ? (
                <div className="text-center py-12 text-stone-400 space-y-1">
                  <ShoppingCart size={32} className="mx-auto text-stone-300 mb-1" />
                  <p className="text-xs font-bold">Tu carrito está vacío</p>
                </div>
              ) : (
                <div className="space-y-3.5 divide-y divide-stone-100">
                  {cart.map((item) => (
                    <div key={`${item.productId}-${item.isReward ? 'reward' : 'standard'}`} className="flex justify-between items-center pt-3.5 first:pt-0">
                      <div className="flex-1 pr-4">
                        <h4 className="font-bold text-stone-900 text-xs leading-tight">{item.name}</h4>
                        <p className="text-stone-500 text-[10px] mt-0.5">
                          {item.isReward ? "Regalo por Canje" : `${item.price} Bs. c/u`}
                        </p>
                      </div>

                      <div className="flex items-center gap-2.5">
                        <div className="flex items-center bg-stone-100 rounded-lg p-0.5 border border-stone-200">
                          <button
                            onClick={() => handleUpdateQuantity(item.productId, -1, item.isReward)}
                            className="p-1 hover:bg-white text-stone-600 rounded transition"
                          >
                            <Minus size={11} strokeWidth={2.5} />
                          </button>
                          <span className="px-2 font-bold text-stone-900 text-xs min-w-[14px] text-center">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => handleUpdateQuantity(item.productId, 1, item.isReward)}
                            className="p-1 hover:bg-white text-stone-600 rounded transition"
                          >
                            <Plus size={11} strokeWidth={2.5} />
                          </button>
                        </div>

                        <span className="font-extrabold text-stone-900 text-xs min-w-[48px] text-right">
                          {item.price * item.quantity} Bs
                        </span>

                        <button
                          onClick={() => handleRemoveFromCart(item.productId, item.isReward)}
                          className="p-1.5 hover:bg-red-50 text-red-500 rounded transition"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Footer with checkout triggers */}
            {cart.length > 0 && (
              <div className="p-4 border-t border-stone-100 bg-stone-50 space-y-4">
                
                {/* Reward points summary if there are rewards claimed */}
                {pointsDeducted > 0 && (
                  <div className="bg-red-50 border border-red-200/50 text-red-900 p-2.5 rounded-xl flex justify-between items-center text-[10px] font-bold">
                    <span>⚠️ Puntos a descontar por premios:</span>
                    <span>-{pointsDeducted} Pts</span>
                  </div>
                )}

                <div className="bg-stone-900 text-amber-400 p-3 rounded-xl flex items-center justify-between text-[11px] font-bold">
                  <span>💎 Puntos que acumularás con este pedido:</span>
                  <span>+{Math.round(cartTotal * config.pointsRatio)} Pts</span>
                </div>

                <div className="space-y-1 text-xs">
                  <div className="flex justify-between text-stone-500">
                    <span>Subtotal del Menú</span>
                    <span>{cartTotal} Bs</span>
                  </div>
                  <div className="flex justify-between text-stone-500">
                    <span>Costo de envío / despacho</span>
                    <span className="text-emerald-600 font-bold">¡GRATIS!</span>
                  </div>
                  <div className="flex justify-between text-stone-950 font-black text-sm border-t border-stone-200/60 pt-2 mt-1">
                    <span>Total estimado</span>
                    <span>{cartTotal} Bs</span>
                  </div>
                </div>

                <button
                  onClick={() => {
                    setIsCartOpen(false);
                    setViewState('checkout');
                  }}
                  className={`w-full text-stone-950 font-bold py-3.5 px-4 rounded-xl transition flex justify-center items-center gap-2 text-xs uppercase tracking-wider ${colors.bg} ${colors.bgHover}`}
                >
                  Confirmar e Inscribir Puntos <ArrowRight size={14} />
                </button>
              </div>
            )}
          </div>
        </div>
      )}

    </div>
  );
};
export default ClientView;
