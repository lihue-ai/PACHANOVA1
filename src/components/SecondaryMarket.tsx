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
  Plus,
  RefreshCw
} from 'lucide-react';
import { collection, query, onSnapshot, where, orderBy } from 'firebase/firestore';
import { db } from '../firebase';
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
    const q = query(collection(db, 'listings'), where('status', '==', 'active'), orderBy('createdAt', 'desc'));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as Listing));
      setListings(data);
      setLoading(false);
    }, (error) => {
      console.error("Secondary Market snapshot error:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleCreateListing = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;

    if (profile.kycStatus !== 'verified') {
      alert("Debe completar su verificación KYC para listar tokens en el mercado secundario.");
      return;
    }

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

    if (profile.kycStatus !== 'verified') {
      alert("Debe completar su verificación KYC para comprar tokens en el mercado secundario.");
      return;
    }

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
    <div className="space-y-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h1 className="text-4xl font-serif font-bold text-brand-navy">Mercado Secundario</h1>
          <p className="text-slate-500 font-medium mt-1">Liquidez inmediata para sus activos inmobiliarios tokenizados.</p>
        </div>
        <button 
          onClick={() => setShowListModal(true)}
          className="flex items-center gap-3 px-8 py-4 gold-gradient text-white rounded-2xl font-bold shadow-2xl shadow-amber-500/30 hover:scale-[1.02] transition-all"
        >
          <Plus size={24} />
          Listar para Reventa
        </button>
      </div>

      {/* Market Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
        <div className="glass-card p-10 bg-white shadow-2xl border-slate-100 group hover:shadow-brand-gold/5 transition-all duration-500 rounded-[2rem]">
          <div className="flex items-center gap-4 mb-8">
            <div className="w-14 h-14 bg-amber-50 rounded-2xl flex items-center justify-center text-brand-gold shadow-lg shadow-amber-500/10">
              <TrendingUp size={28} />
            </div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">Precio de Mercado</span>
          </div>
          <div className="flex items-baseline gap-4">
            <span className="text-5xl font-serif font-bold text-brand-navy">$135.00</span>
            <span className="text-emerald-600 text-sm font-bold flex items-center gap-1 bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-100">
              <ArrowUpRight size={18} />
              +8.3%
            </span>
          </div>
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-6 flex items-center gap-2">
            <Info size={12} />
            Basado en las últimas 10 transacciones
          </p>
        </div>

        <div className="glass-card p-10 bg-white shadow-2xl border-slate-100 group hover:shadow-brand-navy/5 transition-all duration-500 rounded-[2rem]">
          <div className="flex items-center gap-4 mb-8">
            <div className="w-14 h-14 bg-brand-navy/5 rounded-2xl flex items-center justify-center text-brand-navy shadow-lg shadow-brand-navy/5">
              <ShieldCheck size={28} />
            </div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">Estándar ERC-3643</span>
          </div>
          <div className="text-3xl font-serif font-bold text-brand-navy">Transferencia Segura</div>
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-6 flex items-center gap-2">
            <ShieldCheck size={12} className="text-emerald-500" />
            Cumplimiento on-chain automatizado
          </p>
        </div>

        <div className="glass-card p-10 bg-white shadow-2xl border-slate-100 group hover:shadow-slate-500/5 transition-all duration-500 rounded-[2rem]">
          <div className="flex items-center gap-4 mb-8">
            <div className="w-14 h-14 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-600 shadow-lg shadow-slate-500/5">
              <Clock size={28} />
            </div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">Tiempo de Cierre</span>
          </div>
          <div className="text-3xl font-serif font-bold text-brand-navy">Instantáneo</div>
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-6 flex items-center gap-2">
            <RefreshCw size={12} className="text-brand-gold" />
            Liquidación T+0 en la red Polygon
          </p>
        </div>
      </div>

      {/* Order Book / Listings */}
      <div className="glass-card overflow-hidden">
        <div className="p-8 border-b border-slate-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <h2 className="text-2xl font-serif font-bold text-brand-navy">Tablero de Ofertas</h2>
          <div className="flex gap-3 w-full sm:w-auto">
            <div className="relative flex-1 sm:flex-none">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
              <input 
                type="text" 
                placeholder="Buscar..." 
                className="w-full pl-12 pr-6 py-3 bg-slate-50 border border-slate-100 rounded-xl text-sm font-medium focus:border-brand-gold outline-none transition-all"
              />
            </div>
            <button className="p-3 bg-slate-50 text-slate-600 rounded-xl border border-slate-100 hover:bg-slate-100 transition-all">
              <Filter size={20} />
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50/50 text-slate-400 text-[10px] font-bold uppercase tracking-[0.2em]">
                <th className="px-8 py-5">Vendedor</th>
                <th className="px-8 py-5">Cantidad (m²)</th>
                <th className="px-8 py-5">Precio/m²</th>
                <th className="px-8 py-5">Total</th>
                <th className="px-8 py-5">Fecha</th>
                <th className="px-8 py-5 text-right">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-8 py-20 text-center">
                    <div className="flex flex-col items-center gap-4">
                      <div className="w-10 h-10 border-4 border-brand-gold border-t-transparent rounded-full animate-spin" />
                      <p className="text-slate-400 font-bold text-xs uppercase tracking-widest">Cargando mercado...</p>
                    </div>
                  </td>
                </tr>
              ) : listings.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-8 py-20 text-center">
                    <p className="text-slate-400 italic text-sm font-medium">No hay ofertas activas en este momento.</p>
                  </td>
                </tr>
              ) : (
                listings.map((listing) => (
                  <tr key={listing.id} className="hover:bg-slate-50/50 transition-all duration-300 group">
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl gold-gradient text-white flex items-center justify-center font-bold text-sm shadow-lg shadow-amber-500/10">
                          {listing.sellerName.charAt(0)}
                        </div>
                        <span className="font-bold text-brand-navy">{listing.sellerName}</span>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <span className="font-mono font-bold text-slate-600">{listing.tokens} $PACHA</span>
                    </td>
                    <td className="px-8 py-6">
                      <span className="font-serif font-bold text-brand-navy">${listing.pricePerToken}</span>
                    </td>
                    <td className="px-8 py-6">
                      <span className="font-serif font-bold text-brand-gold">${listing.totalPrice.toLocaleString()}</span>
                    </td>
                    <td className="px-8 py-6">
                      <span className="text-slate-500 text-xs font-bold uppercase tracking-wider">
                        {new Date(listing.createdAt).toLocaleDateString()}
                      </span>
                    </td>
                    <td className="px-8 py-6 text-right">
                      {profile?.uid !== listing.sellerId ? (
                        <button 
                          onClick={() => handleBuy(listing.id)}
                          disabled={isSubmitting}
                          className="px-6 py-2.5 bg-brand-navy text-white rounded-xl text-xs font-bold hover:bg-brand-navy/90 transition-all shadow-lg shadow-brand-navy/10 disabled:opacity-50"
                        >
                          Comprar
                        </button>
                      ) : (
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest italic">Tu oferta</span>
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
              className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden border border-slate-100"
            >
              <div className="p-8 border-b border-slate-100 bg-slate-50/50">
                <h3 className="text-2xl font-serif font-bold text-brand-navy">Listar para Reventa</h3>
                <p className="text-sm text-slate-500 font-medium mt-1">Defina la cantidad y el precio de sus tokens $PACHA.</p>
              </div>
              
              <form onSubmit={handleCreateListing} className="p-8 space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] ml-1">Cantidad a Vender (m²)</label>
                  <div className="relative">
                    <Tag className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={20} />
                    <input 
                      type="number" 
                      value={listAmount}
                      onChange={(e) => setListAmount(e.target.value)}
                      placeholder="Ej. 10"
                      className="w-full pl-12 pr-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:border-brand-gold outline-none transition-all font-bold text-brand-navy"
                      required
                    />
                  </div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Balance disponible: {profile?.pachaTokens || 0} $PACHA</p>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] ml-1">Precio por m² (USD)</label>
                  <div className="relative">
                    <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={20} />
                    <input 
                      type="number" 
                      value={listPrice}
                      onChange={(e) => setListPrice(e.target.value)}
                      placeholder="130"
                      className="w-full pl-12 pr-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:border-brand-gold outline-none transition-all font-bold text-brand-navy"
                      required
                    />
                  </div>
                </div>

                <div className="p-5 bg-amber-50 rounded-2xl flex gap-4 border border-amber-100">
                  <Info className="text-brand-gold shrink-0" size={20} />
                  <p className="text-xs text-brand-gold font-medium leading-relaxed">
                    Al listar sus tokens, estos quedarán bloqueados en el mercado hasta que se complete la venta o cancele la oferta.
                  </p>
                </div>

                <button 
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-5 gold-gradient text-white rounded-2xl font-bold shadow-2xl shadow-amber-500/30 hover:scale-[1.02] transition-all disabled:opacity-50 text-lg"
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
