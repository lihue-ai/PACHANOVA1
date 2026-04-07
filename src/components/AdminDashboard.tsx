import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  TrendingUp, 
  Users, 
  ShieldCheck, 
  Activity, 
  ExternalLink, 
  CheckCircle2, 
  XCircle, 
  Database, 
  Cpu,
  Wallet,
  CreditCard,
  Settings,
  PlusCircle,
  RefreshCw
} from 'lucide-react';
import { collection, query, onSnapshot, where, orderBy, limit } from 'firebase/firestore';
import { db } from '../firebase';
import { UserProfile, AdminStats } from '../types';
import { formatCurrency } from '../lib/utils';
import { motion } from 'motion/react';

export default function AdminDashboard() {
  const { profile } = useAuth();
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [kycRequests, setKycRequests] = useState<UserProfile[]>([]);
  const [complianceLogs, setComplianceLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Manual Investment State
  const [manualEmail, setManualEmail] = useState('');
  const [manualAmount, setManualAmount] = useState(120);
  const [manualParcelId, setManualParcelId] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await fetch('/api/admin/stats');
        const data = await res.json();
        if (data.error) {
          console.error("Stats Error:", data.error);
        } else {
          setStats(data);
        }
      } catch (err) {
        console.error("Error fetching stats:", err);
      }
    };

    const fetchKycRequests = async () => {
      try {
        const res = await fetch('/api/admin/kyc-requests');
        const data = await res.json();
        if (Array.isArray(data)) {
          setKycRequests(data);
        } else {
          console.error("KYC Requests Error:", data.error || "Unknown error");
          setKycRequests([]);
        }
      } catch (err) {
        console.error("Error fetching KYC requests:", err);
      }
    };

    const fetchComplianceLogs = async () => {
      try {
        const res = await fetch('/api/admin/compliance-logs');
        const data = await res.json();
        if (Array.isArray(data)) {
          setComplianceLogs(data);
        }
      } catch (err) {
        console.error("Error fetching compliance logs:", err);
      }
    };

    fetchStats();
    fetchKycRequests();
    fetchComplianceLogs();

    const interval = setInterval(() => {
      fetchStats();
      fetchKycRequests();
      fetchComplianceLogs();
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  const handleKycAction = async (userId: string, status: 'verified' | 'rejected') => {
    try {
      const response = await fetch(`/api/admin/manual-kyc`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, status })
      });
      if (!response.ok) throw new Error("Failed to update KYC status");
      // Refresh list
      const res = await fetch('/api/admin/kyc-requests');
      const data = await res.json();
      if (Array.isArray(data)) setKycRequests(data);
    } catch (error) {
      console.error("Error updating KYC:", error);
    }
  };

  const handleManualInvestment = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);
    try {
      const res = await fetch('/api/admin/manual-investment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          email: manualEmail, 
          amount: manualAmount, 
          parcelId: manualParcelId 
        })
      });
      const data = await res.json();
      if (data.success) {
        alert(`Inversión registrada con éxito. Tokens emitidos: ${data.tokens}. Hash: ${data.txHash}`);
        setManualEmail('');
        setManualAmount(120);
        setManualParcelId('');
      } else {
        alert(`Error: ${data.error}`);
      }
    } catch (err) {
      console.error("Manual investment error:", err);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSetupInventory = async () => {
    if (!confirm("¿Inicializar inventario de 500 parcelas?")) return;
    setIsProcessing(true);
    try {
      const res = await fetch('/api/admin/setup-inventory', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ count: 500 })
      });
      const data = await res.json();
      alert(data.message || "Inventario inicializado");
    } catch (err) {
      console.error("Setup inventory error:", err);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCreateGenesisTestUser = async () => {
    setIsProcessing(true);
    try {
      const response = await fetch('/api/admin/test-genesis-user', { method: 'POST' });
      const data = await response.json();
      if (data.success) {
        alert("Usuario VIP (vip@pachanova.store) creado con éxito. Ahora puedes aprobar su KYC y registrar su inversión.");
        // Refresh KYC requests
        const res = await fetch('/api/admin/kyc-requests');
        const kycData = await res.json();
        if (Array.isArray(kycData)) setKycRequests(kycData);
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCreateBuyerTestUser = async () => {
    setIsProcessing(true);
    try {
      const response = await fetch('/api/admin/test-buyer-user', { method: 'POST' });
      const data = await response.json();
      if (data.success) {
        alert("Usuario Comprador (buyer@pachanova.store) creado con éxito.");
      }
    } catch (error) {
      console.error("Buyer Test User Error:", error);
    } finally {
      setIsProcessing(false);
    }
  };

  if (profile?.role !== 'admin') {
    return (
      <div className="p-8 text-center">
        <ShieldCheck className="mx-auto text-red-500 mb-4" size={48} />
        <h2 className="text-2xl font-bold text-brand-navy">Acceso Restringido</h2>
        <p className="text-slate-500">Solo administradores autorizados pueden acceder a esta sección.</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Master Access Warning */}
      {profile?.email === 'lihue@pachanova.store' && (
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-red-500/10 border border-red-500/20 p-4 rounded-xl flex items-center gap-3 text-red-500"
        >
          <ShieldCheck size={20} />
          <span className="text-xs font-bold uppercase tracking-widest">
            ENTORNO DE ADMINISTRACIÓN: MODO DE CONTROL MANUAL ACTIVO (MASTER ACCESS)
          </span>
        </motion.div>
      )}

      {/* Treasury Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Recaudación Total" 
          value={formatCurrency(stats?.totalRaised || 0)} 
          icon={TrendingUp} 
          trend="+12.5%" 
          color="gold"
        />
        <StatCard 
          title="Saldo Mercury Bank" 
          value={formatCurrency(stats?.mercuryBalance || 0)} 
          icon={Wallet} 
          trend="Real-time" 
          color="navy"
        />
        <StatCard 
          title="Parcelas Vendidas" 
          value={stats?.parcelsSold?.toString() || "0"} 
          icon={Database} 
          trend="Operational" 
          color="slate"
        />
        <StatCard 
          title="Inversores Activos" 
          value={stats?.activeInvestors?.toString() || "0"} 
          icon={Users} 
          trend="Growth" 
          color="gold"
        />
        <StatCard 
          title="Plusvalía Realizada" 
          value={formatCurrency(stats?.totalRealizedGain || 0)} 
          icon={TrendingUp} 
          trend="Community" 
          color="gold"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* KYC Management */}
        <div className="lg:col-span-2 space-y-8">
          <div className="glass-card p-6 bg-white shadow-xl border-slate-100">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold text-brand-navy flex items-center gap-2">
                <ShieldCheck className="text-brand-gold" size={20} />
                Solicitudes de Inversor (KYC/AML)
              </h3>
              <span className="text-xs font-bold px-2 py-1 bg-brand-gold/10 text-brand-gold rounded">
                {kycRequests.length} Pendientes
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="text-xs font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100">
                    <th className="pb-4">Inversor</th>
                    <th className="pb-4">Riesgo AML</th>
                    <th className="pb-4">Fuentes Grounding</th>
                    <th className="pb-4 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {kycRequests.map((req) => (
                    <tr key={req.uid} className="text-sm">
                      <td className="py-4">
                        <div className="font-bold text-brand-navy">{req.displayName}</div>
                        <div className="text-xs text-slate-400">{req.email}</div>
                      </td>
                      <td className="py-4">
                        <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase ${
                          req.amlRiskLevel === 'low' ? 'bg-green-100 text-green-700' : 
                          req.amlRiskLevel === 'medium' ? 'bg-yellow-100 text-yellow-700' : 
                          'bg-red-100 text-red-700'
                        }`}>
                          {req.amlRiskLevel || 'Pending'}
                        </span>
                      </td>
                      <td className="py-4">
                        <button className="text-brand-gold hover:underline flex items-center gap-1 text-xs">
                          <ExternalLink size={12} />
                          Ver Reporte
                        </button>
                      </td>
                      <td className="py-4 text-right space-x-2">
                        <button 
                          onClick={() => handleKycAction(req.uid, 'verified')}
                          className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                          title="Aprobar"
                        >
                          <CheckCircle2 size={18} />
                        </button>
                        <button 
                          onClick={() => handleKycAction(req.uid, 'rejected')}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Rechazar"
                        >
                          <XCircle size={18} />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {kycRequests.length === 0 && (
                    <tr>
                      <td colSpan={4} className="py-8 text-center text-slate-400 italic">
                        No hay solicitudes pendientes.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Manual Operations Section */}
          <div className="glass-card p-6 bg-white shadow-xl border-slate-100">
            <h3 className="text-lg font-bold text-brand-navy mb-6 flex items-center gap-2">
              <Settings className="text-brand-gold" size={20} />
              Operaciones Manuales (Manual Override)
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Offline Investment Form */}
              <form onSubmit={handleManualInvestment} className="space-y-4">
                <h4 className="text-sm font-bold text-slate-400 uppercase">Registro de Inversión Offline</h4>
                <div className="space-y-3">
                  <input 
                    type="email" 
                    placeholder="Email del Usuario" 
                    value={manualEmail}
                    onChange={(e) => setManualEmail(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-sm outline-none focus:border-brand-gold"
                    required
                  />
                  <div className="flex gap-3">
                    <div className="relative flex-1">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs">$</span>
                      <input 
                        type="number" 
                        placeholder="Monto USD" 
                        value={manualAmount}
                        onChange={(e) => setManualAmount(parseFloat(e.target.value))}
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 pl-6 pr-3 text-sm outline-none focus:border-brand-gold"
                        required
                      />
                    </div>
                    <input 
                      type="text" 
                      placeholder="ID Parcela (SB-XXXXX)" 
                      value={manualParcelId}
                      onChange={(e) => setManualParcelId(e.target.value)}
                      className="flex-1 bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-sm outline-none focus:border-brand-gold"
                    />
                  </div>
                  <div className="text-[10px] text-slate-400 flex justify-between px-1">
                    <span>Precio Est: {manualAmount >= 30000 ? '$84/m² (Génesis)' : '$120/m²'}</span>
                    <span>Tokens Est: {Math.floor(manualAmount / (manualAmount >= 30000 ? 84 : 120))} $PACHA</span>
                  </div>
                  <button 
                    type="submit"
                    disabled={isProcessing}
                    className="w-full bg-brand-navy text-white font-bold py-2 rounded-lg hover:bg-brand-navy/90 transition-all flex items-center justify-center gap-2 text-sm"
                  >
                    {isProcessing ? <RefreshCw className="animate-spin" size={16} /> : <PlusCircle size={16} />}
                    Registrar y Emitir Tokens
                  </button>
                </div>
              </form>

              {/* System Actions */}
              <div className="space-y-4">
                <h4 className="text-sm font-bold text-slate-400 uppercase">Acciones de Sistema</h4>
                <div className="space-y-3">
                  <button 
                    onClick={handleCreateGenesisTestUser}
                    disabled={isProcessing}
                    className="w-full bg-indigo-600 text-white font-bold py-2 rounded-lg hover:bg-indigo-700 transition-all flex items-center justify-center gap-2 text-sm disabled:opacity-50"
                  >
                    <Users size={16} />
                    Simular Inversor Génesis
                  </button>
                  <button 
                    onClick={handleCreateBuyerTestUser}
                    disabled={isProcessing}
                    className="w-full bg-emerald-600 text-white font-bold py-2 rounded-lg hover:bg-emerald-700 transition-all flex items-center justify-center gap-2 text-sm disabled:opacity-50"
                  >
                    <Users size={16} />
                    Simular Comprador Secundario
                  </button>
                  <button 
                    onClick={handleSetupInventory}
                    disabled={isProcessing}
                    className="w-full border border-brand-gold text-brand-gold font-bold py-2 rounded-lg hover:bg-brand-gold/5 transition-all flex items-center justify-center gap-2 text-sm disabled:opacity-50"
                  >
                    <Database size={16} />
                    Inicializar Inventario (500 parcelas)
                  </button>
                  <p className="text-[10px] text-slate-400 italic">
                    * Esta acción crea parcelas SB-00001 a SB-00500 en Firestore con estado "available".
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Compliance Audit Log */}
          <div className="glass-card p-6 bg-white shadow-xl border-slate-100 mt-8">
            <h3 className="text-lg font-bold text-brand-navy mb-6 flex items-center gap-2">
              <ShieldCheck className="text-brand-gold" size={20} />
              Auditoría de Cumplimiento (Compliance Log)
            </h3>
            <div className="space-y-4">
              {complianceLogs.length === 0 ? (
                <p className="text-sm text-slate-400 italic">No hay registros de cumplimiento recientes.</p>
              ) : (
                complianceLogs.map((log) => (
                  <div key={log.id} className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                    <div className="flex justify-between items-start mb-1">
                      <span className="text-xs font-bold text-brand-gold uppercase tracking-wider">{log.event}</span>
                      <span className="text-[10px] text-slate-400">{new Date(log.timestamp).toLocaleString()}</span>
                    </div>
                    <p className="text-sm text-brand-navy font-medium">{log.description}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Blockchain Status */}
        <div className="space-y-6">
          <div className="glass-card p-6 bg-brand-navy text-white shadow-xl border-white/10">
            <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
              <Cpu className="text-brand-gold" size={20} />
              Estado Blockchain (Polygon)
            </h3>
            
            <div className="space-y-4">
              <ContractInfo 
                label="Identity Registry" 
                address={process.env.IDENTITY_REGISTRY_ADDRESS || "0x...4438f44e"} 
              />
              <ContractInfo 
                label="PachaToken (ERC-3643)" 
                address={process.env.PACHA_TOKEN_ADDRESS || "0x...1234abcd"} 
              />
              
              <div className="pt-4 border-t border-white/10">
                <div className="flex justify-between items-center mb-4">
                  <span className="text-xs font-bold text-slate-400 uppercase">Últimos Mints</span>
                  <Activity size={14} className="text-brand-gold animate-pulse" />
                </div>
                <div className="space-y-3">
                  <MintLog hash="0x742d...f44e" amount={120} />
                  <MintLog hash="0x1234...abcd" amount={84} />
                </div>
              </div>
            </div>
          </div>

          <div className="glass-card p-6 bg-white shadow-xl border-slate-100">
            <h3 className="text-sm font-bold text-brand-navy mb-4 flex items-center gap-2">
              <Database size={16} className="text-brand-gold" />
              Sincronización de Datos
            </h3>
            <div className="space-y-2">
              <SyncItem label="Firestore Indexing" status="Active" />
              <SyncItem label="Stripe Webhooks" status="Healthy" />
              <SyncItem label="Mercury API" status="Connected" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon: Icon, trend, color }: any) {
  return (
    <div className="glass-card p-6 bg-white shadow-xl border-slate-100">
      <div className="flex justify-between items-start mb-4">
        <div className={`p-3 rounded-xl ${
          color === 'gold' ? 'bg-brand-gold/10 text-brand-gold' : 
          color === 'navy' ? 'bg-brand-navy/10 text-brand-navy' : 
          'bg-slate-100 text-slate-600'
        }`}>
          <Icon size={24} />
        </div>
        <span className="text-[10px] font-bold px-2 py-1 bg-green-100 text-green-700 rounded uppercase">
          {trend}
        </span>
      </div>
      <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">{title}</h4>
      <p className="text-2xl font-bold text-brand-navy">{value}</p>
    </div>
  );
}

function ContractInfo({ label, address }: { label: string, address: string }) {
  return (
    <div className="space-y-1">
      <div className="text-[10px] font-bold text-slate-400 uppercase">{label}</div>
      <div className="flex items-center justify-between gap-2 bg-white/5 p-2 rounded border border-white/10">
        <code className="text-[10px] text-brand-gold truncate">{address}</code>
        <ExternalLink size={12} className="text-slate-500 shrink-0 cursor-pointer hover:text-white" />
      </div>
    </div>
  );
}

function MintLog({ hash, amount }: { hash: string, amount: number }) {
  return (
    <div className="flex items-center justify-between text-[10px]">
      <div className="flex items-center gap-2">
        <div className="w-1.5 h-1.5 rounded-full bg-green-500" />
        <span className="text-slate-300 font-mono">{hash}</span>
      </div>
      <span className="font-bold text-brand-gold">+{amount} $PACHA</span>
    </div>
  );
}

function SyncItem({ label, status }: { label: string, status: string }) {
  return (
    <div className="flex justify-between items-center text-xs">
      <span className="text-slate-500">{label}</span>
      <span className="text-green-600 font-bold flex items-center gap-1">
        <div className="w-1 h-1 rounded-full bg-green-600" />
        {status}
      </span>
    </div>
  );
}
