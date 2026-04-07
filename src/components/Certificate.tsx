import React, { useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ShieldCheck, Download, Printer, Building2, MapPin, CheckCircle2, FileText, Share2 } from 'lucide-react';
import { motion } from 'motion/react';
import { formatCurrency } from '../lib/utils';

export default function Certificate() {
  const { txId } = useParams();
  const certificateRef = useRef<HTMLDivElement>(null);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      <div className="mb-8 flex justify-between items-center no-print">
        <Link to="/portfolio" className="text-sm font-bold text-brand-gold hover:text-brand-gold-light flex items-center gap-2">
          ← Volver al Portafolio
        </Link>
        <div className="flex gap-4">
          <button 
            onClick={handlePrint}
            className="px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm font-bold text-brand-navy flex items-center gap-2 hover:bg-slate-50 transition-all"
          >
            <Printer size={16} />
            Imprimir
          </button>
          <button className="px-4 py-2 bg-brand-gold text-white rounded-lg text-sm font-bold flex items-center gap-2 hover:bg-brand-gold-light transition-all shadow-lg">
            <Download size={16} />
            Descargar PDF
          </button>
        </div>
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        ref={certificateRef}
        className="bg-white shadow-2xl border-[12px] border-brand-navy p-12 relative overflow-hidden print:shadow-none print:border-[6px]"
      >
        {/* Watermark */}
        <div className="absolute inset-0 flex items-center justify-center opacity-[0.03] pointer-events-none rotate-[-30deg]">
          <Building2 size={600} />
        </div>

        {/* Header */}
        <div className="flex justify-between items-start mb-16 relative">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 gold-gradient rounded-xl flex items-center justify-center shadow-xl">
              <Building2 className="text-white" size={32} />
            </div>
            <div>
              <h1 className="text-3xl font-black text-brand-navy tracking-tighter">PACHANOVA</h1>
              <p className="text-xs font-bold text-brand-gold uppercase tracking-[0.2em]">Fideicomiso Inmobiliario Digital</p>
            </div>
          </div>
          <div className="text-right">
            <div className="inline-flex items-center gap-2 bg-green-50 text-green-700 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider mb-2">
              <CheckCircle2 size={12} />
              Documento Verificado On-Chain
            </div>
            <p className="text-[10px] text-slate-400 font-mono">CERT-ID: {txId?.slice(0, 12).toUpperCase() || 'PN-0000-X'}</p>
          </div>
        </div>

        {/* Body */}
        <div className="text-center mb-16 relative">
          <div className="flex justify-center mb-6">
            <div className="w-24 h-24 rounded-full border-4 border-brand-gold flex items-center justify-center p-1 bg-white shadow-xl relative">
              <div className="absolute inset-0 rounded-full border-2 border-brand-gold/30 animate-pulse" />
              <div className="w-full h-full rounded-full gold-gradient flex items-center justify-center text-white">
                <ShieldCheck size={40} />
              </div>
            </div>
          </div>
          <h2 className="text-4xl font-serif text-brand-navy mb-6 italic">Certificado de Participación Fiduciaria</h2>
          <p className="text-slate-600 max-w-2xl mx-auto leading-relaxed">
            Por medio del presente documento, se certifica la titularidad de derechos fiduciarios sobre el proyecto 
            <strong> "San Bartolo Eco-Residency"</strong>, amparado bajo el Fideicomiso Local en Perú (Doble Escudo) 
            y registrado en la red Polygon mediante el estándar ERC-3643.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mb-16 relative">
          <div className="space-y-6">
            <div>
              <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Titular del Activo</h4>
              <p className="text-xl font-bold text-brand-navy">Inversor Acreditado PachaNova</p>
              <p className="text-xs text-slate-500">ID Usuario: {txId?.slice(-8) || 'USR-XXXX'}</p>
            </div>
            <div>
              <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Detalles de la Transacción</h4>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Stripe Payment ID</span>
                  <span className="font-mono text-brand-navy">{txId || 'pi_mock_12345'}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Polygon TX Hash</span>
                  <span className="font-mono text-brand-gold truncate max-w-[150px]">0x742d...f44e</span>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div>
              <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Activo Subyacente</h4>
              <div className="flex items-start gap-3">
                <MapPin className="text-brand-gold shrink-0" size={18} />
                <div>
                  <p className="text-sm font-bold text-brand-navy">Lote Fraccionado - San Bartolo</p>
                  <p className="text-xs text-slate-500">Área: 50,000 m² Totales</p>
                </div>
              </div>
            </div>
            <div>
              <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Respaldo Legal</h4>
              <div className="flex items-start gap-3">
                <ShieldCheck className="text-brand-navy shrink-0" size={18} />
                <div>
                  <p className="text-sm font-bold text-brand-navy">Fideicomiso de Titulización (Perú)</p>
                  <p className="text-xs text-slate-500">ID Fideicomiso: FID-SANBARTOLO-2026-001</p>
                  <p className="text-xs text-slate-500">Estructura de Doble Escudo Patrimonial</p>
                  <p className="text-[9px] text-slate-400 mt-1 italic">
                    * Cláusula de Inembargabilidad: Los activos del fideicomiso constituyen un patrimonio autónomo, inembargable según Ley N° 26702.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="pt-12 border-t border-slate-100 flex justify-between items-end relative">
          <div className="space-y-4">
            <div className="w-32 h-32 bg-slate-50 rounded border border-slate-100 flex items-center justify-center">
              {/* QR Placeholder */}
              <div className="text-[8px] text-slate-400 text-center px-2">
                Escanee para verificar validez en el explorador de Polygon
              </div>
            </div>
            <p className="text-[10px] text-slate-400">Fecha de Emisión: {new Date().toLocaleDateString()}</p>
          </div>
          <div className="text-right">
            <div className="mb-4">
              <img src="https://upload.wikimedia.org/wikipedia/commons/a/a6/Signature_of_John_Hancock.svg" alt="Firma" className="h-12 ml-auto opacity-80" />
              <div className="w-48 h-px bg-brand-navy ml-auto mt-2" />
            </div>
            <p className="text-xs font-bold text-brand-navy uppercase">Oficial de Cumplimiento</p>
            <p className="text-[10px] text-slate-400">PachaNova Asset Management</p>
          </div>
        </div>

        {/* Decorative Elements */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-brand-gold/10 rounded-bl-full" />
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-brand-navy/5 rounded-tr-full" />
      </motion.div>

      <div className="mt-8 text-center no-print">
        <p className="text-xs text-slate-400 flex items-center justify-center gap-2">
          <ShieldCheck size={14} />
          Este documento es un título valor digital respaldado por activos reales.
        </p>
      </div>
    </div>
  );
}
