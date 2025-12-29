
import React from 'react';
import { AbilityType } from '../types';

interface AbilityCardProps {
  label: AbilityType;
  value: number;
}

const AbilityCard: React.FC<AbilityCardProps> = ({ label, value }) => {
  const modifier = Math.floor((value - 10) / 2);
  // Se il modificatore è positivo aggiungiamo il "+", se è negativo il segno "-" è già presente.
  const modDisplay = modifier >= 0 ? `+${modifier}` : `${modifier}`;

  return (
    <div className="bg-slate-800 border border-slate-700 rounded-lg p-2 text-center shadow-md min-w-[64px] hover:border-slate-600 transition-colors">
      <div className="text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1 leading-none">{label.slice(0, 3)}</div>
      <div className="text-xl font-bold font-cinzel text-white leading-none mb-1">{value}</div>
      <div className="bg-slate-900 rounded-full py-0.5 px-2 inline-block border border-slate-700/50">
        <span className="text-xs font-bold text-emerald-400 font-mono">{modDisplay}</span>
      </div>
    </div>
  );
};

export default AbilityCard;
