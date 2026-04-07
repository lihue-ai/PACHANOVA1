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
import { Link } from 'react-router-dom';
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

  const handleInvest = async () => {
    try {
      const response = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          userId: profile?.uid, 
          tokenCount: 10 // Default purchase for demo
        }),
      });
      const data = await response.json();
      if (data.url) {
        window.location.href = data.url;
      } else {
        alert("Error al iniciar el pago: " + (data.error || "Desconocido"));
      }
    } catch (error) {
      console.error("Checkout Error:", error);
    }
  };

  return (
    <div className="space-y-8">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.1 }}
            className="glass-card p-6 flex items-center gap-4 relative overflow-hidden group"
          >
            <div className={cn("p-3 rounded-xl bg-slate-50", stat.color)}>
              <stat.icon size={24} />
            </div>
            <div>
              <p className="text-sm text-slate-500 font-medium">{stat.label}</p>
              <p className="text-2xl font-bold text-brand-navy">{stat.value}</p>
            </div>
            {stat.label === 'Tokens $PACHA' && (
              <button 
                onClick={handleInvest}
                className="absolute right-4 top-1/2 -translate-y-1/2 bg-brand-gold text-white px-3 py-1 rounded-lg text-xs font-bold shadow-lg hover:bg-brand-gold-light transition-all opacity-0 group-hover:opacity-100"
              >
                Invertir
              </button>
            )}
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* IRR Projection Chart */}
        <div className="lg:col-span-2 glass-card p-8 min-h-[400px] flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="text-lg font-bold text-brand-navy">Proyección de Plusvalía (TIR 37.5%)</h3>
              <p className="text-xs text-slate-500">Crecimiento proyectado del valor del token a 5 años.</p>
            </div>
            <div className="flex items-center gap-2 bg-brand-gold/10 text-brand-gold px-3 py-1 rounded-full text-xs font-bold">
              <TrendingUp size={14} />
              TIR Objetivo: 37.5%
            </div>
          </div>
          
          <div className="flex-1 h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={irrData}>
                <defs>
                  <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#B59410" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#B59410" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis 
                  dataKey="year" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fill: '#94a3b8' }}
                  dy={10}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fill: '#94a3b8' }}
                  tickFormatter={(val) => `$${val}`}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#fff', 
                    borderRadius: '12px', 
                    border: 'none', 
                    boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' 
                  }}
                  formatter={(value: number) => [`$${value.toFixed(2)}`, 'Valor Token']}
                />
                <Area 
                  type="monotone" 
                  dataKey="value" 
                  stroke="#B59410" 
                  strokeWidth={3}
                  fillOpacity={1} 
                  fill="url(#colorValue)" 
                />
                <ReferenceLine y={120} stroke="#94a3b8" strokeDasharray="3 3" label={{ value: 'Precio Inicial', position: 'right', fill: '#94a3b8', fontSize: 10 }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-6 p-4 bg-slate-50 rounded-xl flex items-start gap-3">
            <Info className="text-brand-navy mt-1" size={16} />
            <p className="text-[11px] text-slate-500 leading-relaxed">
              La Tasa Interna de Retorno (TIR) proyectada del 37.5% se basa en la revalorización del suelo en San Bartolo y el desarrollo de infraestructura eco-sostenible. 
              Fórmula aplicada: <span className="font-mono font-bold text-brand-navy">TIR = (Vf/Vi)^(1/n) - 1</span>. 
              Resultados pasados no garantizan rendimientos futuros.
            </p>
          </div>
        </div>

        {/* Recent Transactions */}
        <div className="glass-card p-8">
          <h3 className="text-lg font-bold text-brand-navy mb-6">Transacciones Recientes</h3>
          <div className="space-y-6">
            {transactions.map((tx, i) => (
              <div key={tx.id} className="flex items-center gap-4">
                <div className={cn(
                  "p-2 rounded-full",
                  tx.type === 'dividend' ? "bg-green-100 text-green-600" : "bg-blue-100 text-blue-600"
                )}>
                  {tx.type === 'dividend' ? <ArrowUpRight size={16} /> : <ArrowDownRight size={16} />}
                </div>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-brand-navy">
                    {tx.type === 'dividend' ? 'Dividendo Recibido' : 'Compra de Tokens'}
                  </p>
                  <p className="text-xs text-slate-400">
                    {new Date(tx.timestamp).toLocaleDateString()}
                  </p>
                </div>
                <div className="text-right">
                  <p className={cn(
                    "text-sm font-bold",
                    tx.type === 'dividend' ? "text-green-600" : "text-brand-navy"
                  )}>
                    {tx.type === 'dividend' ? '+' : '-'}{formatCurrency(tx.amount)}
                  </p>
                  <p className="text-[10px] text-slate-400 uppercase tracking-wider">Completado</p>
                </div>
              </div>
            ))}
            {transactions.length === 0 && (
              <div className="py-8 text-center text-slate-400 italic text-sm">
                No hay transacciones registradas.
              </div>
            )}
          </div>
          <button className="w-full mt-8 py-2 text-sm font-semibold text-brand-gold hover:text-brand-gold-light transition-colors">
            Ver todo el historial
          </button>
        </div>
      </div>
    </div>
  );
}


