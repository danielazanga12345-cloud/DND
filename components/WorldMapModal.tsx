
import React, { useState } from 'react';
import { MapLocation } from '../types';

interface WorldMapModalProps {
  worldMapUrl: string;
  locations: MapLocation[];
  onClose: () => void;
}

const WorldMapModal: React.FC<WorldMapModalProps> = ({ worldMapUrl, locations, onClose }) => {
  const [selectedLocation, setSelectedLocation] = useState<MapLocation | null>(null);

  return (
    <div className="fixed inset-0 z-[60] bg-black/95 backdrop-blur-xl flex flex-col items-center justify-center p-4 md:p-10 animate-in fade-in duration-300">
      <div className="w-full max-w-6xl h-full flex flex-col">
        <div className="flex justify-between items-center mb-6">
          <h2 className="font-cinzel text-3xl text-amber-500 tracking-tighter">Atlas dell'Avventura</h2>
          <button onClick={onClose} className="p-3 bg-slate-800 rounded-full hover:bg-slate-700 transition-all">✖</button>
        </div>

        <div className="flex-1 flex flex-col lg:flex-row gap-8 overflow-hidden">
          {/* Main Map View */}
          <div className="flex-1 bg-slate-900 rounded-3xl border border-slate-800 overflow-hidden relative shadow-inner">
            <img 
              src={selectedLocation ? selectedLocation.imageUrl : worldMapUrl} 
              alt="Mappa" 
              className="w-full h-full object-contain animate-in zoom-in-95 duration-500"
            />
            {selectedLocation && (
              <div className="absolute bottom-6 inset-x-6 bg-slate-900/90 backdrop-blur-md p-6 rounded-2xl border border-amber-500/30">
                <h3 className="text-xl font-cinzel text-amber-500 mb-2">{selectedLocation.name}</h3>
                <p className="text-sm text-slate-300 leading-relaxed">{selectedLocation.description}</p>
                <button 
                  onClick={() => setSelectedLocation(null)}
                  className="mt-4 text-[10px] font-bold uppercase text-slate-500 hover:text-amber-500"
                >
                  ← Torna alla Mappa del Mondo
                </button>
              </div>
            )}
            {!selectedLocation && !worldMapUrl && (
              <div className="h-full flex items-center justify-center text-slate-600 font-cinzel">
                Generazione Mappa in corso...
              </div>
            )}
          </div>

          {/* Locations Sidebar */}
          <div className="w-full lg:w-80 flex flex-col gap-4 overflow-y-auto pr-2 custom-scroll">
            <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-2">Luoghi Scoperti</h3>
            <div className="grid grid-cols-1 gap-3">
              <button 
                onClick={() => setSelectedLocation(null)}
                className={`p-4 rounded-2xl border text-left transition-all ${!selectedLocation ? 'border-amber-500 bg-amber-500/10' : 'border-slate-800 bg-slate-900/50'}`}
              >
                <div className="font-bold text-sm">Mappa del Mondo</div>
                <div className="text-[10px] text-slate-500">Panoramica del Regno</div>
              </button>

              {locations.map(loc => (
                <button 
                  key={loc.id}
                  onClick={() => setSelectedLocation(loc)}
                  className={`p-3 rounded-2xl border text-left transition-all flex gap-3 items-center ${selectedLocation?.id === loc.id ? 'border-amber-500 bg-amber-500/10' : 'border-slate-800 bg-slate-900/50'}`}
                >
                  <div className="w-12 h-12 rounded-lg overflow-hidden border border-slate-700 shrink-0">
                    <img src={loc.imageUrl} className="w-full h-full object-cover" />
                  </div>
                  <div className="overflow-hidden">
                    <div className="font-bold text-sm truncate">{loc.name}</div>
                    <div className="text-[9px] text-slate-500 uppercase tracking-tighter">Luogo Scoperto</div>
                  </div>
                </button>
              ))}

              {locations.length === 0 && (
                <div className="p-10 text-center text-slate-700 italic text-sm">
                  Esplora Brackenford per scoprire nuovi luoghi.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WorldMapModal;
