import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { motion } from 'motion/react';
import { Building2, Mail, Lock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { cn } from '../lib/utils';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);
  const { signInWithGoogle, signInWithMaster } = useAuth();
  const navigate = useNavigate();

  const handleMasterLogin = async () => {
    const success = await signInWithMaster(email, password);
    if (success) {
      if (email === 'lihue@pachanova.store') {
        navigate('/admin');
      } else {
        navigate('/dashboard');
      }
    } else {
      alert("Credenciales incorrectas");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-white p-4">
      <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-20">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-brand-gold/10 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-brand-gold/5 blur-[120px] rounded-full" />
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md glass-card p-10 relative z-10 border-slate-100 shadow-2xl"
      >
        <div className="flex flex-col items-center mb-10">
          <div className="w-16 h-16 gold-gradient rounded-2xl flex items-center justify-center shadow-xl mb-6">
            <Building2 className="text-white" size={32} />
          </div>
          <h1 className="text-3xl font-serif font-bold text-brand-navy tracking-tight">PachaNova</h1>
          <p className="text-slate-500 text-sm mt-2 font-medium">Banca de Inversión RWA</p>
        </div>

        <div className="space-y-6">
          <div className="flex bg-slate-100 p-1 rounded-xl mb-2">
            <button 
              onClick={() => setIsRegistering(false)}
              className={cn(
                "flex-1 py-2 text-sm font-bold rounded-lg transition-all",
                !isRegistering ? "bg-white text-brand-navy shadow-sm" : "text-slate-500 hover:text-brand-navy"
              )}
            >
              Ingresar
            </button>
            <button 
              onClick={() => setIsRegistering(true)}
              className={cn(
                "flex-1 py-2 text-sm font-bold rounded-lg transition-all",
                isRegistering ? "bg-white text-brand-navy shadow-sm" : "text-slate-500 hover:text-brand-navy"
              )}
            >
              Registrarse
            </button>
          </div>

          <button 
            onClick={signInWithGoogle}
            className="w-full flex items-center justify-center gap-3 bg-white border border-slate-200 text-brand-navy font-bold py-3 px-4 rounded-xl hover:bg-slate-50 transition-all shadow-sm"
          >
            <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" className="w-5 h-5" />
            {isRegistering ? 'Registrarse con Google' : 'Continuar con Google'}
          </button>

          <div className="relative py-2">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-100"></div>
            </div>
            <div className="relative flex justify-center text-[10px] uppercase font-bold tracking-widest">
              <span className="bg-white px-4 text-slate-400">O con credenciales</span>
            </div>
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider ml-1">Correo Corporativo</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input 
                  type="email" 
                  placeholder="email@empresa.com" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-100 rounded-xl py-3 pl-12 pr-4 text-brand-navy outline-none focus:border-brand-gold focus:bg-white transition-all text-sm"
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider ml-1">Contraseña</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input 
                  type="password" 
                  placeholder="••••••••" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-100 rounded-xl py-3 pl-12 pr-4 text-brand-navy outline-none focus:border-brand-gold focus:bg-white transition-all text-sm"
                />
              </div>
            </div>

            <button 
              onClick={handleMasterLogin}
              className="w-full gold-gradient text-white font-bold py-4 px-4 rounded-xl hover:opacity-90 transition-all shadow-lg shadow-amber-500/20 mt-2"
            >
              {isRegistering ? 'Crear Cuenta Institucional' : 'Iniciar Sesión'}
            </button>
          </div>
        </div>

        <p className="text-center text-slate-400 text-[10px] mt-8 leading-relaxed">
          Al continuar, acepta nuestros <span className="text-brand-gold cursor-pointer hover:underline">Términos de Servicio</span> y <span className="text-brand-gold cursor-pointer hover:underline">Política de Privacidad</span>.
        </p>
      </motion.div>
    </div>
  );
}
