import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../context/AuthContext';
import { 
  User, 
  Mail, 
  Phone, 
  Globe, 
  TrendingUp, 
  ShieldCheck, 
  ArrowRight, 
  ArrowLeft,
  Building2,
  FileText,
  CheckCircle2
} from 'lucide-react';
import { doc, setDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { cn } from '../lib/utils';
import KYC from './KYC';

export default function Onboarding() {
  const { profile, user } = useAuth();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    fullName: profile?.displayName || '',
    phoneNumber: '',
    country: '',
    investmentIntent: '1000-5000',
    experience: 'beginner'
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleNext = () => setStep(s => s + 1);
  const handleBack = () => setStep(s => s - 1);

  const handleSubmitProfile = async () => {
    if (!user) return;
    setIsSubmitting(true);
    try {
      await setDoc(doc(db, 'users', user.uid), {
        ...formData,
        onboardingStep: 2
      }, { merge: true });
      setStep(2);
    } catch (error) {
      console.error("Error updating profile:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleComplete = async () => {
    if (!user) return;
    setIsSubmitting(true);
    try {
      await setDoc(doc(db, 'users', user.uid), {
        onboardingComplete: true
      }, { merge: true });
      window.location.href = '/dashboard';
    } catch (error) {
      console.error("Error completing onboarding:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
      <div className="max-w-2xl w-full">
        {/* Progress Bar */}
        <div className="mb-12">
          <div className="flex justify-between mb-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex flex-col items-center gap-2">
                <div className={cn(
                  "w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-all duration-500",
                  step >= i ? "gold-gradient text-white shadow-lg" : "bg-white text-slate-300 border border-slate-200"
                )}>
                  {step > i ? <CheckCircle2 size={20} /> : i}
                </div>
                <span className={cn(
                  "text-[10px] font-bold uppercase tracking-widest",
                  step >= i ? "text-brand-navy" : "text-slate-300"
                )}>
                  {i === 1 ? 'Perfil' : i === 2 ? 'KYC' : 'Finalizar'}
                </span>
              </div>
            ))}
          </div>
          <div className="h-1.5 bg-slate-200 rounded-full overflow-hidden">
            <motion.div 
              initial={{ width: '0%' }}
              animate={{ width: `${((step - 1) / 2) * 100}%` }}
              className="h-full gold-gradient"
            />
          </div>
        </div>

        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="glass-card p-10 bg-white shadow-2xl border-slate-100"
            >
              <div className="mb-8">
                <h2 className="text-2xl font-serif font-bold text-brand-navy">Perfil Institucional</h2>
                <p className="text-slate-500 text-sm">Complete sus datos básicos para comenzar su viaje en PachaNova.</p>
              </div>

              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Nombre Completo</label>
                    <div className="relative">
                      <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                      <input 
                        type="text" 
                        value={formData.fullName}
                        onChange={(e) => setFormData({...formData, fullName: e.target.value})}
                        className="w-full bg-slate-50 border border-slate-100 rounded-xl py-3 pl-12 pr-4 text-brand-navy outline-none focus:border-brand-gold transition-all"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Teléfono</label>
                    <div className="relative">
                      <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                      <input 
                        type="tel" 
                        placeholder="+51 999 999 999"
                        value={formData.phoneNumber}
                        onChange={(e) => setFormData({...formData, phoneNumber: e.target.value})}
                        className="w-full bg-slate-50 border border-slate-100 rounded-xl py-3 pl-12 pr-4 text-brand-navy outline-none focus:border-brand-gold transition-all"
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">País de Residencia</label>
                  <div className="relative">
                    <Globe className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                    <select 
                      value={formData.country}
                      onChange={(e) => setFormData({...formData, country: e.target.value})}
                      className="w-full bg-slate-50 border border-slate-100 rounded-xl py-3 pl-12 pr-4 text-brand-navy outline-none focus:border-brand-gold transition-all appearance-none"
                    >
                      <option value="">Seleccione un país</option>
                      <option value="PE">Perú</option>
                      <option value="CL">Chile</option>
                      <option value="CO">Colombia</option>
                      <option value="MX">México</option>
                      <option value="ES">España</option>
                      <option value="US">Estados Unidos</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Intención de Inversión (USD)</label>
                  <div className="grid grid-cols-3 gap-3">
                    {['1k-5k', '5k-25k', '25k+'].map((range) => (
                      <button
                        key={range}
                        onClick={() => setFormData({...formData, investmentIntent: range})}
                        className={cn(
                          "py-3 rounded-xl text-xs font-bold transition-all border",
                          formData.investmentIntent === range 
                            ? "bg-brand-navy text-white border-brand-navy shadow-lg" 
                            : "bg-white text-slate-500 border-slate-100 hover:border-brand-gold"
                        )}
                      >
                        {range}
                      </button>
                    ))}
                  </div>
                </div>

                <button 
                  onClick={handleSubmitProfile}
                  disabled={isSubmitting || !formData.country || !formData.phoneNumber}
                  className="w-full py-4 gold-gradient text-white font-bold rounded-xl shadow-xl shadow-amber-500/20 flex items-center justify-center gap-2 hover:scale-[1.02] transition-all disabled:opacity-50"
                >
                  Continuar a Verificación
                  <ArrowRight size={20} />
                </button>

                {profile?.email === 'lihue@pachanova.store' && (
                  <button 
                    onClick={handleComplete}
                    className="w-full py-3 text-brand-navy font-bold text-xs uppercase tracking-widest hover:underline transition-all"
                  >
                    Saltar Onboarding (Modo Maestro)
                  </button>
                )}
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <div className="bg-white p-8 rounded-3xl shadow-2xl border border-slate-100">
                <KYC />
                
                {profile?.kycStatus === 'verified' && (
                  <motion.button
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    onClick={handleNext}
                    className="w-full mt-8 py-4 gold-gradient text-white font-bold rounded-xl shadow-xl shadow-amber-500/20 flex items-center justify-center gap-2"
                  >
                    Continuar al Paso Final
                    <ArrowRight size={20} />
                  </motion.button>
                )}
                
                <button 
                  onClick={handleBack}
                  className="w-full mt-4 py-3 text-slate-400 font-bold text-xs uppercase tracking-widest hover:text-brand-navy transition-colors flex items-center justify-center gap-2"
                >
                  <ArrowLeft size={14} />
                  Volver al Perfil
                </button>
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="glass-card p-12 text-center bg-white shadow-2xl border-slate-100"
            >
              <div className="w-24 h-24 gold-gradient rounded-full flex items-center justify-center mx-auto mb-8 shadow-2xl">
                <ShieldCheck className="text-white" size={48} />
              </div>
              <h2 className="text-3xl font-serif font-bold text-brand-navy mb-4">¡Todo Listo!</h2>
              <p className="text-slate-500 mb-10 leading-relaxed max-w-md mx-auto">
                Su perfil ha sido configurado correctamente. Ahora tiene acceso completo a la plataforma PachaNova para explorar proyectos y gestionar sus inversiones.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-10">
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                  <Building2 className="text-brand-gold mx-auto mb-2" size={24} />
                  <p className="text-[10px] font-bold text-slate-400 uppercase">Explorar</p>
                  <p className="text-sm font-bold text-brand-navy">Proyectos 3D</p>
                </div>
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                  <TrendingUp className="text-brand-gold mx-auto mb-2" size={24} />
                  <p className="text-[10px] font-bold text-slate-400 uppercase">Mercado</p>
                  <p className="text-sm font-bold text-brand-navy">Secundario P2P</p>
                </div>
              </div>

              <button 
                onClick={handleComplete}
                className="w-full py-5 gold-gradient text-white font-bold rounded-2xl shadow-2xl shadow-amber-500/30 hover:scale-[1.02] transition-all text-lg"
              >
                Ingresar al Dashboard
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        <p className="text-center mt-12 text-slate-400 text-[10px] font-bold uppercase tracking-widest">
          PachaNova Institutional Real Estate • Secure Onboarding
        </p>
      </div>
    </div>
  );
}
