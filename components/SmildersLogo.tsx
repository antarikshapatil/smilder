import React from 'react';

export const SmildersLogo: React.FC<{ className?: string }> = ({ className = "w-12 h-12" }) => {
  return (
    <svg 
      viewBox="0 0 100 100" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      className={className}
    >
      {/* Yellow Skyscraper */}
      <path d="M30,90 L30,20 L70,20 L70,90" fill="#F59E0B" stroke="#B45309" strokeWidth="3" /> {/* Main Tower */}
      <path d="M30,20 L50,10 L70,20" fill="#F59E0B" stroke="#B45309" strokeWidth="3" /> {/* Roof Spire Base */}
      <line x1="50" y1="10" x2="50" y2="2" stroke="#B45309" strokeWidth="2" /> {/* Antenna */}
      
      {/* Windows Grid */}
      <rect x="38" y="30" width="6" height="8" fill="#FFF" fillOpacity="0.8" />
      <rect x="56" y="30" width="6" height="8" fill="#FFF" fillOpacity="0.8" />
      
      <rect x="38" y="45" width="6" height="8" fill="#FFF" fillOpacity="0.8" />
      <rect x="56" y="45" width="6" height="8" fill="#FFF" fillOpacity="0.8" />
      
      <rect x="38" y="60" width="6" height="8" fill="#FFF" fillOpacity="0.8" />
      <rect x="56" y="60" width="6" height="8" fill="#FFF" fillOpacity="0.8" />
      
      <rect x="38" y="75" width="6" height="8" fill="#FFF" fillOpacity="0.8" />
      <rect x="56" y="75" width="6" height="8" fill="#FFF" fillOpacity="0.8" />

      {/* Ground Line */}
      <line x1="10" y1="90" x2="90" y2="90" stroke="#B45309" strokeWidth="4" />
    </svg>
  );
};