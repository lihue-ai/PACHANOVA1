import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { formatCurrency, formatTokens, cn } from '../lib/utils';
import { 
  TrendingUp, 
  Wallet, 
  PieChart, 
  ArrowUpRight, 
  ArrowDownRight,
  Clock,
  Info
} from 'lucide-react';
import { motion } from 'motion/react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  ReferenceLine
} from 'recharts';
import { collection, query, orderBy, limit, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';

const irrData = [
  { year: 'Año 0', value: 120 },
  { year: 'Año 1', value: 135 },
  { year: 'Año 2', value: 152 },
  { year: 'Año 3', value: 171 },
  { year: 'Año 4', value: 193 },
  { year: 'Año 5', value: 220 },
];

export default function Dashboard() {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const [transactions, setTransactions] = useState<any[]>([]);

  useEffect(() => {
    if (!profile?.uid) return;

    const q = query(
      collection(db, 'users', profile.uid, 'transactions'),
      orderBy('timestamp', 'desc'),
      limit(5)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const txs = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setTransactions(txs);
    }, (error) => {
      console.error("Transactions snapshot error:", error);
    });

    return () => unsubscribe();
  }, [profile?.uid]);

  const stats = [
    { label: 'Saldo Billetera', value: formatCurrency(profile?.walletBalance || 0), icon: Wallet, color: 'text-blue-600' },
    { label: 'Tokens $PACHA', value: formatTokens(profile?.pachaTokens || 0), icon: PieChart, color: 'text-brand-gold' },
    { label: 'Última Cotización', value: '$135.00', icon: TrendingUp, color: 'text-emerald-600' },
    { label: 'Valor Estimado', value: formatCurrency((profile?.pachaTokens || 0) * 135), icon: TrendingUp, color: 'text-green-600' },
  ];

  const handleInvest = () => {
    navigate('/explorer');
  };

  const handleViewHistory = () => {
    navigate('/portfolio');
  };

  return (
    <div className="space-y-10">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="glass-card p-8 flex flex-col gap-4 relative overflow-hidden group hover:shadow-xl transition-all duration-500"
          >
            <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center bg-slate-50", stat.color)}>
              <stat.icon size={24} />
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mb-1">{stat.label}</p>
              <p className="text-3xl font-serif font-bold text-brand-navy">{stat.value}</p>
            </div>
            {stat.label === 'Tokens $PACHA' && (
              <button 
                onClick={handleInvest}
                className="mt-4 w-full py-2.5 gold-gradient text-white rounded-xl text-xs font-bold shadow-lg shadow-amber-500/20 hover:scale-[1.02] transition-all"
              >
                Adquirir Más
              </button>
            )}
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* IRR Projection Chart */}
        <div className="lg:col-span-2 glass-card p-10 min-h-[450px] flex flex-col">
          <div className="flex justify-between items-start mb-10">
            <div>
              <h3 className="text-2xl font-serif font-bold text-brand-navy">Proyección de Plusvalía</h3>
              <p className="text-sm text-slate-500 font-medium mt-1">Crecimiento proyectado del valor del token Genesis 100.</p>
            </div>
            <div className="flex items-center gap-2 bg-amber-50 text-brand-gold px-4 py-2 rounded-2xl text-xs font-bold border border-amber-100">
              <TrendingUp size={16} />
              TIR Objetivo: 37.5%
            </div>
          </div>
          
          <div className="flex-1 h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={irrData}>
                <defs>
                  <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#B59410" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#B59410" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f8fafc" />
                <XAxis 
                  dataKey="year" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fill: '#94a3b8', fontWeight: 600 }}
                  dy={15}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fill: '#94a3b8', fontWeight: 600 }}
                  tickFormatter={(val) => `$${val}`}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#fff', 
                    borderRadius: '16px', 
                    border: '1px solid #f1f5f9', 
                    boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)',
                    padding: '12px'
                  }}
                  itemStyle={{ fontWeight: 700, fontSize: '12px' }}
                  labelStyle={{ fontWeight: 800, color: '#0F172A', marginBottom: '4px' }}
                  formatter={(value: number) => [`$${value.toFixed(2)}`, 'Valor Token']}
                />
                <Area 
                  type="monotone" 
                  dataKey="value" 
                  stroke="#B59410" 
                  strokeWidth={4}
                  fillOpacity={1} 
                  fill="url(#colorValue)" 
                />
                <ReferenceLine y={120} stroke="#cbd5e1" strokeDasharray="5 5" label={{ value: 'Precio Inicial', position: 'right', fill: '#94a3b8', fontSize: 10, fontWeight: 700 }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-10 p-5 bg-slate-50 rounded-2xl flex items-start gap-4 border border-slate-100">
            <Info className="text-brand-navy mt-1 shrink-0" size={18} />
            <p className="text-xs text-slate-500 leading-relaxed font-medium">
              La Tasa Interna de Retorno (TIR) proyectada del 37.5% se basa en la revalorización del suelo en San Bartolo y el desarrollo de infraestructura eco-sostenible. 
              Fórmula aplicada: <span className="font-mono font-bold text-brand-navy">TIR = (Vf/Vi)^(1/n) - 1</span>. 
              Resultados pasados no garantizan rendimientos futuros.
            </p>
          </div>
        </div>

        {/* Recent Transactions */}
        <div className="glass-card p-10 flex flex-col">
          <h3 className="text-xl font-serif font-bold text-brand-navy mb-8">Transacciones</h3>
          <div className="space-y-8 flex-1">
            {transactions.map((tx, i) => (
              <div key={tx.id} className="flex items-center gap-5">
                <div className={cn(
                  "w-10 h-10 rounded-xl flex items-center justify-center",
                  tx.type === 'dividend' ? "bg-emerald-50 text-emerald-600" : "bg-blue-50 text-blue-600"
                )}>
                  {tx.type === 'dividend' ? <ArrowUpRight size={20} /> : <ArrowDownRight size={20} />}
                </div>
                <div className="flex-1">
                  <p className="text-sm font-bold text-brand-navy">
                    {tx.type === 'dividend' ? 'Dividendo Recibido' : 'Compra de Tokens'}
                  </p>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-0.5">
                    {new Date(tx.timestamp).toLocaleDateString()}
                  </p>
                </div>
                <div className="text-right">
                  <p className={cn(
                    "text-sm font-bold",
                    tx.type === 'dividend' ? "text-emerald-600" : "text-brand-navy"
                  )}>
                    {tx.type === 'dividend' ? '+' : '-'}{formatCurrency(tx.amount)}
                  </p>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tighter">Completado</p>
                </div>
              </div>
            ))}
            {transactions.length === 0 && (
              <div className="py-12 text-center">
                <Clock className="mx-auto text-slate-200 mb-4" size={48} />
                <p className="text-slate-400 italic text-sm font-medium">No hay transacciones registradas.</p>
              </div>
            )}
          </div>
          <button 
            onClick={handleViewHistory}
            className="w-full mt-10 py-3 text-xs font-bold text-brand-gold uppercase tracking-widest hover:bg-amber-50 rounded-xl transition-all border border-transparent hover:border-amber-100"
          >
            Ver Historial Completo
          </button>
        </div>
      </div>
    </div>
  );
}


