
import React, { useState } from 'react';
import { Character, DiceType, Skill, Spell } from '../types';
import AbilityCard from './AbilityCard';

interface CharacterSheetProps {
  character: Character;
  onUpdateHp: (amount: number) => void;
  onRoll: (type: DiceType, count: number, modifier: number, label?: string) => void;
  onDeathSave: (success: boolean, crit?: boolean) => void;
  toggleInspiration: () => void;
}

const getItemSlots = (item: string): number => {
  const lower = item.toLowerCase();
  if (lower.includes("pesante") || lower.includes("spadone") || lower.includes("bipenne")) return 3;
  if (lower.includes("media") || lower.includes("grande") || lower.includes("scudo") || lower.includes("scaglie")) return 2;
  if (lower.includes("zaino") || lower.includes("kit")) return 5;
  return 1;
};

const CharacterSheet: React.FC<CharacterSheetProps> = ({ character, onUpdateHp, onRoll, onDeathSave, toggleInspiration }) => {
  const [activeTab, setActiveTab] = useState<'skills' | 'spells' | 'inventory'>('skills');
  const hpPercent = (character.hp.current / character.hp.max) * 100;
  const isUnconscious = character.hp.current === 0;

  const currentInventorySlots = character.inventory.reduce((sum, item) => sum + getItemSlots(item), 0);
  const invPercent = (currentInventorySlots / character.inventoryCapacity) * 100;

  const rollDeathSave = () => {
    const roll = Math.floor(Math.random() * 20) + 1;
    if (roll === 20) onDeathSave(true, true);
    else if (roll === 1) onDeathSave(false, true);
    else if (roll >= 10) onDeathSave(true);
    else onDeathSave(false);
  };

  return (
    <div className="h-full bg-slate-900 border-r border-slate-800 p-5 overflow-y-auto w-80 shrink-0 hidden lg:block custom-scroll">
      <div className="relative mb-6 rounded-2xl overflow-hidden border border-slate-700 shadow-xl group">
        <img src={character.image} className="w-full h-48 object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 p-4 flex flex-col justify-end">
          <h2 className="text-xl font-cinzel font-bold text-white leading-tight">{character.name}</h2>
          <p className="text-amber-500 text-[10px] uppercase font-bold tracking-widest">{character.race} {character.class}</p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 mb-6">
        {(Object.entries(character.abilities) as [any, number][]).map(([abi, val]) => (
          <div key={abi} onClick={() => onRoll(DiceType.D20, 1, Math.floor((val-10)/2), abi)} className="cursor-pointer transition-transform active:scale-95">
            <AbilityCard label={abi} value={val} />
          </div>
        ))}
      </div>

      <div className="space-y-4">
        <section className="bg-slate-800/50 p-4 rounded-xl border border-slate-700 shadow-lg">
          <div className="flex justify-between items-center mb-1 text-[10px] font-bold uppercase text-slate-500">
            <span>Salute</span>
            <span className="text-white font-mono">{character.hp.current} / {character.hp.max}</span>
          </div>
          <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden mb-4 border border-slate-800">
            <div className={`h-full transition-all duration-500 ${hpPercent < 30 ? 'bg-red-500 shadow-[0_0_8px_#ef4444]' : 'bg-emerald-500 shadow-[0_0_8px_#10b981]'}`} style={{ width: `${hpPercent}%` }}></div>
          </div>

          <div className="flex justify-between items-center mb-1 text-[10px] font-bold uppercase text-slate-500">
            <span>Carico Zaino</span>
            <span className={`font-mono font-bold ${invPercent > 90 ? 'text-red-500' : 'text-amber-400'}`}>
              {currentInventorySlots} / {character.inventoryCapacity}
            </span>
          </div>
          <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden mb-4 border border-slate-800">
            <div 
              className={`h-full transition-all duration-500 ${invPercent > 90 ? 'bg-red-500' : 'bg-amber-600'}`} 
              style={{ width: `${Math.min(100, invPercent)}%` }}
            ></div>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="bg-slate-950 p-2 rounded-lg border border-slate-800">
              <div className="text-[7px] text-slate-500 uppercase font-black">CA</div>
              <div className="font-bold text-amber-500 text-base">{character.ac}</div>
            </div>
            <div className="bg-slate-950 p-2 rounded-lg border border-slate-800">
              <div className="text-[7px] text-slate-500 uppercase font-black">Dadi Vita</div>
              <div className="font-bold text-emerald-500 text-base">{character.hitDice.current}d{character.hitDice.type}</div>
            </div>
            <div className="bg-slate-950 p-2 rounded-lg border border-slate-800">
              <div className="text-[7px] text-slate-500 uppercase font-black">Competenza</div>
              <div className="font-bold text-indigo-400 text-base">+{character.proficiencyBonus}</div>
            </div>
          </div>
        </section>

        {isUnconscious && (
          <section className="bg-red-950/40 p-4 rounded-xl border border-red-500/50 animate-pulse">
            <h3 className="text-[10px] font-black text-red-500 uppercase mb-3 text-center tracking-widest">Salvezza Morte</h3>
            <div className="flex justify-around mb-4">
               <div className="flex flex-col items-center gap-1">
                <span className="text-[8px] text-emerald-500 font-bold">SUC</span>
                <div className="flex gap-1">
                  {[...Array(3)].map((_, i) => <div key={i} className={`w-3 h-3 rounded-full border border-emerald-500 ${i < character.deathSaves.success ? 'bg-emerald-500' : ''}`}></div>)}
                </div>
              </div>
              <div className="flex flex-col items-center gap-1">
                <span className="text-[8px] text-red-500 font-bold">FAL</span>
                <div className="flex gap-1">
                  {[...Array(3)].map((_, i) => <div key={i} className={`w-3 h-3 rounded-full border border-red-500 ${i < character.deathSaves.failure ? 'bg-red-500' : ''}`}></div>)}
                </div>
              </div>
            </div>
            <button onClick={rollDeathSave} className="w-full bg-red-600 hover:bg-red-500 text-white py-2 rounded font-bold text-xs uppercase shadow-lg shadow-red-900/40 transition-all">Tira Salvezza</button>
          </section>
        )}

        <div className="flex gap-2">
          <button onClick={toggleInspiration} className={`flex-1 p-2 rounded-lg border text-[10px] font-bold transition-all ${character.inspiration ? 'bg-amber-500 border-amber-400 text-slate-900 shadow-[0_0_15px_rgba(245,158,11,0.5)]' : 'bg-slate-800 border-slate-700 text-slate-500'}`}>
            {character.inspiration ? '🌟 ISPIRATO' : 'ISPIRAZIONE'}
          </button>
          <div className="flex-1 bg-slate-800 p-2 rounded-lg border border-slate-700 flex flex-col items-center justify-center">
            <span className="text-[8px] text-slate-500 uppercase font-black">Esaustione</span>
            <span className={`font-bold text-xs ${character.exhaustion > 0 ? 'text-red-500' : 'text-slate-400'}`}>Lvl {character.exhaustion}</span>
          </div>
        </div>

        <nav className="flex gap-1 bg-slate-950 p-1 rounded-lg border border-slate-800 shrink-0">
          {(['skills', 'spells', 'inventory'] as const).map(tab => (
            <button 
              key={tab} 
              onClick={() => setActiveTab(tab)}
              className={`flex-1 py-1.5 rounded-md text-[9px] font-black uppercase transition-all ${activeTab === tab ? 'bg-amber-600 text-white' : 'text-slate-500 hover:text-slate-300'}`}
            >
              {tab === 'skills' ? 'Abilità' : tab === 'spells' ? 'Magia' : 'Zaino'}
            </button>
          ))}
        </nav>

        <section className="bg-slate-800/50 p-4 rounded-xl border border-slate-700 h-64 flex flex-col">
          <div className="flex-1 overflow-y-auto custom-scroll pr-2">
            {activeTab === 'skills' && (
              <div className="space-y-1.5">
                {character.skills.map((skill, i) => {
                  const mod = Math.floor((character.abilities[skill.ability] - 10) / 2);
                  const breakdown = `${mod >= 0 ? '+' : ''}${mod} ${skill.ability.slice(0, 3)}${skill.isProficient ? ` +${character.proficiencyBonus} COMP` : ''}`;
                  
                  return (
                    <div key={i} onClick={() => onRoll(DiceType.D20, 1, skill.bonus, skill.name)} className="flex justify-between items-center text-[10px] cursor-pointer hover:bg-slate-700/50 p-1.5 rounded transition-colors group relative">
                      <div className="flex items-center gap-2">
                        <div className={`w-1.5 h-1.5 rounded-full ${skill.isProficient ? 'bg-amber-500 shadow-[0_0_5px_rgba(245,158,11,0.5)]' : 'bg-slate-700 opacity-30'}`}></div>
                        <span className={`${skill.isProficient ? 'text-amber-400 font-bold' : 'text-slate-400'} group-hover:text-white`}>{skill.name}</span>
                      </div>
                      
                      {/* Tooltip con calcolo bonus */}
                      <div className="absolute left-0 bottom-full mb-1 hidden group-hover:block z-50 bg-slate-950 border border-slate-700 text-[8px] px-2 py-1 rounded shadow-xl text-slate-400 whitespace-nowrap pointer-events-none uppercase tracking-tighter font-bold">
                        {breakdown}
                      </div>

                      <span className={`font-mono px-1.5 rounded ${skill.isProficient ? 'bg-amber-900/40 text-amber-300 border border-amber-600/30' : 'bg-slate-900 text-slate-300'}`}>
                        {skill.bonus >= 0 ? `+${skill.bonus}` : skill.bonus}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}

            {activeTab === 'spells' && (
              <div className="space-y-3">
                {(Object.entries(character.spellSlots) as [string, { current: number; max: number }][]).map(([lvl, slots]) => (
                  <div key={lvl} className="border-b border-slate-700 pb-2 last:border-0">
                    <div className="flex justify-between text-[9px] font-black text-amber-500/60 uppercase mb-2">
                      <span>Livello {lvl}</span>
                      <span>Slot: {slots.current}/{slots.max}</span>
                    </div>
                    {character.spells.filter(s => s.level === Number(lvl)).map(spell => (
                      <div key={spell.id} className="mb-2 last:mb-0 bg-slate-900/40 p-2 rounded border border-slate-800">
                        <div className="flex justify-between items-center">
                          <span className="text-[10px] font-bold text-slate-200">{spell.name}</span>
                          <button className="text-[8px] bg-indigo-600/30 text-indigo-400 px-1 rounded border border-indigo-500/30">Lancia</button>
                        </div>
                        <p className="text-[8px] text-slate-500 italic mt-1">{spell.description}</p>
                      </div>
                    ))}
                  </div>
                ))}
                {character.spells.length === 0 && (
                  <div className="text-center text-slate-600 text-[10px] py-10 uppercase italic font-bold">Nessun incantesimo conosciuto</div>
                )}
              </div>
            )}

            {activeTab === 'inventory' && (
              <div className="space-y-1">
                {character.inventory.map((item, i) => {
                  const slots = getItemSlots(item);
                  return (
                    <div key={i} className="flex justify-between text-[10px] text-slate-400 py-1.5 border-b border-slate-800/50 last:border-0 items-center">
                      <span className="truncate pr-2">{item}</span>
                      <span className="font-bold text-[9px] bg-slate-900 px-1 rounded text-slate-600 whitespace-nowrap">{slots} SL</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};

export default CharacterSheet;
