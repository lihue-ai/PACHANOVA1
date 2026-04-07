import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { formatCurrency, formatTokens } from '../lib/utils';
import { Building2, MapPin, TrendingUp, Info, FileText, RefreshCw } from 'lucide-react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';

export default function Portfolio() {
  const { profile } = useAuth();
  const [userAssets, setUserAssets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!profile?.uid) return;

    const q = query(collection(db, 'parcels'), where('ownerId', '==', profile.uid));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const assets = snapshot.docs.map(doc => ({
        id: doc.id,
        name: `Parcela ${doc.id}`,
        location: 'PachaNova Estate, Perú',
        tokens: 1, // Each parcel in this demo is 1 token for simplicity
        value: doc.data().price || 120,
        yield: '18%',
        image: `https://picsum.photos/seed/${doc.id}/800/600`,
        txId: doc.id
      }));
      setUserAssets(assets);
      setLoading(false);
    }, (error) => {
      console.error("Portfolio snapshot error:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [profile?.uid]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <RefreshCw className="animate-spin text-brand-gold" size={32} />
      </div>
    );
  }

  return (
    <div className="space-y-10 p-2">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h2 className="text-4xl font-serif font-bold text-brand-navy">Su Portafolio</h2>
          <p className="text-slate-500 font-medium">Activos inmobiliarios tokenizados bajo su titularidad legal.</p>
        </div>
        <div className="bg-white p-6 rounded-3xl shadow-xl border border-slate-50 text-right min-w-[240px]">
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-[0.2em] mb-1">Valor Total Estimado</p>
          <p className="text-4xl font-serif font-bold text-brand-gold">{formatCurrency((profile?.pachaTokens || 0) * 1.15)}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        {userAssets.length === 0 ? (
          <div className="col-span-full py-20 text-center glass-card bg-white border-slate-100">
            <Building2 className="mx-auto text-slate-200 mb-4" size={64} />
            <h3 className="text-xl font-serif font-bold text-brand-navy">Aún no posee activos</h3>
            <p className="text-slate-500 mt-2">Explore el mercado para comenzar su portafolio de inversión.</p>
            <Link to="/explorer" className="inline-block mt-6 px-8 py-3 gold-gradient text-white font-bold rounded-xl shadow-lg">
              Explorar Proyectos
            </Link>
          </div>
        ) : (
          userAssets.map((asset, i) => (
            <motion.div
              key={asset.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="glass-card overflow-hidden group bg-white shadow-2xl border-slate-100 rounded-[2rem]"
            >
            <div className="h-64 overflow-hidden relative">
              <img 
                src={asset.image} 
                alt={asset.name} 
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-brand-navy/60 to-transparent" />
              <div className="absolute top-6 right-6 bg-white/95 backdrop-blur px-4 py-2 rounded-2xl text-[10px] font-bold text-brand-navy shadow-xl border border-white/20 uppercase tracking-widest">
                Rendimiento: {asset.yield}
              </div>
              <div className="absolute bottom-6 left-6 text-white">
                <h4 className="text-2xl font-serif font-bold">{asset.name}</h4>
                <div className="flex items-center gap-2 text-white/80 text-xs font-medium mt-1">
                  <MapPin size={14} className="text-brand-gold" />
                  <span>{asset.location}</span>
                </div>
              </div>
            </div>
            <div className="p-8">
              <div className="grid grid-cols-2 gap-8 py-6 border-b border-slate-50">
                <div className="space-y-1">
                  <p className="text-[10px] text-slate-400 uppercase font-bold tracking-widest">Tokens en Propiedad</p>
                  <p className="text-xl font-bold text-brand-navy">{formatTokens(asset.tokens)} $PACHA</p>
                </div>
                <div className="text-right space-y-1">
                  <p className="text-[10px] text-slate-400 uppercase font-bold tracking-widest">Plusvalía Est.</p>
                  <p className="text-xl font-bold text-emerald-600">+15.4%</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-8 py-6">
                <div className="space-y-1">
                  <p className="text-[10px] text-slate-400 uppercase font-bold tracking-widest">Valor de Adquisición</p>
                  <p className="text-lg font-bold text-brand-navy">{formatCurrency(asset.value)}</p>
                </div>
                <div className="text-right space-y-1">
                  <p className="text-[10px] text-slate-400 uppercase font-bold tracking-widest">ID de Transacción</p>
                  <p className="text-xs font-mono text-slate-400 truncate">{asset.txId}</p>
                </div>
              </div>

              <div className="mt-8 flex gap-4">
                <button className="flex-1 py-4 bg-brand-navy text-white text-xs font-bold rounded-2xl shadow-xl shadow-brand-navy/20 hover:scale-[1.02] active:scale-[0.98] transition-all">
                  Invertir Más
                </button>
                <Link 
                  to={`/certificate/${asset.txId}`}
                  className="w-14 h-14 bg-slate-50 text-brand-navy rounded-2xl hover:bg-slate-100 transition-all flex items-center justify-center shadow-inner border border-slate-100"
                  title="Ver Certificado Legal"
                >
                  <FileText size={20} />
                </Link>
                <button className="w-14 h-14 bg-slate-50 text-slate-600 rounded-2xl hover:bg-slate-100 transition-all flex items-center justify-center shadow-inner border border-slate-100">
                  <Info size={20} />
                </button>
              </div>
            </div>
          </motion.div>
          ))
        )}
      </div>
    </div>
  );
}
