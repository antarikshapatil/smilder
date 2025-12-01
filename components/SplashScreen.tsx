import React, { useEffect, useState } from 'react';
import { SmildersLogo } from './SmildersLogo';

export const SplashScreen: React.FC<{ onComplete: () => void }> = ({ onComplete }) => {
  const [fade, setFade] = useState(false);

  useEffect(() => {
    const timer1 = setTimeout(() => setFade(true), 2500);
    const timer2 = setTimeout(onComplete, 3000);
    return () => { clearTimeout(timer1); clearTimeout(timer2); };
  }, [onComplete]);

  return (
    <div className={`fixed inset-0 bg-slate-900 z-[100] flex flex-col items-center justify-center transition-opacity duration-500 ${fade ? 'opacity-0' : 'opacity-100'}`}>
      <div className="relative animate-bounce">
        <SmildersLogo className="w-32 h-32 md:w-48 md:h-48" />
      </div>
      
      <div className="mt-8 text-center space-y-2">
          <h1 className="text-4xl md:text-5xl font-bold text-white tracking-tighter">
              SMILDER'S <span className="text-amber-500 font-mono">CORPORATION</span>
          </h1>
          <div className="h-1 w-32 bg-amber-500 mx-auto rounded-full"></div>
          <p className="text-slate-400 text-lg font-mono tracking-widest uppercase mt-4">
              Smilders Smart Builders
          </p>
      </div>

      <div className="absolute bottom-10 text-slate-600 text-xs font-mono">
          Loading Engineering Modules...
      </div>
    </div>
  );
};