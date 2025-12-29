
import React, { useState } from 'react';
import { DiceType, Character, RollMode } from '../types';

interface DiceRollerProps {
  onRoll: (type: DiceType, count: number, modifier: number, label?: string) => void;
  lastRoll: any;
  character: Character;
  advStatus: { advantage: boolean; disadvantage: boolean };
  setAdvStatus: React.Dispatch<React.SetStateAction<{ advantage: boolean; disadvantage: boolean }>>;
}

const DiceRoller: React.FC<DiceRollerProps> = ({ onRoll, lastRoll, character, advStatus, setAdvStatus }) => {
  const [modifier, setModifier] = useState(0);
  const [diceCount, setDiceCount] = useState(1);
  const diceList = [DiceType.D4, DiceType.D6, DiceType.D8, DiceType.D10, DiceType.D12, DiceType.D20, DiceType.D100];

  const getAbilityModifier = (score: number) => Math.floor((score - 10) / 2);

  const applyAbilityMod = (score: number) => {
    setModifier(getAbilityModifier(score));
  };

  const clearDice = () => {
    setDiceCount(1);
    setModifier(0);
    setAdvStatus({ advantage: false, disadvantage: false });
  };

  const isCancelled = advStatus.advantage && advStatus.disadvantage;

  return (
    <div className="h-full bg-slate-900 border-l border-slate-800 p-5 w-72 shrink-0 hidden md:flex flex-col overflow-hidden shadow-2xl">
      <div className="flex justify-between items-center border-b border-slate-800 pb-2 mb-4 shrink-0">
        <h3 className="text-lg font-cinzel text-amber-500 font-bold">Torre dei Dadi</h3>
        <button onClick={clearDice} className="text-[9px] font-black text-slate-600 hover:text-red-500 transition-colors uppercase">Reset</button>
      </div>
      
      <div className="flex-1 overflow-y-auto custom-scroll pr-1 space-y-6 pb-6">
        {/* Quantità Dadi (Ignorata se Vantaggio/Svantaggio è attivo su d20) */}
        <div className="bg-slate-950/50 p-4 rounded-2xl border border-slate-800 space-y-3 shadow-inner">
          <div className="flex justify-between items-center">
            <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Quantità</span>
            <span className="text-sm font-mono text-amber-500 font-bold bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">{diceCount} Dadi</span>
          </div>
          <div className="flex gap-1.5">
            {[1, 2, 3, 4].map(n => (
              <button 
                key={n}
                onClick={() => setDiceCount(n)}
                className={`flex-1 py-2 rounded-lg text-[11px] font-bold border transition-all ${diceCount === n ? 'bg-amber-600 border-amber-500 text-white shadow-lg shadow-amber-900/30' : 'bg-slate-900 border-slate-700 text-slate-500 hover:border-slate-500'}`}
              >
                {n}
              </button>
            ))}
          </div>
        </div>

        {/* Modalità d20 (Vantaggio/Svantaggio) */}
        <div className="bg-slate-950/50 p-4 rounded-2xl border border-slate-800 space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Meccanica 5e</span>
            {isCancelled && <span className="text-[8px] font-bold text-amber-500 uppercase animate-pulse">Cancellati!</span>}
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button 
              onClick={() => setAdvStatus(prev => ({ ...prev, advantage: !prev.advantage }))} 
              className={`py-2 rounded-lg text-[9px] font-black border transition-all ${advStatus.advantage ? 'bg-emerald-600 border-emerald-500 text-white shadow-lg shadow-emerald-900/30' : 'bg-slate-900 border-slate-700 text-slate-500 hover:border-slate-500'}`}
            >
              VANTAGGIO
            </button>
            <button 
              onClick={() => setAdvStatus(prev => ({ ...prev, disadvantage: !prev.disadvantage }))} 
              className={`py-2 rounded-lg text-[9px] font-black border transition-all ${advStatus.disadvantage ? 'bg-red-600 border-red-500 text-white shadow-lg shadow-red-900/30' : 'bg-slate-900 border-slate-700 text-slate-500 hover:border-slate-500'}`}
            >
              SVANTAGGIO
            </button>
          </div>
          <p className="text-[8px] text-slate-600 italic text-center px-1">
            "Sceglie il migliore o peggiore tra 2 dadi, aggiungendo il bonus."
          </p>
        </div>

        {/* Lista Dadi */}
        <div className="grid grid-cols-2 gap-2.5">
          {diceList.map(d => (
            <button 
              key={d} 
              onClick={() => onRoll(d, diceCount, modifier)} 
              className="bg-slate-800/80 hover:bg-slate-700 border-2 border-slate-700/50 p-4 rounded-2xl flex flex-col items-center group transition-all active:scale-95 shadow-md relative overflow-hidden"
            >
              <span className="text-sm font-black text-slate-300 group-hover:text-amber-500 font-cinzel tracking-tighter">
                {(d === DiceType.D20 && (advStatus.advantage || advStatus.disadvantage)) ? 'CHECK' : `${diceCount}d${d}`}
              </span>
            </button>
          ))}
        </div>

        {/* Modificatore Rapido */}
        <div className="bg-slate-950/50 p-4 rounded-2xl border border-slate-800 space-y-4">
          <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block">Bonus Caratteristica</label>
          <div className="grid grid-cols-2 gap-2">
            {(Object.entries(character.abilities) as [string, number][]).map(([abi, val]) => {
              const mod = getAbilityModifier(val);
              return (
                <button 
                  key={abi}
                  onClick={() => applyAbilityMod(val)}
                  className={`py-2 rounded-xl bg-slate-900 border border-slate-700 text-[10px] font-bold text-slate-400 hover:border-amber-500 hover:text-amber-500 transition-all uppercase flex justify-between px-3 items-center ${modifier === mod ? 'border-amber-500/50 bg-amber-500/5 text-amber-500' : ''}`}
                >
                  <span>{abi.slice(0, 3)}</span>
                  <span className="font-mono">{mod >= 0 ? '+' : ''}{mod}</span>
                </button>
              );
            })}
          </div>
        </div>

        {lastRoll && (
          <div className="bg-slate-950 p-5 rounded-3xl border-2 border-amber-500/40 text-center animate-in zoom-in-95 shadow-[0_0_30px_rgba(245,158,11,0.15)] relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-b from-amber-500/5 to-transparent pointer-events-none"></div>
            <div className="text-[10px] text-amber-500/60 uppercase font-black tracking-[0.2em] mb-1">
              {lastRoll.rollMode !== 'NORMAL' ? `Tiro con ${lastRoll.rollMode}` : lastRoll.type}
            </div>
            <div className="text-5xl font-cinzel font-black text-white my-2 drop-shadow-[0_0_15px_rgba(255,255,255,0.4)] group-hover:scale-110 transition-transform duration-500">
              {lastRoll.total}
            </div>
            <div className="text-[10px] text-slate-400 font-mono bg-slate-900/80 p-2 rounded-xl border border-slate-800/50 inline-block w-full">
              {lastRoll.secondResult !== undefined ? (
                <div className="flex flex-col gap-1">
                   <div className="flex justify-around items-center">
                      <span className={`px-2 py-0.5 rounded ${lastRoll.rollMode === 'ADVANTAGE' ? (lastRoll.result >= lastRoll.secondResult ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'opacity-40 line-through') : (lastRoll.result <= lastRoll.secondResult ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'opacity-40 line-through')}`}>
                        Dado 1: {lastRoll.result}
                      </span>
                      <span className={`px-2 py-0.5 rounded ${lastRoll.rollMode === 'ADVANTAGE' ? (lastRoll.secondResult > lastRoll.result ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'opacity-40 line-through') : (lastRoll.secondResult < lastRoll.result ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'opacity-40 line-through')}`}>
                        Dado 2: {lastRoll.secondResult}
                      </span>
                   </div>
                   <div className="text-amber-500/70 border-t border-slate-800 pt-1 mt-1">Bonus: {lastRoll.modifier >= 0 ? `+${lastRoll.modifier}` : `${lastRoll.modifier}`}</div>
                </div>
              ) : (
                <div>Dado: <span className="text-white font-bold">{lastRoll.result}</span> | Bonus: {lastRoll.modifier >= 0 ? `+${lastRoll.modifier}` : `${lastRoll.modifier}`}</div>
              )}
            </div>
          </div>
        )}
      </div>
      
      <div className="pt-4 text-center border-t border-slate-800 mt-auto shrink-0">
        <p className="text-[10px] text-slate-600 font-black uppercase tracking-[0.5em] opacity-50">D&D ENGINE v5.1</p>
      </div>
    </div>
  );
};

export default DiceRoller;
