
import React, { useState } from 'react';
import { Character, SaveSlot } from '../types';
import AbilityCard from './AbilityCard';

interface LandingScreenProps {
  heroes: Character[];
  onSelectHero: (hero: Character) => void;
  savedGames: SaveSlot[];
  onLoadSave: (slot: SaveSlot) => void;
  onDeleteSave?: (id: string) => void;
}

const getItemSlots = (item: string): number => {
  const lower = item.toLowerCase();
  if (lower.includes("pesante") || lower.includes("spadone") || lower.includes("bipenne")) return 3;
  if (lower.includes("media") || lower.includes("grande") || lower.includes("scudo") || lower.includes("scaglie")) return 2;
  if (lower.includes("zaino") || lower.includes("kit")) return 5;
  return 1;
};

const LandingScreen: React.FC<LandingScreenProps> = ({ heroes, onSelectHero, savedGames, onLoadSave, onDeleteSave }) => {
  const [previewHero, setPreviewHero] = useState<Character | null>(null);
  const [showSavesModal, setShowSavesModal] = useState(false);

  const lastSave = savedGames.length > 0 ? savedGames[0] : null;

  return (
    <div className="h-full w-full bg-slate-950 flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Background Atmosphere */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-1/2 h-1/2 bg-amber-900/10 blur-[120px] rounded-full"></div>
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/dark-matter.png')] opacity-20"></div>
      </div>

      <header className="relative z-10 text-center mb-10 animate-in fade-in slide-in-from-top-4 duration-1000">
        <h1 className="text-5xl md:text-8xl font-cinzel font-bold text-transparent bg-clip-text bg-gradient-to-b from-amber-200 via-amber-500 to-amber-700 tracking-tighter mb-4 drop-shadow-2xl uppercase">
          Ere dell'Avventura
        </h1>
        <p className="text-slate-400 font-medium tracking-[0.3em] uppercase text-xs md:text-sm">
          Costa della Spada • Scegli il tuo Destino
        </p>

        <div className="mt-8 flex flex-col md:flex-row gap-4 justify-center items-center animate-in zoom-in duration-500 delay-500">
          {lastSave && (
            <button 
              onClick={() => onLoadSave(lastSave)}
              className="w-full md:w-auto px-8 py-3 bg-emerald-600 text-white rounded-full text-xs font-black uppercase tracking-widest hover:bg-emerald-500 transition-all shadow-[0_0_20px_rgba(16,185,129,0.3)]"
            >
              ⚡ RIPRENDI: {lastSave.character.name}
            </button>
          )}
          
          <button 
            onClick={() => setShowSavesModal(true)}
            className={`w-full md:w-auto px-8 py-3 bg-slate-900 border border-slate-700 text-slate-400 rounded-full text-xs font-black uppercase tracking-widest hover:border-amber-600/50 hover:text-amber-500 transition-all ${savedGames.length === 0 ? 'opacity-50 cursor-not-allowed' : ''}`}
            disabled={savedGames.length === 0}
          >
            📂 CARICA PARTITA ({savedGames.length})
          </button>
        </div>
      </header>

      <div className="relative z-10 text-center mb-6">
        <h2 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.5em] mb-4">Oppure inizia una nuova storia</h2>
      </div>

      <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 max-w-7xl w-full">
        {heroes.map((hero, idx) => (
          <div 
            key={idx}
            onClick={() => setPreviewHero(hero)}
            className="group relative h-[340px] md:h-[380px] rounded-3xl overflow-hidden cursor-pointer border-2 border-slate-800 hover:border-amber-500/50 transition-all duration-500 hover:-translate-y-2 shadow-2xl"
          >
            <img 
              src={hero.image} 
              alt={hero.name} 
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/10 to-transparent"></div>
            <div className="absolute bottom-0 inset-x-0 p-6 bg-gradient-to-t from-slate-950 to-transparent">
              <h3 className="text-xl font-cinzel text-white font-bold leading-tight">{hero.name}</h3>
              <p className="text-slate-400 text-[10px] uppercase font-bold tracking-tighter mt-1">
                {hero.race} {hero.class}
              </p>
            </div>
          </div>
        ))}
      </div>

      {showSavesModal && (
        <div className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-xl flex items-center justify-center p-4 animate-in fade-in duration-300">
          <div className="bg-slate-900 border border-slate-800 w-full max-w-2xl rounded-3xl p-8 shadow-2xl overflow-hidden flex flex-col max-h-[80vh]">
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-2xl font-cinzel text-amber-500 font-bold uppercase tracking-widest">Le Tue Cronache</h2>
              <button onClick={() => setShowSavesModal(false)} className="text-slate-500 hover:text-white transition-colors p-2">CHIUDI</button>
            </div>
            <div className="flex-1 overflow-y-auto custom-scroll space-y-4 pr-2">
              {savedGames.map(save => (
                <div key={save.id} className="bg-slate-950/50 border border-slate-800 rounded-2xl p-4 flex justify-between items-center hover:border-amber-500/30 transition-all group">
                  <div className="flex gap-4 items-center">
                    <img src={save.character.image} className="w-12 h-12 rounded-lg object-cover border border-slate-800" />
                    <div>
                      <h4 className="font-bold text-slate-100">{save.character.name}</h4>
                      <div className="text-[10px] text-slate-500 uppercase font-black">
                        {new Date(save.date).toLocaleDateString()} - {new Date(save.date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => onLoadSave(save)}
                      className="bg-amber-600/20 text-amber-500 px-4 py-2 rounded-lg text-[10px] font-black uppercase hover:bg-amber-600 hover:text-white transition-all"
                    >
                      CARICA
                    </button>
                    {onDeleteSave && (
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteSave(save.id);
                        }}
                        className="bg-red-900/20 text-red-500 px-4 py-2 rounded-lg text-[10px] font-black uppercase hover:bg-red-900 hover:text-white transition-all"
                      >
                        ELIMINA
                      </button>
                    )}
                  </div>
                </div>
              ))}
              {savedGames.length === 0 && (
                <div className="text-center py-20 text-slate-700 italic font-cinzel">Nessuna cronaca salvata.</div>
              )}
            </div>
          </div>
        </div>
      )}

      {previewHero && (
        <div 
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/90 backdrop-blur-xl animate-in fade-in duration-300 overflow-y-auto pt-4 pb-12 px-4 md:pt-10 md:px-10 custom-scroll"
          onClick={() => setPreviewHero(null)}
        >
          <div 
            className="bg-slate-900 border border-slate-800 w-full max-w-4xl rounded-[32px] overflow-hidden shadow-[0_0_80px_rgba(0,0,0,0.6)] flex flex-col lg:flex-row animate-in zoom-in-95 relative mx-auto my-auto"
            onClick={e => e.stopPropagation()}
          >
            <div className="lg:w-1/3 relative h-72 lg:h-auto bg-slate-950 shrink-0 border-b lg:border-b-0 lg:border-r border-slate-800">
              <img src={previewHero.image} alt={previewHero.name} className="w-full h-full object-cover opacity-90" />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent"></div>
              <div className="absolute bottom-6 left-6 right-6 text-center lg:text-left">
                <h2 className="text-3xl font-cinzel text-white font-bold drop-shadow-lg leading-tight">{previewHero.name}</h2>
                <span className="text-amber-500 font-bold uppercase text-[9px] tracking-widest">{previewHero.race} {previewHero.class}</span>
              </div>
            </div>

            <div className="flex-1 p-6 md:p-10 flex flex-col bg-slate-900/40 min-h-0">
              <div className="flex justify-between items-start mb-10 shrink-0 overflow-x-auto pb-4">
                <div className="flex gap-3 flex-1">
                  {(Object.entries(previewHero.abilities) as [string, number][]).map(([abi, val]) => (
                    <div key={abi} className="shrink-0"><AbilityCard label={abi as any} value={val} /></div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-10 mb-10 overflow-y-auto flex-1 custom-scroll pr-2">
                <div className="space-y-8">
                  <div>
                    <h4 className="text-[10px] uppercase font-black text-amber-600 mb-3 tracking-widest">Descrizione</h4>
                    <p className="text-slate-100 font-medium text-sm leading-relaxed">{previewHero.description}</p>
                  </div>
                  {previewHero.spells.length > 0 && (
                    <div>
                      <h4 className="text-[10px] uppercase font-black text-indigo-500 mb-3 tracking-widest">Magie Iniziali</h4>
                      <div className="flex flex-wrap gap-2">
                        {previewHero.spells.map(s => (
                          <span key={s.id} className="bg-indigo-900/30 text-indigo-400 border border-indigo-500/30 px-2 py-1 rounded text-[10px] font-bold">{s.name}</span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div className="space-y-8">
                  <div className="bg-slate-950/40 rounded-2xl p-6 border border-slate-800 shadow-inner">
                    <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4">Equipaggiamento Iniziale</h4>
                    <ul className="space-y-2 mb-6">
                      {previewHero.inventory.map((item, i) => {
                        const slots = getItemSlots(item);
                        return (
                          <li key={i} className="text-[11px] text-slate-400 flex justify-between items-center bg-slate-800/20 p-2 rounded border border-slate-700/30">
                            <span>{item}</span>
                            <span className="text-slate-600 font-bold">[{slots}]</span>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                </div>
              </div>

              <div className="shrink-0 pt-6">
                <button 
                  onClick={() => onSelectHero(previewHero)}
                  className="w-full bg-gradient-to-r from-amber-700 to-amber-600 hover:from-amber-600 hover:to-amber-500 text-white font-cinzel font-bold py-5 rounded-2xl text-xl tracking-widest transition-all shadow-2xl uppercase"
                >
                  Inizia Avventura
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      
      <footer className="absolute bottom-6 text-slate-700 text-[8px] font-black uppercase tracking-[0.4em]">
        D&D 5E Practical Encumbrance Engine v3.0
      </footer>
    </div>
  );
};

export default LandingScreen;
