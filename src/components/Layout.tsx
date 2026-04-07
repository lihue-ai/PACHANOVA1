import React from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  LayoutDashboard, 
  Briefcase, 
  RefreshCcw, 
  UserCheck, 
  Settings, 
  LogOut,
  TrendingUp,
  Wallet,
  Building2,
  Map,
  ShieldAlert,
  LifeBuoy,
  Lock
} from 'lucide-react';
import { Link, useLocation, Navigate } from 'react-router-dom';
import { cn } from '../lib/utils';
import { motion } from 'motion/react';

const navItems = [
  { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' },
  { icon: Map, label: 'Explorador 3D', path: '/explorer' },
  { icon: Briefcase, label: 'Portafolio', path: '/portfolio' },
  { icon: RefreshCcw, label: 'Mercado Secundario', path: '/secondary-market' },
  { icon: UserCheck, label: 'Validación KYC', path: '/kyc' },
  { icon: LifeBuoy, label: 'Soporte', path: '/support' },
  { icon: Settings, label: 'Configuración', path: '/settings' },
];

const adminNavItem = { icon: ShieldAlert, label: 'Admin Panel', path: '/admin' };

export default function Layout({ children }: { children: React.ReactNode }) {
  const { user, profile, loading, signOut } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-brand-navy">
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
          className="w-12 h-12 border-4 border-brand-gold border-t-transparent rounded-full"
        />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" />;
  }

  if (profile?.accountStatus === 'suspended') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-brand-navy p-6">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-md w-full glass-card p-8 text-center bg-white/5 border-white/10"
        >
          <div className="w-20 h-20 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
            <Lock className="text-red-500" size={40} />
          </div>
          <h2 className="text-2xl font-bold text-white mb-4">Cuenta Suspendida</h2>
          <p className="text-slate-400 mb-8">
            Su acceso a la plataforma PachaNova ha sido restringido por motivos de seguridad o cumplimiento normativo.
          </p>
          <button 
            onClick={() => signOut()}
            className="w-full py-3 bg-white/10 hover:bg-white/20 text-white rounded-xl font-bold transition-all flex items-center justify-center gap-2"
          >
            <LogOut size={18} />
            Cerrar Sesión
          </button>
          <p className="mt-6 text-xs text-slate-500 italic">
            Si cree que esto es un error, por favor contacte a soporte@pachanova.store
          </p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-white">
      {/* Sidebar */}
      <aside className="w-64 bg-brand-navy text-white flex flex-col fixed inset-y-0 left-0 z-50 shadow-2xl">
        <div className="p-8 flex items-center gap-3">
          <div className="w-10 h-10 gold-gradient rounded-xl flex items-center justify-center shadow-lg">
            <Building2 className="text-white" size={24} />
          </div>
          <span className="text-xl font-serif font-bold tracking-tight">PachaNova</span>
        </div>

        <nav className="flex-1 px-4 space-y-1 mt-4">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group",
                  isActive 
                    ? "bg-white/10 text-brand-gold-light shadow-inner" 
                    : "text-slate-400 hover:text-white hover:bg-white/5"
                )}
              >
                <item.icon size={20} className={cn(isActive ? "text-brand-gold" : "group-hover:text-white")} />
                <span className="font-bold text-sm tracking-wide">{item.label}</span>
              </Link>
            );
          })}

          {profile?.role === 'admin' && (
            <Link
              to={adminNavItem.path}
              className={cn(
                "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group mt-4 border-t border-white/5 pt-4",
                location.pathname === adminNavItem.path 
                  ? "bg-white/10 text-brand-gold-light shadow-inner" 
                  : "text-slate-400 hover:text-white hover:bg-white/5"
              )}
            >
              <adminNavItem.icon size={20} className={cn(location.pathname === adminNavItem.path ? "text-brand-gold" : "group-hover:text-white")} />
              <span className="font-bold text-sm tracking-wide">{adminNavItem.label}</span>
            </Link>
          )}
        </nav>

        <div className="p-6 border-t border-white/5">
          <div className="flex items-center gap-3 px-4 py-3 mb-4 bg-white/5 rounded-2xl border border-white/5">
            <div className="w-8 h-8 rounded-full gold-gradient flex items-center justify-center text-xs font-bold text-white shadow-lg">
              {profile?.displayName?.charAt(0) || 'U'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold truncate">{profile?.displayName}</p>
              <p className="text-[10px] text-slate-500 font-bold uppercase tracking-tighter">
                {profile?.kycStatus === 'verified' ? 'Verificado' : 'Pendiente'}
              </p>
            </div>
          </div>
          <button 
            onClick={() => signOut()}
            className="w-full flex items-center gap-3 px-4 py-3 text-slate-400 hover:text-red-400 hover:bg-red-400/10 rounded-xl transition-all font-bold text-xs uppercase tracking-widest"
          >
            <LogOut size={18} />
            <span>Cerrar Sesión</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 ml-64 p-10">
        <header className="flex justify-between items-center mb-12">
          <div>
            <h1 className="text-3xl font-serif font-bold text-brand-navy">Bienvenido, {profile?.displayName?.split(' ')[0]}</h1>
            <p className="text-slate-500 text-sm font-medium mt-1">Gestione sus activos inmobiliarios fraccionados.</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="bg-slate-50 border border-slate-100 px-5 py-2.5 rounded-2xl flex items-center gap-3 shadow-sm">
              <TrendingUp className="text-emerald-500" size={18} />
              <span className="text-sm font-bold text-brand-navy">+4.2% <span className="text-slate-400 font-medium">Plusvalía Est.</span></span>
            </div>
          </div>
        </header>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          {children}
        </motion.div>
      </main>
    </div>
  );
}
