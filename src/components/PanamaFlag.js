import React from 'react';

const PanamaFlag = ({ size = 24, className = '' }) => (
  <svg 
    width={size} 
    height={size * 2/3} 
    viewBox="0 0 24 16" 
    className={`inline-block ${className}`}
    role="img"
    aria-label="Bandera de Panamá"
  >
    {/* Cuadrante superior izquierdo - Blanco */}
    <rect width="12" height="8" fill="#ffffff"/>
    
    {/* Cuadrante superior derecho - Rojo */}
    <rect x="12" y="0" width="12" height="8" fill="#da020e"/>
    
    {/* Cuadrante inferior izquierdo - Azul */}
    <rect x="0" y="8" width="12" height="8" fill="#0073ce"/>
    
    {/* Cuadrante inferior derecho - Blanco */}
    <rect x="12" y="8" width="12" height="8" fill="#ffffff"/>
    
    {/* Estrella azul (superior izquierda) */}
    <polygon 
      points="6,2 7,4 9,4 7.5,5.5 8,7 6,6 4,7 4.5,5.5 3,4 5,4" 
      fill="#0073ce"
    />
    
    {/* Estrella roja (inferior derecha) */}
    <polygon 
      points="18,10 19,12 21,12 19.5,13.5 20,15 18,14 16,15 16.5,13.5 15,12 17,12" 
      fill="#da020e"
    />
  </svg>
);

export default PanamaFlag;