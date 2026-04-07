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
    <div className="max-w-4xl mx-auto">
      <div className="glass-card p-8 mb-8">
        <div className="flex items-center gap-4 mb-8">
          <div className={cn(
            "p-3 rounded-xl",
            profile?.kycStatus === 'verified' ? "bg-green-100 text-green-600" : "bg-brand-gold/10 text-brand-gold"
          )}>
            <UserCheck size={32} />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-brand-navy">Validación de Identidad (KYC)</h2>
            <p className="text-slate-500">Cumplimiento normativo para inversores acreditados.</p>
          </div>
          <div className="ml-auto">
            <span className={cn(
              "px-4 py-1 rounded-full text-xs font-bold uppercase tracking-widest",
              profile?.kycStatus === 'verified' ? "bg-green-100 text-green-600" : "bg-yellow-100 text-yellow-600"
            )}>
              {profile?.kycStatus === 'verified' ? 'Verificado' : 'En Proceso'}
            </span>
          </div>
        </div>

        {verifying ? (
          <div className="py-12 flex flex-col items-center justify-center space-y-4">
            <Loader2 className="text-brand-gold animate-spin" size={48} />
            <div className="text-center">
              <h3 className="text-lg font-bold text-brand-navy">Orquestando Agentes de Identidad...</h3>
              <p className="text-sm text-slate-500">Analizando documento y verificando antecedentes AML.</p>
            </div>
            <div className="w-full max-w-xs bg-slate-100 h-2 rounded-full overflow-hidden">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: '100%' }}
                transition={{ duration: 15 }}
                className="h-full gold-gradient"
              />
            </div>
          </div>
        ) : result ? (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="py-8 border-t border-slate-100"
          >
            <div className="flex items-center gap-3 mb-6">
              {result.amlVerdict.approved ? (
                <CheckCircle2 className="text-green-500" size={24} />
              ) : (
                <XCircle className="text-red-500" size={24} />
              )}
              <h3 className="text-xl font-bold text-brand-navy">Resultado de Verificación</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <div className="bg-slate-50 p-4 rounded-xl">
                <p className="text-xs text-slate-400 uppercase font-bold mb-2">Datos Extraídos (Agente Documental)</p>
                <p className="text-sm font-medium text-brand-navy">Nombre: {result.documentData.fullName}</p>
                <p className="text-sm font-medium text-brand-navy">ID: {result.documentData.idNumber}</p>
                <p className="text-sm font-medium text-brand-navy">Expira: {result.documentData.expiryDate}</p>
              </div>
              <div className="bg-slate-50 p-4 rounded-xl">
                <p className="text-xs text-slate-400 uppercase font-bold mb-2">Veredicto AML (Agente Inteligencia)</p>
                <p className="text-sm font-medium text-brand-navy">Nivel de Riesgo: <span className="capitalize">{result.amlVerdict.riskLevel}</span></p>
                <p className="text-sm text-slate-600 mt-1">{result.amlVerdict.findings}</p>
              </div>
            </div>

            {result.amlVerdict.approved && (
              <div className="bg-green-50 border border-green-100 p-4 rounded-xl text-green-700 text-sm">
                <strong>Éxito:</strong> Su identidad ha sido validada y su perfil ha sido actualizado. Ahora puede participar en la adquisición de tokens.
              </div>
            )}
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
            {steps.map((step, i) => (
              <div key={step.id} className="relative">
                <div className="flex items-center gap-3 mb-4">
                  <div className={cn(
                    "w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold",
                    step.status === 'completed' ? "bg-green-500 text-white" : 
                    step.status === 'current' ? "bg-brand-gold text-white" : "bg-slate-200 text-slate-500"
                  )}>
                    {step.id}
                  </div>
                  <h4 className="font-bold text-brand-navy">{step.title}</h4>
                </div>
                <p className="text-sm text-slate-500 mb-4">{step.description}</p>
                {step.status === 'current' && (
                  <div className="relative">
                    <input 
                      type="file" 
                      accept="image/*" 
                      onChange={handleFileUpload}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    />
                    <button className="w-full py-2 bg-slate-100 hover:bg-slate-200 text-brand-navy text-sm font-bold rounded-lg transition-all flex items-center justify-center gap-2">
                      <FileText size={16} />
                      Subir Documento
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {error && (
          <div className="mt-6 p-4 bg-red-50 border border-red-100 text-red-600 text-sm rounded-xl flex items-center gap-2">
            <AlertCircle size={16} />
            {error}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="glass-card p-6 border-l-4 border-l-brand-gold">
          <div className="flex gap-4">
            <ShieldCheck className="text-brand-gold shrink-0" size={24} />
            <div>
              <h4 className="font-bold text-brand-navy mb-1">Seguridad de Datos</h4>
              <p className="text-xs text-slate-500">Sus documentos están encriptados bajo estándares bancarios AES-256 y solo son accesibles por nuestro equipo de cumplimiento.</p>
            </div>
          </div>
        </div>
        <div className="glass-card p-6 border-l-4 border-l-blue-500">
          <div className="flex gap-4">
            <AlertCircle className="text-blue-500 shrink-0" size={24} />
            <div>
              <h4 className="font-bold text-brand-navy mb-1">Tiempo de Revisión</h4>
              <p className="text-xs text-slate-500">El proceso de validación suele tardar entre 24 y 48 horas hábiles una vez completados todos los pasos.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

