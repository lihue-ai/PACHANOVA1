import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RefreshCw, Home } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-brand-navy p-6">
          <div className="max-w-md w-full glass-card p-10 text-center">
            <div className="w-20 h-20 bg-amber-500/20 rounded-full flex items-center justify-center mx-auto mb-8">
              <AlertTriangle className="text-amber-500" size={40} />
            </div>
            <h2 className="text-2xl font-serif font-bold text-white mb-4">Algo salió mal</h2>
            <p className="text-slate-400 mb-10 text-sm leading-relaxed">
              Se ha producido un error inesperado en la aplicación. Hemos registrado el incidente para solucionarlo.
            </p>
            
            {this.state.error && (
              <div className="mb-10 p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-left">
                <p className="text-[10px] font-bold text-red-400 uppercase tracking-widest mb-2">Detalles del Error:</p>
                <p className="text-xs font-mono text-red-200 break-words">{this.state.error.message}</p>
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={() => window.location.reload()}
                className="flex items-center justify-center gap-2 py-3.5 bg-white/10 hover:bg-white/20 text-white rounded-xl font-bold transition-all text-sm"
              >
                <RefreshCw size={18} />
                Reintentar
              </button>
              <button
                onClick={() => window.location.href = '/'}
                className="flex items-center justify-center gap-2 py-3.5 gold-gradient text-white rounded-xl font-bold transition-all text-sm shadow-lg shadow-amber-500/20"
              >
                <Home size={18} />
                Inicio
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
