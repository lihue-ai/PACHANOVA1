import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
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
  RefreshCw,
  MoreVertical,
  Mail,
  UserPlus,
  UserMinus,
  Gift,
  LifeBuoy,
  X,
  FileDown,
  Lock,
  Unlock,
  AlertTriangle,
  Shield,
  Building2,
  Compass
} from 'lucide-react';
import { collection, query, onSnapshot, where, orderBy, limit, doc, setDoc } from 'firebase/firestore';
import { sendPasswordResetEmail } from 'firebase/auth';
import { db, auth as clientAuth } from '../firebase';
import { UserProfile, AdminStats } from '../types';
import { formatCurrency } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

export default function AdminDashboard() {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [kycRequests, setKycRequests] = useState<UserProfile[]>([]);
  const [allUsers, setAllUsers] = useState<UserProfile[]>([]);
  const [allTickets, setAllTickets] = useState<any[]>([]);
  const [complianceLogs, setComplianceLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [diagnostics, setDiagnostics] = useState<any>(null);
  const [isDiagnosing, setIsDiagnosing] = useState(false);
  const [notification, setNotification] = useState<{ type: 'success' | 'error', message: string } | null>(null);
  const [isSweeping, setIsSweeping] = useState(false);

  // CRM Modal State
  const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);
  const [airdropAmount, setAirdropAmount] = useState(0);
  const [isUpdating, setIsUpdating] = useState(false);
  
  // Manual Investment State
  const [manualEmail, setManualEmail] = useState('');
  const [manualAmount, setManualAmount] = useState(120);
  const [manualParcelId, setManualParcelId] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const [errorCount, setErrorCount] = useState(0);
  const [lastError, setLastError] = useState<string | null>(null);

  const fetchStats = async () => {
    try {
      const res = await fetch('/api/admin/stats');
      const data = await res.json();
      if (data.error) {
        console.error("Stats Error:", data.error);
        setLastError(`Stats: ${data.error}`);
        setErrorCount(prev => prev + 1);
      } else {
        setStats(data);
      }
    } catch (err) {
      console.error("Error fetching stats:", err);
      setLastError("Error de red al obtener estadísticas");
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
        setLastError(`KYC: ${data.error || "Error desconocido"}`);
        setErrorCount(prev => prev + 1);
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

  const fetchAllTickets = async () => {
    try {
      const res = await fetch('/api/admin/tickets');
      const data = await res.json();
      if (Array.isArray(data)) {
        setAllTickets(data);
      }
    } catch (err) {
      console.error("Error fetching all tickets:", err);
    }
  };

  useEffect(() => {
    fetchStats();
    fetchKycRequests();
    fetchComplianceLogs();
    fetchAllTickets();

    // CRM Real-time Subscription
    const usersQuery = query(collection(db, 'users'), orderBy('createdAt', 'desc'));
    const unsubscribeUsers = onSnapshot(usersQuery, (snapshot) => {
      const users = snapshot.docs.map(doc => ({ uid: doc.id, ...doc.data() } as UserProfile));
      setAllUsers(users);
      // Update stats count for active investors
      setStats(prev => prev ? { ...prev, activeInvestors: snapshot.size } : prev);
    }, (error) => {
      console.error("CRM Users snapshot error:", error);
      // If snapshot fails, we still have the initial fetch or empty list
      if (error.message.includes("permission-denied")) {
        setLastError("Permiso denegado para ver lista de usuarios (CRM)");
        setErrorCount(prev => prev + 1);
      }
    });

    // Parcels Real-time Subscription
    const parcelsQuery = query(collection(db, 'parcels'), where('status', '==', 'SOLD'));
    const unsubscribeParcels = onSnapshot(parcelsQuery, (snapshot) => {
      setStats(prev => prev ? { ...prev, parcelsSold: snapshot.size } : prev);
    }, (error) => {
      console.error("Parcels snapshot error:", error);
      if (error.message.includes("permission-denied")) {
        setLastError("Permiso denegado para ver parcelas vendidas");
        setErrorCount(prev => prev + 1);
      }
    });

    const interval = setInterval(() => {
      fetchStats();
      fetchKycRequests();
      fetchComplianceLogs();
      fetchAllTickets();
    }, 60000); // Increased interval as we have real-time for key metrics

    return () => {
      clearInterval(interval);
      unsubscribeUsers();
      unsubscribeParcels();
    };
  }, []);

  const handleKycAction = async (userId: string, status: 'verified' | 'rejected') => {
    try {
      const response = await fetch(`/api/admin/manual-kyc`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, status })
      });
      if (!response.ok) throw new Error("Failed to update KYC status");
      
      // Update local state for selected user if open
      if (selectedUser && selectedUser.uid === userId) {
        setSelectedUser(prev => prev ? { ...prev, kycStatus: status } : null);
      }

      setNotification({ type: 'success', message: `KYC actualizado a ${status}` });
      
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
        fetchStats();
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
      fetchStats();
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

  const handleAirdrop = async () => {
    if (!selectedUser || airdropAmount <= 0) return;
    setIsUpdating(true);
    try {
      const res = await fetch('/api/admin/airdrop', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: selectedUser.uid, tokenAmount: airdropAmount })
      });
      const data = await res.json();
      if (data.success) {
        alert(`Airdrop exitoso: ${airdropAmount} tokens asignados.`);
        setAirdropAmount(0);
      } else {
        alert(`Error: ${data.error}`);
      }
    } catch (err) {
      console.error("Airdrop error:", err);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleChangeRole = async (newRole: 'user' | 'admin') => {
    if (!selectedUser) return;
    setIsUpdating(true);
    try {
      const userRef = doc(db, 'users', selectedUser.uid);
      await setDoc(userRef, { role: newRole }, { merge: true });
      setSelectedUser(prev => prev ? { ...prev, role: newRole } : null);
      alert(`Rol actualizado a ${newRole}`);
    } catch (err) {
      console.error("Error changing role:", err);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleResetPassword = async (email?: string) => {
    const targetEmail = email || selectedUser?.email;
    if (!targetEmail) return;
    setIsUpdating(true);
    try {
      await sendPasswordResetEmail(clientAuth, targetEmail);
      setNotification({ type: 'success', message: `Correo de reseteo enviado a ${targetEmail}` });
    } catch (err) {
      console.error("Error resetting password:", err);
      setNotification({ type: 'error', message: "Error al enviar correo de reseteo." });
    } finally {
      setIsUpdating(false);
    }
  };

  const runDiagnostics = async () => {
    setIsDiagnosing(true);
    try {
      const res = await fetch('/api/admin/diagnostics');
      const data = await res.json();
      setDiagnostics(data);
    } catch (err) {
      console.error("Diagnostics error:", err);
      setNotification({ type: 'error', message: "Error al ejecutar diagnósticos." });
    } finally {
      setIsDiagnosing(false);
    }
  };

  const handleResolveTicket = async (ticketId: string) => {
    try {
      const res = await fetch(`/api/admin/tickets/${ticketId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'resolved' })
      });
      if (res.ok) {
        setAllTickets(prev => prev.map(t => t.id === ticketId ? { ...t, status: 'resolved' } : t));
        setNotification({ type: 'success', message: "Ticket resuelto con éxito." });
      }
    } catch (err) {
      console.error("Error resolving ticket:", err);
      setNotification({ type: 'error', message: "Error al resolver el ticket." });
    }
  };

  const handleToggleAccountStatus = async () => {
    if (!selectedUser) return;
    const newStatus = selectedUser.accountStatus === 'suspended' ? 'active' : 'suspended';
    setIsUpdating(true);
    try {
      const res = await fetch(`/api/admin/users/${selectedUser.uid}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
      if (res.ok) {
        setSelectedUser(prev => prev ? { ...prev, accountStatus: newStatus } : null);
        setNotification({ type: 'success', message: `Cuenta ${newStatus === 'suspended' ? 'suspendida' : 'activada'} correctamente.` });
      }
    } catch (err) {
      console.error("Error updating account status:", err);
      setNotification({ type: 'error', message: "Error al actualizar el estado de la cuenta." });
    } finally {
      setIsUpdating(false);
    }
  };

  const exportUIFReport = () => {
    try {
      const headers = ["Nombre", "Email", "KYC", "Riesgo AML", "Balance USD", "Tokens $PACHA", "Estado de Cuenta", "Fecha Registro"];
      const rows = allUsers.map(u => [
        u.displayName || 'N/A',
        u.email,
        u.kycStatus || 'None',
        u.amlRisk || 'Low',
        u.walletBalance || 0,
        u.pachaTokens || 0,
        u.accountStatus || 'active',
        u.createdAt ? new Date(u.createdAt).toLocaleDateString() : 'N/A'
      ]);

      const csvContent = [
        headers.join(","),
        ...rows.map(e => e.join(","))
      ].join("\n");

      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.setAttribute("href", url);
      link.setAttribute("download", `Reporte_UIF_PachaNova_${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setNotification({ type: 'success', message: "Reporte UIF exportado correctamente." });
    } catch (err) {
      console.error("Error exporting CSV:", err);
      setNotification({ type: 'error', message: "Error al exportar el reporte." });
    }
  };

  const handleSweep = async () => {
    setIsSweeping(true);
    try {
      const res = await fetch('/api/treasury/sweep', { method: 'POST' });
      const data = await res.json();
      if (data.success) {
        setNotification({ type: 'success', message: data.message });
      } else {
        setNotification({ type: 'error', message: data.message || "No se pudo realizar el barrido." });
      }
    } catch (err) {
      console.error("Sweep error:", err);
      setNotification({ type: 'error', message: "Error de conexión con el servicio de tesorería." });
    } finally {
      setIsSweeping(false);
    }
  };

  const handleSeedDemo = async () => {
    if (!window.confirm("¿Estás seguro de inyectar datos de demo? Esto creará transacciones y listados ficticios para la presentación.")) return;
    setIsProcessing(true);
    try {
      const res = await fetch('/api/admin/seed-demo', { method: 'POST' });
      const data = await res.json();
      if (data.success) {
        setNotification({ type: 'success', message: data.message });
      } else {
        setNotification({ type: 'error', message: data.error || "Error al inyectar datos." });
      }
    } catch (err) {
      console.error("Seed demo error:", err);
      setNotification({ type: 'error', message: "Error de conexión con el servidor." });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-10 p-2">
      {/* Notifications */}
      <AnimatePresence>
        {notification && (
          <motion.div 
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -50 }}
            className={`fixed top-10 right-10 z-[100] p-6 rounded-2xl shadow-2xl flex items-center gap-4 border backdrop-blur-xl ${
              notification.type === 'success' ? 'bg-emerald-50/90 border-emerald-200 text-emerald-700' : 'bg-red-50/90 border-red-200 text-red-700'
            }`}
          >
            {notification.type === 'success' ? <CheckCircle2 size={24} /> : <AlertTriangle size={24} />}
            <span className="text-sm font-bold uppercase tracking-widest">{notification.message}</span>
            <button onClick={() => setNotification(null)} className="ml-6 hover:opacity-50 transition-opacity">
              <X size={20} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 bg-brand-navy rounded-2xl flex items-center justify-center text-brand-gold shadow-2xl shadow-brand-navy/20">
            <Shield size={36} />
          </div>
          <div>
            <h1 className="text-4xl font-serif font-bold text-brand-navy">Terminal de Control</h1>
            <p className="text-slate-500 font-medium mt-1">Gestión centralizada de activos y cumplimiento normativo.</p>
          </div>
        </div>
        
        {profile?.email === 'lihue@pachanova.store' && (
          <div className="flex flex-col items-end gap-2">
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-red-500 text-white px-6 py-3 rounded-2xl flex items-center gap-3 shadow-xl shadow-red-500/20"
            >
              <ShieldCheck size={20} />
              <span className="text-[10px] font-bold uppercase tracking-[0.2em]">
                Master Access Active
              </span>
            </motion.div>
            <button 
              onClick={runDiagnostics}
              disabled={isDiagnosing}
              className="text-[10px] font-bold text-slate-400 uppercase tracking-widest hover:text-brand-navy transition-all flex items-center gap-2"
            >
              {isDiagnosing ? <RefreshCw className="animate-spin" size={12} /> : <Activity size={12} />}
              Ejecutar Diagnóstico de Sistema
            </button>
          </div>
        )}
      </div>

      {/* Error Alert */}
      {errorCount > 0 && (
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-red-50 border border-red-200 p-6 rounded-2xl flex items-start gap-5 mb-10 shadow-lg shadow-red-500/5"
        >
          <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center text-red-600 shrink-0">
            <AlertTriangle size={24} />
          </div>
          <div className="flex-1">
            <h4 className="text-lg font-serif font-bold text-red-900">Se detectaron {errorCount} errores de conexión</h4>
            <p className="text-sm text-red-600 mt-1 font-medium">Último error registrado: <span className="font-mono font-bold">{lastError}</span></p>
            <div className="mt-4 flex gap-6">
              <button 
                onClick={() => {
                  setErrorCount(0);
                  setLastError(null);
                  fetchStats();
                  fetchKycRequests();
                  fetchComplianceLogs();
                  fetchAllTickets();
                }}
                className="text-xs font-bold uppercase tracking-widest text-red-700 hover:text-red-900 flex items-center gap-2 transition-colors"
              >
                <RefreshCw size={14} />
                Reintentar Conexión
              </button>
              <button 
                onClick={() => setIsDiagnosing(true)}
                className="text-xs font-bold uppercase tracking-widest text-red-700 hover:text-red-900 flex items-center gap-2 transition-colors"
              >
                <Database size={14} />
                Ver Diagnóstico Detallado
              </button>
            </div>
          </div>
        </motion.div>
      )}

      {/* Diagnostics Results */}
      <AnimatePresence>
        {diagnostics && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mb-10 overflow-hidden"
          >
            <div className="glass-card p-8 bg-slate-900 text-emerald-400 font-mono text-xs rounded-3xl shadow-2xl border border-slate-800 relative">
              <button 
                onClick={() => setDiagnostics(null)}
                className="absolute top-4 right-4 text-slate-500 hover:text-white transition-colors"
              >
                <X size={16} />
              </button>
              <h3 className="text-white font-bold mb-4 flex items-center gap-2">
                <Database size={14} />
                SYSTEM_DIAGNOSTICS_REPORT
              </h3>
              <pre className="whitespace-pre-wrap leading-relaxed">
                {JSON.stringify(diagnostics, null, 2)}
              </pre>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Treasury Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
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
          action={
            <button 
              onClick={handleSweep}
              disabled={isSweeping}
              className="mt-4 w-full flex items-center justify-center gap-3 py-3 bg-brand-navy text-white text-xs font-bold rounded-xl hover:bg-brand-navy/90 transition-all disabled:opacity-50 shadow-lg shadow-brand-navy/10"
            >
              {isSweeping ? <RefreshCw className="animate-spin" size={14} /> : <RefreshCw size={14} />}
              Ejecutar Sweep
            </button>
          }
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
      </div>

      {/* Investment Projects Management */}
      <div className="glass-card p-10 bg-white shadow-2xl border-slate-100">
        <div className="flex items-center justify-between mb-10">
          <h3 className="text-2xl font-serif font-bold text-brand-navy flex items-center gap-3">
            <Building2 className="text-brand-gold" size={28} />
            Gestión de Proyectos de Inversión
          </h3>
          <button 
            onClick={() => navigate('/explorer')}
            className="flex items-center gap-3 text-sm font-bold px-6 py-3 bg-brand-navy text-white rounded-2xl hover:bg-brand-navy/90 transition-all shadow-xl shadow-brand-navy/20"
          >
            <Compass size={18} />
            Abrir Explorador 3D
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Estado del Inventario</h4>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-slate-600">Total Parcelas</span>
                <span className="text-lg font-bold text-brand-navy">500</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-slate-600">Disponibles</span>
                <span className="text-lg font-bold text-emerald-600">{500 - (stats?.parcelsSold || 0)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-slate-600">Vendidas</span>
                <span className="text-lg font-bold text-red-500">{stats?.parcelsSold || 0}</span>
              </div>
            </div>
          </div>

          <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Métricas de Valor</h4>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-slate-600">Precio Base m²</span>
                <span className="text-lg font-bold text-brand-navy">$120.00</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-slate-600">Valor Total Proyectado</span>
                <span className="text-lg font-bold text-brand-gold">$60,000.00</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-slate-600">Rendimiento Est.</span>
                <span className="text-lg font-bold text-emerald-600">18% Anual</span>
              </div>
            </div>
          </div>

          <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Acciones Rápidas</h4>
            <div className="space-y-3">
              <button 
                onClick={handleSetupInventory}
                className="w-full py-3 bg-white border border-slate-200 text-brand-navy text-xs font-bold rounded-xl hover:bg-slate-50 transition-all flex items-center justify-center gap-2"
              >
                <RefreshCw size={14} />
                Sincronizar Inventario
              </button>
              <button 
                className="w-full py-3 bg-white border border-slate-200 text-brand-navy text-xs font-bold rounded-xl hover:bg-slate-50 transition-all flex items-center justify-center gap-2"
              >
                <PlusCircle size={14} />
                Añadir Nueva Parcela
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Global Investor Management (CRM) */}
      <div className="glass-card p-10 bg-white shadow-2xl border-slate-100">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
          <h3 className="text-2xl font-serif font-bold text-brand-navy flex items-center gap-3">
            <Users className="text-brand-gold" size={28} />
            Gestión Global de Inversores (CRM)
          </h3>
          <div className="flex flex-wrap gap-4">
            <button 
              onClick={exportUIFReport}
              className="flex items-center gap-3 text-xs font-bold px-6 py-3 bg-brand-navy text-white rounded-2xl hover:bg-brand-navy/90 transition-all shadow-xl shadow-brand-navy/20"
            >
              <FileDown size={18} />
              Exportar Reporte UIF
            </button>
            <span className="text-[10px] font-bold px-4 py-2 bg-slate-50 text-slate-400 rounded-xl border border-slate-100 flex items-center uppercase tracking-widest">
              {allUsers.length} Usuarios Totales
            </span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] border-b border-slate-50">
                <th className="pb-6 pl-2">Inversor</th>
                <th className="pb-6">Email</th>
                <th className="pb-6">Balance USD</th>
                <th className="pb-6">Tokens $PACHA</th>
                <th className="pb-6">KYC</th>
                <th className="pb-6">Registro</th>
                <th className="pb-6 text-right pr-2">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {allUsers.map((user) => (
                <tr key={user.uid} className="text-sm hover:bg-slate-50/50 transition-colors group">
                  <td className="py-6 pl-2 font-bold text-brand-navy">{user.displayName || 'N/A'}</td>
                  <td className="py-6 text-slate-500 font-medium">{user.email}</td>
                  <td className="py-6 font-mono font-bold text-brand-navy">{formatCurrency(user.walletBalance || 0)}</td>
                  <td className="py-6 font-bold text-brand-gold">{user.pachaTokens || 0}</td>
                  <td className="py-6">
                    <span className={`px-3 py-1 rounded-lg text-[10px] font-bold uppercase tracking-widest border ${
                      user.kycStatus === 'verified' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 
                      user.kycStatus === 'pending' ? 'bg-amber-50 text-brand-gold border-amber-100' : 
                      'bg-slate-50 text-slate-400 border-slate-100'
                    }`}>
                      {user.kycStatus || 'None'}
                    </span>
                  </td>
                  <td className="py-6 text-slate-400 text-[10px] font-bold uppercase tracking-tighter">
                    {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}
                  </td>
                  <td className="py-6 text-right pr-2 space-x-3">
                    <button 
                      onClick={() => handleResetPassword(user.email)}
                      disabled={isUpdating}
                      className="text-[10px] font-bold text-slate-400 hover:text-brand-navy px-3 py-1.5 rounded-xl border border-slate-100 transition-all disabled:opacity-50 uppercase tracking-widest"
                      title="Reset Password"
                    >
                      <Mail size={12} className="inline mr-2" />
                      Reset
                    </button>
                    <button 
                      onClick={() => setSelectedUser(user)}
                      className="text-[10px] font-bold text-brand-gold hover:bg-brand-gold hover:text-white px-4 py-2 rounded-xl border border-brand-gold/30 transition-all uppercase tracking-widest shadow-lg shadow-amber-500/10"
                    >
                      Administrar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Help Desk (Support Tickets) */}
      <div className="glass-card p-10 bg-white shadow-2xl border-slate-100">
        <h3 className="text-2xl font-serif font-bold text-brand-navy mb-10 flex items-center gap-3">
          <LifeBuoy className="text-brand-gold" size={28} />
          Mesa de Ayuda (Tickets de Soporte)
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] border-b border-slate-50">
                <th className="pb-6 pl-2">Inversor</th>
                <th className="pb-6">Asunto</th>
                <th className="pb-6">Estado</th>
                <th className="pb-6">Fecha</th>
                <th className="pb-6 text-right pr-2">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {allTickets.map((ticket) => (
                <tr key={ticket.id} className="text-sm hover:bg-slate-50/50 transition-colors">
                  <td className="py-6 pl-2">
                    <div className="font-bold text-brand-navy">{ticket.userEmail}</div>
                    <div className="text-[10px] text-slate-400 font-mono">{ticket.userId}</div>
                  </td>
                  <td className="py-6">
                    <div className="font-bold text-brand-navy">{ticket.subject}</div>
                    <div className="text-[10px] text-slate-400 line-clamp-1 font-medium">{ticket.message}</div>
                  </td>
                  <td className="py-6">
                    <span className={`px-3 py-1 rounded-lg text-[10px] font-bold uppercase tracking-widest border ${
                      ticket.status === 'open' ? 'bg-amber-50 text-brand-gold border-amber-100' : 'bg-emerald-50 text-emerald-700 border-emerald-100'
                    }`}>
                      {ticket.status === 'open' ? 'Abierto' : 'Resuelto'}
                    </span>
                  </td>
                  <td className="py-6 text-slate-500 text-[10px] font-bold uppercase tracking-tighter">
                    {new Date(ticket.createdAt).toLocaleDateString()}
                  </td>
                  <td className="py-6 text-right pr-2">
                    {ticket.status === 'open' && (
                      <button 
                        onClick={() => handleResolveTicket(ticket.id)}
                        className="text-[10px] font-bold text-emerald-600 hover:bg-emerald-600 hover:text-white px-4 py-2 rounded-xl border border-emerald-100 transition-all uppercase tracking-widest shadow-lg shadow-emerald-500/10"
                      >
                        Resolver
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {allTickets.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-slate-400 italic font-medium">
                    No hay tickets registrados en el sistema.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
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
                  <button 
                    onClick={async () => {
                      if (!confirm("¿Deseas asignar el rol de Administrador a lihue@pachanova.store?")) return;
                      setIsProcessing(true);
                      try {
                        const res = await fetch('/api/admin/init-admin', { method: 'POST' });
                        const data = await res.json();
                        alert(data.message || data.error);
                        window.location.reload();
                      } catch (err) {
                        alert("Error inicializando admin");
                      } finally {
                        setIsProcessing(false);
                      }
                    }}
                    disabled={isProcessing}
                    className="w-full bg-indigo-600 text-white font-bold py-2 rounded-lg hover:bg-indigo-700 transition-all flex items-center justify-center gap-2 text-sm disabled:opacity-50 shadow-lg shadow-indigo-500/20"
                  >
                    <Shield size={16} />
                    Inicializar Mi Rol Admin
                  </button>
                  <button 
                    onClick={handleSeedDemo}
                    disabled={isProcessing}
                    className="w-full bg-amber-500 text-white font-bold py-2 rounded-lg hover:bg-amber-600 transition-all flex items-center justify-center gap-2 text-sm disabled:opacity-50 shadow-lg shadow-amber-500/20"
                  >
                    <Database size={16} />
                    Inyectar Datos de Demo (Seed Market)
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

      {/* CRM Administration Modal */}
      <AnimatePresence>
        {selectedUser && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedUser(null)}
              className="absolute inset-0 bg-brand-navy/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl overflow-hidden"
            >
              <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                <div>
                  <h3 className="text-xl font-bold text-brand-navy">{selectedUser.displayName}</h3>
                  <p className="text-sm text-slate-500">{selectedUser.email}</p>
                </div>
                <button 
                  onClick={() => setSelectedUser(null)}
                  className="p-2 hover:bg-slate-200 rounded-full transition-colors"
                >
                  <X size={20} className="text-slate-500" />
                </button>
              </div>

              <div className="p-6 space-y-8">
                {/* Airdrop Section */}
                <div className="space-y-3">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                    <Gift size={14} className="text-brand-gold" />
                    Asignar Tokens (Airdrop)
                  </h4>
                  <div className="flex gap-3">
                    <input 
                      type="number" 
                      placeholder="Cantidad de Tokens" 
                      value={airdropAmount}
                      onChange={(e) => setAirdropAmount(parseFloat(e.target.value))}
                      className="flex-1 bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-sm outline-none focus:border-brand-gold"
                    />
                    <button 
                      onClick={handleAirdrop}
                      disabled={isUpdating || airdropAmount <= 0}
                      className="bg-brand-gold text-brand-navy font-bold px-4 py-2 rounded-lg hover:bg-brand-gold/90 transition-all text-sm disabled:opacity-50"
                    >
                      Ejecutar
                    </button>
                  </div>
                </div>

                {/* KYC Section */}
                <div className="space-y-3">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                    <ShieldCheck size={14} className="text-brand-gold" />
                    Estado KYC (Manual Override)
                  </h4>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => handleKycAction(selectedUser.uid, 'verified')}
                      disabled={isUpdating || selectedUser.kycStatus === 'verified'}
                      className={`flex-1 py-2 rounded-lg text-sm font-bold border transition-all flex items-center justify-center gap-2 ${
                        selectedUser.kycStatus === 'verified' 
                        ? 'bg-green-50 border-green-200 text-green-700' 
                        : 'border-slate-200 text-slate-600 hover:border-green-500 hover:text-green-500'
                      }`}
                    >
                      <CheckCircle2 size={16} />
                      Verificar
                    </button>
                    <button 
                      onClick={() => handleKycAction(selectedUser.uid, 'rejected')}
                      disabled={isUpdating || selectedUser.kycStatus === 'rejected'}
                      className={`flex-1 py-2 rounded-lg text-sm font-bold border transition-all flex items-center justify-center gap-2 ${
                        selectedUser.kycStatus === 'rejected' 
                        ? 'bg-red-50 border-red-200 text-red-700' 
                        : 'border-slate-200 text-slate-600 hover:border-red-500 hover:text-red-500'
                      }`}
                    >
                      <XCircle size={16} />
                      Rechazar
                    </button>
                  </div>
                </div>

                {/* Role Section */}
                <div className="space-y-3">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                    <ShieldCheck size={14} className="text-brand-gold" />
                    Cambiar Rol de Usuario
                  </h4>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => handleChangeRole('user')}
                      disabled={isUpdating || selectedUser.role === 'user'}
                      className={`flex-1 py-2 rounded-lg text-sm font-bold border transition-all ${
                        selectedUser.role === 'user' 
                        ? 'bg-slate-100 border-slate-200 text-slate-400' 
                        : 'border-slate-200 text-slate-600 hover:border-brand-gold hover:text-brand-gold'
                      }`}
                    >
                      <UserPlus size={16} className="inline mr-2" />
                      Usuario (Standard)
                    </button>
                    <button 
                      onClick={() => handleChangeRole('admin')}
                      disabled={isUpdating || selectedUser.role === 'admin'}
                      className={`flex-1 py-2 rounded-lg text-sm font-bold border transition-all ${
                        selectedUser.role === 'admin' 
                        ? 'bg-purple-50 border-purple-200 text-purple-700' 
                        : 'border-slate-200 text-slate-600 hover:border-purple-500 hover:text-purple-500'
                      }`}
                    >
                      <ShieldCheck size={16} className="inline mr-2" />
                      Administrador
                    </button>
                  </div>
                </div>

                {/* Security Section */}
                <div className="space-y-3">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                    <Activity size={14} className="text-brand-gold" />
                    Seguridad y Acceso
                  </h4>
                  
                  <div className="grid grid-cols-1 gap-3">
                    <button 
                      onClick={() => handleResetPassword()}
                      disabled={isUpdating}
                      className="w-full flex items-center justify-center gap-2 py-3 border border-slate-200 text-slate-600 rounded-xl text-sm font-bold hover:bg-slate-50 transition-all disabled:opacity-50"
                    >
                      <Mail size={16} />
                      Enviar Reseteo de Contraseña
                    </button>

                    <button 
                      onClick={handleToggleAccountStatus}
                      disabled={isUpdating}
                      className={`w-full flex items-center justify-center gap-2 py-3 border rounded-xl text-sm font-bold transition-all disabled:opacity-50 ${
                        selectedUser.accountStatus === 'suspended'
                        ? 'bg-green-50 border-green-200 text-green-700 hover:bg-green-100'
                        : 'bg-red-50 border-red-200 text-red-700 hover:bg-red-100'
                      }`}
                    >
                      {selectedUser.accountStatus === 'suspended' ? (
                        <>
                          <Unlock size={16} />
                          Activar Cuenta
                        </>
                      ) : (
                        <>
                          <Lock size={16} />
                          Suspender Cuenta
                        </>
                      )}
                    </button>
                  </div>

                  <p className="text-[10px] text-slate-400 text-center italic">
                    * La suspensión bloquea el acceso inmediato a la plataforma.
                  </p>
                </div>
              </div>

              <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-end">
                <button 
                  onClick={() => setSelectedUser(null)}
                  className="text-sm font-bold text-slate-500 hover:text-brand-navy px-4 py-2 transition-colors"
                >
                  Cerrar
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function StatCard({ title, value, icon: Icon, trend, color, action }: any) {
  return (
    <div className="glass-card p-8 bg-white shadow-2xl border-slate-100 flex flex-col justify-between">
      <div>
        <div className="flex justify-between items-start mb-6">
          <div className={`p-4 rounded-2xl shadow-lg ${
            color === 'gold' ? 'bg-brand-gold/10 text-brand-gold shadow-brand-gold/10' : 
            color === 'navy' ? 'bg-brand-navy/10 text-brand-navy shadow-brand-navy/10' : 
            'bg-slate-100 text-slate-600 shadow-slate-100'
          }`}>
            <Icon size={28} />
          </div>
          <span className="text-[10px] font-bold px-3 py-1 bg-emerald-50 text-emerald-600 rounded-full border border-emerald-100 uppercase tracking-widest">
            {trend}
          </span>
        </div>
        <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mb-2">{title}</h4>
        <p className="text-3xl font-serif font-bold text-brand-navy">{value}</p>
      </div>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

function ContractInfo({ label, address }: { label: string, address: string }) {
  return (
    <div className="space-y-2">
      <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{label}</div>
      <div className="flex items-center justify-between gap-3 bg-white/5 p-3 rounded-xl border border-white/10 group hover:border-brand-gold/50 transition-all">
        <code className="text-[10px] text-brand-gold truncate font-mono">{address}</code>
        <ExternalLink size={14} className="text-slate-500 shrink-0 cursor-pointer hover:text-white transition-colors" />
      </div>
    </div>
  );
}

function MintLog({ hash, amount }: { hash: string, amount: number }) {
  return (
    <div className="flex items-center justify-between p-2 hover:bg-white/5 rounded-lg transition-colors">
      <div className="flex items-center gap-3">
        <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-lg shadow-emerald-500/50" />
        <span className="text-slate-300 font-mono text-[10px]">{hash}</span>
      </div>
      <span className="font-bold text-brand-gold text-[10px]">+{amount} $PACHA</span>
    </div>
  );
}

function SyncItem({ label, status }: { label: string, status: string }) {
  return (
    <div className="flex justify-between items-center py-3 border-b border-slate-50 last:border-0">
      <span className="text-xs font-medium text-slate-500">{label}</span>
      <span className="text-emerald-600 text-[10px] font-bold uppercase tracking-widest flex items-center gap-2">
        <div className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse" />
        {status}
      </span>
    </div>
  );
}
