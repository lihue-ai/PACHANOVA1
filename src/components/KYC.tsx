import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { UserCheck, ShieldCheck, FileText, AlertCircle, Loader2, CheckCircle2, XCircle } from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';
import { orchestrateKYC, KYCResult } from '../services/kycAgent';

export default function KYC() {
  const { profile, user } = useAuth();
  const [verifying, setVerifying] = useState(false);
  const [result, setResult] = useState<KYCResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    setVerifying(true);
    setError(null);

    try {
      // Convert to base64
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = async () => {
        const base64 = (reader.result as string).split(',')[1];
        
        try {
          const response = await fetch('/api/kyc/verify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userId: user.uid, base64Image: base64 })
          });

          if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'Error en la verificación');
          }

          const kycResult = await response.json();
          setResult(kycResult);
        } catch (err: any) {
          setError("Error en la verificación: " + err.message);
        } finally {
          setVerifying(false);
        }
      };
    } catch (err: any) {
      setError("Error al procesar el archivo: " + err.message);
      setVerifying(false);
    }
  };

  const steps = [
    { id: 1, title: 'Identidad Personal', description: 'Cargue su DNI o Pasaporte vigente.', status: profile?.kycStatus === 'verified' ? 'completed' : 'current' },
    { id: 2, title: 'Prueba de Residencia', description: 'Factura de servicios o extracto bancario.', status: profile?.kycStatus === 'verified' ? 'completed' : 'pending' },
    { id: 3, title: 'Origen de Fondos', description: 'Declaración jurada de ingresos.', status: profile?.kycStatus === 'verified' ? 'completed' : 'pending' },
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-10">
      <div className="glass-card p-12 bg-white shadow-2xl border-slate-100">
        <div className="flex flex-col md:flex-row md:items-center gap-8 mb-12">
          <div className={cn(
            "w-20 h-20 rounded-2xl flex items-center justify-center shadow-xl",
            profile?.kycStatus === 'verified' ? "bg-emerald-50 text-emerald-600 shadow-emerald-500/10" : "bg-brand-gold/10 text-brand-gold shadow-brand-gold/10"
          )}>
            <UserCheck size={40} />
          </div>
          <div className="flex-1">
            <h2 className="text-4xl font-serif font-bold text-brand-navy">Validación de Identidad (KYC)</h2>
            <p className="text-slate-500 font-medium mt-1">Cumplimiento normativo para inversores institucionales y acreditados.</p>
          </div>
          <div className="shrink-0">
            <span className={cn(
              "px-6 py-2 rounded-2xl text-[10px] font-bold uppercase tracking-[0.2em] border shadow-sm",
              profile?.kycStatus === 'verified' ? "bg-emerald-50 text-emerald-600 border-emerald-100" : "bg-amber-50 text-brand-gold border-amber-100"
            )}>
              {profile?.kycStatus === 'verified' ? 'Verificado' : 'En Proceso'}
            </span>
          </div>
        </div>

        {verifying ? (
          <div className="py-20 flex flex-col items-center justify-center space-y-8">
            <div className="relative">
              <Loader2 className="text-brand-gold animate-spin" size={64} />
              <div className="absolute inset-0 flex items-center justify-center">
                <ShieldCheck className="text-brand-navy" size={24} />
              </div>
            </div>
            <div className="text-center space-y-2">
              <h3 className="text-2xl font-serif font-bold text-brand-navy">Orquestando Agentes de Identidad...</h3>
              <p className="text-slate-500 font-medium">Analizando documento y verificando antecedentes AML en tiempo real.</p>
            </div>
            <div className="w-full max-w-md bg-slate-100 h-3 rounded-full overflow-hidden shadow-inner">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: '100%' }}
                transition={{ duration: 15, ease: "easeInOut" }}
                className="h-full bg-brand-gold shadow-[0_0_15px_rgba(212,175,55,0.5)]"
              />
            </div>
          </div>
        ) : result ? (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="py-10 border-t border-slate-50 space-y-10"
          >
            <div className="flex items-center gap-4">
              <div className={cn(
                "p-3 rounded-xl",
                result.amlVerdict.approved ? "bg-emerald-50 text-emerald-600" : "bg-red-50 text-red-600"
              )}>
                {result.amlVerdict.approved ? <CheckCircle2 size={32} /> : <XCircle size={32} />}
              </div>
              <h3 className="text-3xl font-serif font-bold text-brand-navy">Resultado de Verificación</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
              <div className="bg-slate-50 p-8 rounded-3xl border border-slate-100 space-y-4">
                <p className="text-[10px] text-slate-400 uppercase font-bold tracking-widest">Datos Extraídos (Agente Documental)</p>
                <div className="space-y-2">
                  <div className="flex justify-between border-b border-slate-200 pb-2">
                    <span className="text-sm text-slate-500">Nombre Completo</span>
                    <span className="text-sm font-bold text-brand-navy">{result.documentData.fullName}</span>
                  </div>
                  <div className="flex justify-between border-b border-slate-200 pb-2">
                    <span className="text-sm text-slate-500">Número de ID</span>
                    <span className="text-sm font-bold text-brand-navy">{result.documentData.idNumber}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-slate-500">Fecha de Expiración</span>
                    <span className="text-sm font-bold text-brand-navy">{result.documentData.expiryDate}</span>
                  </div>
                </div>
              </div>
              <div className="bg-slate-50 p-8 rounded-3xl border border-slate-100 space-y-4">
                <p className="text-[10px] text-slate-400 uppercase font-bold tracking-widest">Veredicto AML (Agente Inteligencia)</p>
                <div className="space-y-2">
                  <div className="flex justify-between border-b border-slate-200 pb-2">
                    <span className="text-sm text-slate-500">Nivel de Riesgo</span>
                    <span className={cn("text-sm font-bold uppercase tracking-widest", 
                      result.amlVerdict.riskLevel === 'low' ? "text-emerald-600" : "text-amber-500")}>
                      {result.amlVerdict.riskLevel}
                    </span>
                  </div>
                  <p className="text-sm text-slate-600 leading-relaxed pt-2 italic">"{result.amlVerdict.findings}"</p>
                </div>
              </div>
            </div>

            {result.amlVerdict.approved && (
              <div className="bg-emerald-50 border border-emerald-100 p-8 rounded-3xl flex items-start gap-6 shadow-xl shadow-emerald-500/5">
                <CheckCircle2 className="text-emerald-600 shrink-0" size={32} />
                <div className="space-y-2">
                  <h4 className="text-lg font-bold text-emerald-800">Verificación Exitosa</h4>
                  <p className="text-emerald-700 font-medium leading-relaxed">
                    Su identidad ha sido validada satisfactoriamente. Su perfil ha sido actualizado y ahora cuenta con acceso completo a la adquisición de activos tokenizados en la plataforma PachaNova.
                  </p>
                </div>
              </div>
            )}
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 relative">
            {steps.map((step, i) => (
              <div key={step.id} className="relative group">
                <div className="flex items-center gap-4 mb-6">
                  <div className={cn(
                    "w-12 h-12 rounded-2xl flex items-center justify-center text-lg font-bold shadow-lg transition-all",
                    step.status === 'completed' ? "bg-emerald-500 text-white shadow-emerald-500/20" : 
                    step.status === 'current' ? "bg-brand-gold text-white shadow-brand-gold/20" : "bg-slate-100 text-slate-400"
                  )}>
                    {step.id}
                  </div>
                  <h4 className="text-xl font-serif font-bold text-brand-navy">{step.title}</h4>
                </div>
                <p className="text-sm text-slate-500 leading-relaxed mb-8 font-medium">{step.description}</p>
                {step.status === 'current' && (
                  <div className="relative">
                    <input 
                      type="file" 
                      accept="image/*" 
                      onChange={handleFileUpload}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                    />
                    <button className="w-full py-4 bg-brand-navy text-white text-xs font-bold rounded-2xl transition-all flex items-center justify-center gap-3 shadow-xl shadow-brand-navy/20 hover:scale-[1.02] active:scale-[0.98]">
                      <FileText size={18} />
                      Subir Documento
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {error && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-10 p-6 bg-red-50 border border-red-100 text-red-700 text-sm rounded-2xl flex items-center gap-4 shadow-lg shadow-red-500/5"
          >
            <AlertCircle size={24} className="shrink-0" />
            <span className="font-bold uppercase tracking-widest">{error}</span>
          </motion.div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="glass-card p-10 bg-white shadow-xl border-l-8 border-l-brand-gold">
          <div className="flex gap-6">
            <div className="w-12 h-12 bg-brand-gold/10 rounded-2xl flex items-center justify-center text-brand-gold shrink-0">
              <ShieldCheck size={28} />
            </div>
            <div>
              <h4 className="text-xl font-serif font-bold text-brand-navy mb-2">Seguridad de Datos</h4>
              <p className="text-sm text-slate-500 leading-relaxed font-medium">Sus documentos están encriptados bajo estándares bancarios AES-256 y solo son accesibles por nuestro equipo de cumplimiento certificado.</p>
            </div>
          </div>
        </div>
        <div className="glass-card p-10 bg-white shadow-xl border-l-8 border-l-brand-navy">
          <div className="flex gap-6">
            <div className="w-12 h-12 bg-brand-navy/10 rounded-2xl flex items-center justify-center text-brand-navy shrink-0">
              <AlertCircle size={28} />
            </div>
            <div>
              <h4 className="text-xl font-serif font-bold text-brand-navy mb-2">Tiempo de Revisión</h4>
              <p className="text-sm text-slate-500 leading-relaxed font-medium">El proceso de validación automatizado es instantáneo, pero la revisión humana final suele tardar entre 24 y 48 horas hábiles.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

