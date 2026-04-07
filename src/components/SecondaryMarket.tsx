import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  TrendingUp, 
  ArrowUpRight, 
  Search, 
  Filter, 
  Tag, 
  ShieldCheck, 
  Info,
  Clock,
  DollarSign,
  Plus
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface Listing {
  id: string;
  sellerId: string;
  sellerName: string;
  tokens: number;
  pricePerToken: number;
  totalPrice: number;
  status: string;
  createdAt: string;
}

export default function SecondaryMarket() {
  const { profile } = useAuth();
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [showListModal, setShowListModal] = useState(false);
  const [listAmount, setListAmount] = useState('');
  const [listPrice, setListPrice] = useState('135'); // Market price requested
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchListings();
  }, []);

  const fetchListings = async () => {
    try {
      const response = await fetch('/api/secondary-market/listings');
      const data = await response.json();
      if (Array.isArray(data)) {
        setListings(data);
      } else {
        console.error("Listings error: data is not an array", data);
        setListings([]);
      }
    } catch (error) {
      console.error("Error fetching listings:", error);
      setListings([]);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateListing = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;

    setIsSubmitting(true);
    try {
      const response = await fetch('/api/secondary-market/list', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: profile.uid,
          tokens: parseFloat(listAmount),
          pricePerToken: parseFloat(listPrice)
        })
      });
      
      if (response.ok) {
        setShowListModal(false);
        setListAmount('');
        fetchListings();
      } else {
        const data = await response.json();
        alert(data.error || "Error al crear la oferta");
      }
    } catch (error) {
      console.error("Error creating listing:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleBuy = async (listingId: string) => {
    if (!profile) return;
    if (!confirm("¿Confirmar compra de tokens en el mercado secundario?")) return;
    
    setIsSubmitting(true);
    try {
      const response = await fetch('/api/secondary-market/buy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          buyerId: profile.uid,
          listingId
        })
      });
      const data = await response.json();
      if (data.success) {
        alert("¡Compra realizada con éxito! Tus tokens han sido transferidos.");
        fetchListings();
      } else {
        alert(`Error: ${data.error}`);
      }
    } catch (error) {
      console.error("Buy error:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-serif font-bold text-slate-900">Mercado Secundario</h1>
          <p className="text-slate-500">Liquidez inmediata para tus activos inmobiliarios tokenizados.</p>
        </div>
        <button 
          onClick={() => setShowListModal(true)}
          className="flex items-center gap-2 px-6 py-3 gold-gradient text-white rounded-xl font-bold shadow-lg shadow-amber-500/20 hover:scale-105 transition-transform"
        >
          <Plus size={20} />
          Listar para Reventa
        </button>
      </div>

      {/* Market Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-amber-50 rounded-lg text-amber-600">
              <TrendingUp size={20} />
            </div>
            <span className="text-sm font-bold text-slate-500 uppercase tracking-wider">Precio de Mercado</span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-serif font-bold text-slate-900">$135.00</span>
            <span className="text-emerald-500 text-sm font-bold flex items-center gap-1">
              <ArrowUpRight size={14} />
              +8.3%
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-2">Basado en las últimas 10 transacciones</p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-blue-50 rounded-lg text-blue-600">
              <ShieldCheck size={20} />
            </div>
            <span className="text-sm font-bold text-slate-500 uppercase tracking-wider">Estándar ERC-3643</span>
          </div>
          <div className="text-xl font-bold text-slate-900">Transferencia Segura</div>
          <p className="text-xs text-slate-400 mt-2">Cumplimiento on-chain automatizado</p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-slate-50 rounded-lg text-slate-600">
              <Clock size={20} />
            </div>
            <span className="text-sm font-bold text-slate-500 uppercase tracking-wider">Tiempo de Cierre</span>
          </div>
          <div className="text-xl font-bold text-slate-900">Instantáneo</div>
          <p className="text-xs text-slate-400 mt-2">Liquidación T+0 en la red Polygon</p>
        </div>
      </div>

      {/* Order Book / Listings */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex justify-between items-center">
          <h2 className="text-xl font-serif font-bold text-slate-900">Tablero de Ofertas</h2>
          <div className="flex gap-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              <input 
                type="text" 
                placeholder="Buscar..." 
                className="pl-10 pr-4 py-2 bg-slate-50 border-none rounded-lg text-sm focus:ring-2 focus:ring-amber-500/20"
              />
            </div>
            <button className="p-2 bg-slate-50 text-slate-600 rounded-lg hover:bg-slate-100 transition-colors">
              <Filter size={18} />
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 text-slate-500 text-xs font-bold uppercase tracking-wider">
                <th className="px-6 py-4">Vendedor</th>
                <th className="px-6 py-4">Cantidad (m²)</th>
                <th className="px-6 py-4">Precio/m²</th>
                <th className="px-6 py-4">Total</th>
                <th className="px-6 py-4">Fecha</th>
                <th className="px-6 py-4 text-right">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-slate-400">
                    Cargando mercado...
                  </td>
                </tr>
              ) : listings.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-slate-400">
                    No hay ofertas activas en este momento.
                  </td>
                </tr>
              ) : (
                listings.map((listing) => (
                  <tr key={listing.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center font-bold text-xs">
                          {listing.sellerName.charAt(0)}
                        </div>
                        <span className="font-bold text-slate-900">{listing.sellerName}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 font-mono text-slate-600">{listing.tokens} $PACHA</td>
                    <td className="px-6 py-4 font-bold text-slate-900">${listing.pricePerToken}</td>
                    <td className="px-6 py-4 font-bold text-amber-600">${listing.totalPrice.toLocaleString()}</td>
                    <td className="px-6 py-4 text-slate-500 text-sm">
                      {new Date(listing.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-right">
                      {profile?.uid !== listing.sellerId ? (
                        <button 
                          onClick={() => handleBuy(listing.id)}
                          disabled={isSubmitting}
                          className="px-4 py-2 bg-slate-900 text-white rounded-lg text-sm font-bold hover:bg-slate-800 transition-colors disabled:opacity-50"
                        >
                          Comprar
                        </button>
                      ) : (
                        <span className="text-xs text-slate-400 italic">Tu oferta</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal for Listing */}
      <AnimatePresence>
        {showListModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowListModal(false)}
              className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden"
            >
              <div className="p-6 border-b border-slate-100">
                <h3 className="text-xl font-serif font-bold text-slate-900">Listar para Reventa</h3>
                <p className="text-sm text-slate-500">Define la cantidad y el precio de tus tokens $PACHA.</p>
              </div>
              
              <form onSubmit={handleCreateListing} className="p-6 space-y-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Cantidad a Vender (m²)</label>
                  <div className="relative">
                    <Tag className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input 
                      type="number" 
                      value={listAmount}
                      onChange={(e) => setListAmount(e.target.value)}
                      placeholder="Ej. 10"
                      className="w-full pl-10 pr-4 py-3 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-amber-500/20"
                      required
                    />
                  </div>
                  <p className="text-[10px] text-slate-400">Balance disponible: {profile?.pachaTokens || 0} $PACHA</p>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Precio por m² (USD)</label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input 
                      type="number" 
                      value={listPrice}
                      onChange={(e) => setListPrice(e.target.value)}
                      placeholder="130"
                      className="w-full pl-10 pr-4 py-3 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-amber-500/20"
                      required
                    />
                  </div>
                </div>

                <div className="p-4 bg-amber-50 rounded-xl flex gap-3">
                  <Info className="text-amber-600 shrink-0" size={18} />
                  <p className="text-xs text-amber-800 leading-relaxed">
                    Al listar tus tokens, estos quedarán bloqueados en el mercado hasta que se complete la venta o canceles la oferta.
                  </p>
                </div>

                <button 
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-4 gold-gradient text-white rounded-xl font-bold shadow-lg shadow-amber-500/20 hover:scale-[1.02] transition-transform disabled:opacity-50"
                >
                  {isSubmitting ? 'Procesando...' : 'Confirmar Oferta'}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
