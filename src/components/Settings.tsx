import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { sendPasswordResetEmail } from 'firebase/auth';
import { auth } from '../firebase';
import { motion } from 'motion/react';
import { Settings as SettingsIcon, Mail, Shield, CheckCircle2 } from 'lucide-react';

export default function Settings() {
  const { user, profile } = useAuth();
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const handleResetPassword = async () => {
    if (!user?.email) return;
    try {
      await sendPasswordResetEmail(auth, user.email);
      setSent(true);
      setError('');
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <div className="p-10 max-w-3xl mx-auto space-y-12">
      <div className="flex items-center gap-4 mb-2">
        <div className="w-14 h-14 bg-slate-50 rounded-2xl flex items-center justify-center text-brand-navy shadow-lg shadow-slate-200/50">
          <SettingsIcon size={32} />
        </div>
        <div>
          <h1 className="text-4xl font-serif font-bold text-brand-navy">Configuración</h1>
          <p className="text-slate-500 font-medium mt-1">Gestione su identidad y preferencias de seguridad.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-10">
        {/* Profile Info */}
        <div className="glass-card p-10 bg-white shadow-2xl border-slate-100">
          <h2 className="text-xs font-bold text-slate-400 uppercase tracking-[0.2em] mb-8 flex items-center gap-3">
            <Shield size={18} className="text-brand-gold" />
            Identidad y Seguridad
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">User ID (UID)</label>
              <div className="p-4 bg-slate-50 border border-slate-100 rounded-xl font-mono text-xs text-slate-500 break-all">
                {user?.uid}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Correo Electrónico</label>
              <div className="p-4 bg-slate-50 border border-slate-100 rounded-xl text-sm font-medium text-brand-navy">
                {user?.email}
              </div>
            </div>
          </div>
        </div>

        {/* Password Reset */}
        <div className="glass-card p-10 bg-white shadow-2xl border-slate-100">
          <h2 className="text-xs font-bold text-slate-400 uppercase tracking-[0.2em] mb-8 flex items-center gap-3">
            <Mail size={18} className="text-brand-gold" />
            Gestión de Acceso
          </h2>
          
          <div className="max-w-xl">
            <p className="text-sm text-slate-500 mb-8 leading-relaxed font-medium">
              Si desea cambiar su contraseña, podemos enviarle un enlace seguro a su correo electrónico registrado para verificar su identidad.
            </p>

            {sent ? (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-6 bg-emerald-50 border border-emerald-100 rounded-2xl flex items-center gap-4 text-emerald-700 shadow-lg shadow-emerald-500/10"
              >
                <CheckCircle2 size={24} />
                <span className="text-sm font-bold">¡Enlace enviado! Por favor, revise su bandeja de entrada.</span>
              </motion.div>
            ) : (
              <button 
                onClick={handleResetPassword}
                className="w-full md:w-auto px-10 py-4 bg-brand-navy text-white rounded-2xl font-bold hover:bg-brand-navy/90 hover:scale-[1.02] transition-all flex items-center justify-center gap-3 text-sm shadow-2xl shadow-brand-navy/20"
              >
                <Mail size={20} />
                Solicitar Cambio de Contraseña
              </button>
            )}

            {error && (
              <div className="mt-6 p-4 bg-red-50 border border-red-100 rounded-xl flex items-center gap-3 text-red-600">
                <Shield size={16} />
                <p className="text-xs font-bold uppercase tracking-widest">{error}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
