import React from 'react';
import { useAuth } from '../context/AuthContext';
import { formatCurrency, formatTokens } from '../lib/utils';
import { Building2, MapPin, TrendingUp, Info, FileText } from 'lucide-react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';

const assets = [
  { 
    id: 1, 
    name: 'Residencial Pacha I', 
    location: 'Medellín, Colombia', 
    tokens: 450.25, 
    value: 12500, 
    yield: '8.5%',
    image: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=400&q=80',
    txId: 'pi_3Pacha1'
  },
  { 
    id: 2, 
    name: 'Torre Nova Business', 
    location: 'Santiago, Chile', 
    tokens: 120.00, 
    value: 3200, 
    yield: '12.2%',
    image: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=400&q=80',
    txId: 'pi_3Nova2'
  },
];

export default function Portfolio() {
  const { profile } = useAuth();

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-bold text-brand-navy">Su Portafolio</h2>
          <p className="text-slate-500">Activos inmobiliarios tokenizados bajo su titularidad.</p>
        </div>
        <div className="text-right">
          <p className="text-sm text-slate-500 font-medium uppercase tracking-widest">Total Invertido</p>
          <p className="text-3xl font-bold text-brand-gold">{formatCurrency((profile?.pachaTokens || 0) * 1.15)}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {assets.map((asset, i) => (
          <motion.div
            key={asset.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="glass-card overflow-hidden group"
          >
            <div className="h-48 overflow-hidden relative">
              <img 
                src={asset.image} 
                alt={asset.name} 
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                referrerPolicy="no-referrer"
              />
              <div className="absolute top-4 right-4 bg-white/90 backdrop-blur px-3 py-1 rounded-full text-xs font-bold text-brand-navy shadow-sm">
                Rendimiento: {asset.yield}
              </div>
            </div>
            <div className="p-6">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h4 className="text-lg font-bold text-brand-navy">{asset.name}</h4>
                  <div className="flex items-center gap-1 text-slate-400 text-xs">
                    <MapPin size={12} />
                    <span>{asset.location}</span>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xs text-slate-400 font-medium">Tokens</p>
                  <p className="font-bold text-brand-navy">{formatTokens(asset.tokens)} $PACHA</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 py-4 border-y border-slate-100">
                <div>
                  <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Valor de Adquisición</p>
                  <p className="text-sm font-bold text-brand-navy">{formatCurrency(asset.value)}</p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Plusvalía Est.</p>
                  <p className="text-sm font-bold text-green-600">+15.4%</p>
                </div>
              </div>

              <div className="mt-6 flex gap-3">
                <button className="flex-1 py-2 gold-gradient text-white text-sm font-bold rounded-lg shadow-md hover:opacity-90 transition-all">
                  Invertir Más
                </button>
                <Link 
                  to={`/certificate/${asset.txId}`}
                  className="px-3 py-2 bg-brand-navy/5 text-brand-navy rounded-lg hover:bg-brand-navy/10 transition-all flex items-center justify-center"
                  title="Ver Certificado"
                >
                  <FileText size={18} />
                </Link>
                <button className="px-3 py-2 bg-slate-100 text-slate-600 rounded-lg hover:bg-slate-200 transition-all">
                  <Info size={18} />
                </button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
