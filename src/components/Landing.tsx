import React from 'react';
import { motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { 
  Shield, 
  TrendingUp, 
  Globe, 
  ArrowRight, 
  Building2, 
  CheckCircle2,
  Lock,
  Zap
} from 'lucide-react';

export default function Landing() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-950 text-white selection:bg-amber-500/30">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 bg-slate-950/80 backdrop-blur-md border-b border-white/5">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 gold-gradient rounded-xl flex items-center justify-center shadow-lg">
              <Building2 className="text-white" size={24} />
            </div>
            <span className="text-2xl font-serif font-bold tracking-tight">PachaNova</span>
          </div>
          <button 
            onClick={() => navigate('/login')}
            className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold px-6 py-2.5 rounded-full transition-all flex items-center gap-2"
          >
            Acceso Institucional
            <ArrowRight size={18} />
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-40 pb-24 overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full pointer-events-none">
          <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-amber-500/10 blur-[120px] rounded-full" />
          <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-amber-500/5 blur-[120px] rounded-full" />
        </div>

        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="max-w-3xl">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <span className="text-amber-500 font-bold tracking-widest uppercase text-sm mb-4 block">
                Tokenización Inmobiliaria de Grado Institucional
              </span>
              <h1 className="text-6xl md:text-7xl font-serif font-bold leading-[1.1] mb-8">
                PachaNova: El <span className="text-amber-500 italic">Doble Escudo</span> de la Inversión Inmobiliaria.
              </h1>
              <p className="text-xl text-slate-400 leading-relaxed mb-10">
                Invierta en activos reales con la seguridad de un fideicomiso fiduciario y la liquidez de la tecnología blockchain. Protegemos su capital con estructuras legales robustas en Perú y tecnología de punta.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <button 
                  onClick={() => navigate('/login')}
                  className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold px-8 py-4 rounded-xl transition-all text-lg shadow-2xl shadow-amber-500/20"
                >
                  Comenzar Inversión
                </button>
                <button className="bg-white/5 hover:bg-white/10 border border-white/10 px-8 py-4 rounded-xl transition-all text-lg">
                  Ver Tesis de Inversión
                </button>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Partners Section */}
      <section className="py-12 border-y border-white/5 bg-white/[0.02]">
        <div className="max-w-7xl mx-auto px-6">
          <p className="text-center text-slate-500 text-xs font-bold uppercase tracking-widest mb-8">
            Nuestros Partners Tecnológicos y de Seguridad
          </p>
          <div className="flex flex-wrap justify-center items-center gap-12 md:gap-24 opacity-50 grayscale hover:grayscale-0 transition-all">
            <div className="flex items-center gap-2">
              <Shield className="text-amber-500" size={24} />
              <span className="font-bold text-xl">Stripe</span>
            </div>
            <div className="flex items-center gap-2">
              <Zap className="text-amber-500" size={24} />
              <span className="font-bold text-xl">Polygon</span>
            </div>
            <div className="flex items-center gap-2">
              <Globe className="text-amber-500" size={24} />
              <span className="font-bold text-xl">Google Cloud</span>
            </div>
            <div className="flex items-center gap-2">
              <Lock className="text-amber-500" size={24} />
              <span className="font-bold text-xl">Fideicomiso Perú</span>
            </div>
          </div>
        </div>
      </section>

      {/* Investment Thesis Section */}
      <section className="py-24">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="text-4xl font-serif font-bold mb-6">
                Plusvalía Proyectada del <span className="text-amber-500">37.5%</span>
              </h2>
              <p className="text-slate-400 text-lg leading-relaxed mb-8">
                Nuestra tesis se centra en el desarrollo del Tren de Cercanías en San Bartolo, un proyecto de infraestructura crítica que reducirá el tiempo de conexión con Lima de <span className="text-white font-bold">100 min a solo 42 min</span>, disparando el valor del suelo en la zona.
              </p>
              <div className="space-y-4">
                <div className="flex items-center gap-4 bg-white/5 p-4 rounded-xl border border-white/10">
                  <div className="w-12 h-12 bg-amber-500/20 rounded-lg flex items-center justify-center text-amber-500">
                    <TrendingUp size={24} />
                  </div>
                  <div>
                    <p className="font-bold">Crecimiento Exponencial</p>
                    <p className="text-sm text-slate-500">Valor proyectado de $120 a $220 en 5 años.</p>
                  </div>
                </div>
                <div className="flex items-center gap-4 bg-white/5 p-4 rounded-xl border border-white/10">
                  <div className="w-12 h-12 bg-amber-500/20 rounded-lg flex items-center justify-center text-amber-500">
                    <CheckCircle2 size={24} />
                  </div>
                  <div>
                    <p className="font-bold">Respaldo Fiduciario</p>
                    <p className="text-sm text-slate-500">Activos custodiados por un fideicomiso local.</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="relative">
              <div className="aspect-video bg-slate-900 rounded-3xl border border-white/10 overflow-hidden shadow-2xl relative group">
                <img 
                  src="https://picsum.photos/seed/realestate/1200/800" 
                  alt="San Bartolo Development" 
                  className="w-full h-full object-cover opacity-60 group-hover:scale-105 transition-transform duration-700"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent" />
                <div className="absolute bottom-8 left-8 right-8">
                  <div className="flex justify-between items-end">
                    <div>
                      <p className="text-amber-500 font-bold text-sm uppercase tracking-widest mb-1">Proyecto San Bartolo</p>
                      <p className="text-2xl font-serif font-bold">Tren de Cercanías</p>
                    </div>
                    <div className="text-right">
                      <p className="text-slate-400 text-xs uppercase mb-1">Plusvalía Est.</p>
                      <p className="text-3xl font-bold text-amber-500">+37.5%</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-white/5">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col md:flex-row justify-between items-center gap-8 mb-8">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 gold-gradient rounded-lg flex items-center justify-center">
                <Building2 className="text-white" size={18} />
              </div>
              <span className="text-xl font-serif font-bold">PachaNova</span>
            </div>
            <div className="flex flex-wrap justify-center gap-8 text-slate-400 text-sm">
              <a href="#" className="hover:text-amber-500 transition-colors">Términos de Servicio</a>
              <a href="#" className="hover:text-amber-500 transition-colors">Política de Privacidad</a>
              <a href="#" className="hover:text-amber-500 transition-colors">Estructura del Fideicomiso</a>
              <a href="#" className="hover:text-amber-500 transition-colors">Contacto</a>
            </div>
          </div>
          <div className="pt-8 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-slate-500 text-xs">
              © 2026 PachaNova. Todos los derechos reservados. Inversión Inmobiliaria Segura bajo Ley de Fideicomisos.
            </p>
            <div className="flex gap-4">
              <div className="w-6 h-6 rounded-full bg-white/5 flex items-center justify-center hover:bg-white/10 transition-colors cursor-pointer">
                <Globe size={12} />
              </div>
              <div className="w-6 h-6 rounded-full bg-white/5 flex items-center justify-center hover:bg-white/10 transition-colors cursor-pointer">
                <Shield size={12} />
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
