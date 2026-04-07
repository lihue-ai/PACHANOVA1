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
  ShieldAlert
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

  return (
    <div className="min-h-screen flex bg-slate-50">
      {/* Sidebar */}
      <aside className="w-64 bg-brand-navy text-white flex flex-col fixed inset-y-0 left-0 z-50">
        <div className="p-8 flex items-center gap-3">
          <div className="w-10 h-10 gold-gradient rounded-lg flex items-center justify-center shadow-lg">
            <Building2 className="text-white" size={24} />
          </div>
          <span className="text-xl font-bold tracking-tight">PachaNova</span>
        </div>

        <nav className="flex-1 px-4 space-y-1 mt-4">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 group",
                  isActive 
                    ? "bg-white/10 text-brand-gold-light" 
                    : "text-slate-400 hover:text-white hover:bg-white/5"
                )}
              >
                <item.icon size={20} className={cn(isActive ? "text-brand-gold" : "group-hover:text-white")} />
                <span className="font-medium">{item.label}</span>
              </Link>
            );
          })}

          {profile?.role === 'admin' && (
            <Link
              to={adminNavItem.path}
              className={cn(
                "flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 group mt-4 border-t border-white/5 pt-4",
                location.pathname === adminNavItem.path 
                  ? "bg-white/10 text-brand-gold-light" 
                  : "text-slate-400 hover:text-white hover:bg-white/5"
              )}
            >
              <adminNavItem.icon size={20} className={cn(location.pathname === adminNavItem.path ? "text-brand-gold" : "group-hover:text-white")} />
              <span className="font-medium">{adminNavItem.label}</span>
            </Link>
          )}
        </nav>

        <div className="p-4 border-t border-white/10">
          <div className="flex items-center gap-3 px-4 py-3 mb-4">
            <div className="w-8 h-8 rounded-full bg-brand-slate flex items-center justify-center text-xs font-bold">
              {profile?.displayName?.charAt(0) || 'U'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{profile?.displayName}</p>
              <p className="text-xs text-slate-400 truncate">{profile?.kycStatus === 'verified' ? 'Verificado' : 'Pendiente'}</p>
            </div>
          </div>
          <button 
            onClick={() => signOut()}
            className="w-full flex items-center gap-3 px-4 py-3 text-slate-400 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-all"
          >
            <LogOut size={20} />
            <span className="font-medium">Cerrar Sesión</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 ml-64 p-8">
        <header className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-2xl font-bold text-brand-navy">Bienvenido, {profile?.displayName?.split(' ')[0]}</h1>
            <p className="text-slate-500 text-sm">Gestione sus activos inmobiliarios fraccionados.</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="glass-card px-4 py-2 flex items-center gap-2">
              <TrendingUp className="text-green-500" size={16} />
              <span className="text-sm font-semibold">+4.2% Plusvalía Est.</span>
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
