import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  LifeBuoy, 
  Send, 
  Clock, 
  CheckCircle2, 
  AlertCircle,
  MessageSquare
} from 'lucide-react';
import { motion } from 'motion/react';

interface Ticket {
  id: string;
  subject: string;
  message: string;
  status: 'open' | 'resolved';
  createdAt: string;
}

export default function Support() {
  const { user } = useAuth();
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchTickets = async () => {
    if (!user) return;
    try {
      const res = await fetch(`/api/support/tickets/${user.uid}`);
      const data = await res.json();
      if (Array.isArray(data)) {
        setTickets(data);
      }
    } catch (err) {
      console.error("Error fetching tickets:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !subject || !message) return;

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/support/ticket', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.uid,
          userEmail: user.email,
          subject,
          message
        })
      });
      const data = await res.json();
      if (data.success) {
        setSubject('');
        setMessage('');
        fetchTickets();
      }
    } catch (err) {
      console.error("Error creating ticket:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-10">
      <div className="flex items-center gap-4 mb-2">
        <div className="w-14 h-14 bg-amber-50 rounded-2xl flex items-center justify-center text-brand-gold shadow-lg shadow-amber-500/10">
          <LifeBuoy size={32} />
        </div>
        <div>
          <h2 className="text-4xl font-serif font-bold text-brand-navy">Centro de Soporte</h2>
          <p className="text-slate-500 font-medium mt-1">Atención personalizada para inversores institucionales.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* New Ticket Form */}
        <div className="lg:col-span-1">
          <div className="glass-card p-8 bg-white shadow-2xl border-slate-100 sticky top-24">
            <h3 className="text-xl font-serif font-bold text-brand-navy mb-8 flex items-center gap-3">
              <MessageSquare className="text-brand-gold" size={20} />
              Nueva Consulta
            </h3>
            
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] ml-1">Asunto</label>
                <input 
                  type="text" 
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Ej: Consulta sobre dividendos"
                  className="w-full bg-slate-50 border border-slate-100 rounded-xl py-3.5 px-4 text-sm font-medium outline-none focus:border-brand-gold transition-all"
                  required
                />
              </div>
              
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] ml-1">Mensaje</label>
                <textarea 
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Describa su consulta detalladamente..."
                  rows={5}
                  className="w-full bg-slate-50 border border-slate-100 rounded-xl py-3.5 px-4 text-sm font-medium outline-none focus:border-brand-gold resize-none transition-all"
                  required
                />
              </div>

              <button 
                type="submit"
                disabled={isSubmitting}
                className="w-full gold-gradient text-white font-bold py-4 rounded-2xl shadow-2xl shadow-amber-500/30 hover:scale-[1.02] transition-all flex items-center justify-center gap-3 text-sm disabled:opacity-50"
              >
                {isSubmitting ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <Send size={18} />
                )}
                Enviar Ticket
              </button>
            </form>
          </div>
        </div>

        {/* Tickets List */}
        <div className="lg:col-span-2 space-y-6">
          <h3 className="text-xl font-serif font-bold text-brand-navy flex items-center gap-3 ml-2">
            <Clock className="text-brand-gold" size={20} />
            Historial de Consultas
          </h3>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 gap-4">
              <div className="w-12 h-12 border-4 border-brand-gold/20 border-t-brand-gold rounded-full animate-spin" />
              <p className="text-slate-400 font-bold text-xs uppercase tracking-widest">Cargando historial...</p>
            </div>
          ) : tickets.length === 0 ? (
            <div className="glass-card p-20 text-center bg-white border-dashed border-2 border-slate-100">
              <MessageSquare className="mx-auto text-slate-200 mb-6" size={64} />
              <p className="text-slate-400 italic font-medium">No tiene tickets abiertos actualmente.</p>
            </div>
          ) : (
            <div className="space-y-6">
              {tickets.map((ticket) => (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  key={ticket.id} 
                  className="glass-card p-8 bg-white shadow-xl border-slate-100 hover:shadow-2xl transition-all duration-500 group"
                >
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center gap-3">
                      <span className={`w-3 h-3 rounded-full ${ticket.status === 'open' ? 'bg-brand-gold shadow-[0_0_10px_rgba(181,148,16,0.5)] animate-pulse' : 'bg-emerald-500'}`} />
                      <h4 className="text-lg font-serif font-bold text-brand-navy">{ticket.subject}</h4>
                    </div>
                    <span className={`text-[10px] font-bold px-3 py-1.5 rounded-lg uppercase tracking-widest ${
                      ticket.status === 'open' ? 'bg-amber-50 text-brand-gold border border-amber-100' : 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                    }`}>
                      {ticket.status === 'open' ? 'Abierto' : 'Resuelto'}
                    </span>
                  </div>
                  <p className="text-sm text-slate-600 mb-6 leading-relaxed font-medium line-clamp-3">{ticket.message}</p>
                  <div className="flex justify-between items-center text-[10px] text-slate-400 font-bold uppercase tracking-widest border-t border-slate-50 pt-5">
                    <span className="bg-slate-50 px-2 py-1 rounded">ID: {ticket.id}</span>
                    <span className="flex items-center gap-2">
                      <Clock size={12} />
                      {new Date(ticket.createdAt).toLocaleString()}
                    </span>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
