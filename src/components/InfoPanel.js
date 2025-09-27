import React from 'react';
import PanamaFlag from './PanamaFlag';

const InfoPanel = ({ show, onClose }) => {
  if (!show) return null;
  
  return (
    <div className="bg-gray-800 p-4 border-b border-gray-700 slide-in-down">
      <div className="text-center space-y-2">
        <div className="flex items-center justify-center gap-2 mb-3">
          <PanamaFlag size={32} />
        </div>
        
        <div className="text-lg font-semibold text-blue-400">Marca i'o</div>
        <div className="text-sm text-gray-300">Versión 1.0.0</div>
        
        <div className="text-xs text-gray-400 space-y-1">
          <div>© Chris 2025 - Todos los derechos reservados</div>
          <div className="flex items-center justify-center gap-2">
            Desarrollado con ❤️ en Panamá 
            <PanamaFlag size={16} />
          </div>
        </div>
        
        <div className="mt-3 pt-3 border-t border-gray-700">
          <div className="text-xs text-gray-500">
            Calculadora profesional con funciones de tiempo
          </div>
        </div>
        
        {onClose && (
          <button
            onClick={onClose}
            className="mt-2 text-xs text-blue-400 hover:text-blue-300 transition-colors"
          >
            Cerrar
          </button>
        )}
      </div>
    </div>
  );
};

export default InfoPanel;