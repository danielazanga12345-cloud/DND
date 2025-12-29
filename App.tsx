
import React, { useState, useCallback, useEffect } from 'react';
import { Character, Message, DiceType, SaveSlot, MapLocation, RollMode } from './types';
import { INITIAL_CHARACTER, ADVENTURE_INTRO, PREDEFINED_HEROES } from './constants';
import CharacterSheet from './components/CharacterSheet';
import ChatWindow from './components/ChatWindow';
import DiceRoller from './components/DiceRoller';
import WorldMapModal from './components/WorldMapModal';
import LandingScreen from './components/LandingScreen';
import { getDMResponseStream, generateImage } from './services/geminiService';

const App: React.FC = () => {
  const [isLanding, setIsLanding] = useState(true);
  const [character, setCharacter] = useState<Character>(INITIAL_CHARACTER);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [lastRoll, setLastRoll] = useState<any>(null);
  const [showMap, setShowMap] = useState(false);
  const [advStatus, setAdvStatus] = useState({ advantage: false, disadvantage: false });
  const [savedGames, setSavedGames] = useState<SaveSlot[]>([]);
  const [worldMapUrl, setWorldMapUrl] = useState<string>('https://files.catbox.moe/e0t6x4.png');
  const [discoveredLocations, setDiscoveredLocations] = useState<MapLocation[]>([]);
  const [toast, setToast] = useState<{message: string, type: 'success' | 'error'} | null>(null);
  
  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const loadSavesFromStorage = () => {
    const saves = JSON.parse(localStorage.getItem('dnd_saves') || '[]');
    setSavedGames(saves);
  };

  useEffect(() => {
    loadSavesFromStorage();
  }, []);

  const handleSaveGame = () => {
    const newSave: SaveSlot = {
      id: Date.now().toString(),
      name: `${character.name} - ${new Date().toLocaleDateString()}`,
      date: Date.now(),
      character,
      messages,
      worldMapUrl,
      discoveredLocations
    };
    
    const existingSaves = JSON.parse(localStorage.getItem('dnd_saves') || '[]');
    // Mantieni solo gli ultimi 10 salvataggi
    const updatedSaves = [newSave, ...existingSaves].slice(0, 10);
    localStorage.setItem('dnd_saves', JSON.stringify(updatedSaves));
    setSavedGames(updatedSaves);
    showToast("📜 Cronaca salvata con successo!");
  };

  const handleDeleteSave = (id: string) => {
    const updatedSaves = savedGames.filter(s => s.id !== id);
    localStorage.setItem('dnd_saves', JSON.stringify(updatedSaves));
    setSavedGames(updatedSaves);
    showToast("Cancellato.", 'error');
  };

  const handleSendMessage = async (text: string, diceResult?: Message['diceRoll']) => {
    const userMessage: Message = { role: 'user', text, timestamp: Date.now(), diceRoll: diceResult };
    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setIsLoading(true);

    let rollLog = undefined;
    if (diceResult) {
      const modeInfo = diceResult.rollMode !== 'NORMAL' ? ` (MODO: ${diceResult.rollMode}, Dadi: ${diceResult.result}, ${diceResult.secondResult})` : '';
      rollLog = `[TIRO: ${diceResult.total}${modeInfo}, Bonus: ${diceResult.modifier >= 0 ? '+' : ''}${diceResult.modifier}]`;
    }

    const streamingTimestamp = Date.now() + 1;
    const modelPlaceholder: Message = { role: 'model', text: "", timestamp: streamingTimestamp, isStreaming: true };
    setMessages(prev => [...prev, modelPlaceholder]);

    const { fullText, imagePrompt } = await getDMResponseStream(
      updatedMessages, 
      character, 
      text, 
      rollLog, 
      (currentFullText) => {
        setMessages(prev => prev.map(m => m.timestamp === streamingTimestamp ? { ...m, text: currentFullText } : m));
      }
    );

    setIsLoading(false);
    setMessages(prev => prev.map(m => m.timestamp === streamingTimestamp ? { ...m, text: fullText, isStreaming: false } : m));

    if (imagePrompt) {
      generateImage(imagePrompt).then(img => {
        if (img) setMessages(prev => prev.map(m => m.timestamp === streamingTimestamp ? { ...m, imageUrl: img } : m));
      });
    }

    const newPlaceMatches = Array.from(fullText.matchAll(/\[NEW_PLACE:\s*(.*?)\s*\|\s*(.*?)\]/g));
    newPlaceMatches.forEach(match => {
      const pName = match[1];
      const pDesc = match[2];
      if (!discoveredLocations.some(l => l.name === pName)) {
        generateImage(`Fantasy location: ${pName}. ${pDesc}`).then(img => {
          if (img) setDiscoveredLocations(prev => [...prev, { id: Date.now().toString(), name: pName, description: pDesc, imageUrl: img }]);
        });
      }
    });
  };

  const handleRoll = (type: DiceType, count: number, modifier: number, label?: string) => {
    const d1 = Math.floor(Math.random() * type) + 1;
    let finalTotal = d1 + modifier;
    const diceInfo = { type: label || `${count}d${type}`, result: d1, modifier, total: finalTotal, rollMode: 'NORMAL' as RollMode };
    setLastRoll(diceInfo);
    handleSendMessage(label ? `Eseguo ${label}: ${finalTotal}` : `Lancio ${count}d${type}: ${finalTotal}`, diceInfo);
  };

  const handleDeathSave = (isSuccess: boolean, isCrit?: boolean) => {
    setCharacter(prev => {
      const next = { ...prev };
      if (isSuccess) {
        if (isCrit) {
          next.hp.current = 1;
          next.deathSaves = { success: 0, failure: 0 };
          showToast("🌟 Miracolo! Ti rialzi con 1 PF.");
        } else {
          next.deathSaves.success += 1;
          if (next.deathSaves.success >= 3) {
            next.hp.current = 1; 
            next.deathSaves = { success: 0, failure: 0 };
            showToast("💪 Ti sei stabilizzato!");
          }
        }
      } else {
        next.deathSaves.failure += isCrit ? 2 : 1;
        if (next.deathSaves.failure >= 3) {
          alert("L'oscurità ti ha preso.");
          goHome();
        }
      }
      return next;
    });
  };

  const goHome = useCallback(() => {
    setMessages([]);
    setDiscoveredLocations([]);
    setLastRoll(null);
    setIsLanding(true);
    loadSavesFromStorage();
  }, []);

  if (isLanding) return (
    <LandingScreen 
      heroes={PREDEFINED_HEROES} 
      onSelectHero={hero => { 
        const welcomeText = ADVENTURE_INTRO.replace("{NAME}", hero.name).replace(/\[NEW_PLACE:.*?\]/g, "").trim();
        const initialMsg: Message = { role: 'model', text: welcomeText, timestamp: Date.now() };
        setCharacter(hero); 
        setMessages([initialMsg]); 
        setIsLanding(false);
      }} 
      savedGames={savedGames} 
      onLoadSave={s => { 
        setCharacter(s.character); 
        setMessages(s.messages); 
        setWorldMapUrl(s.worldMapUrl); 
        setDiscoveredLocations(s.discoveredLocations); 
        setIsLanding(false); 
        showToast("Cronaca caricata!");
      }} 
      onDeleteSave={handleDeleteSave}
    />
  );

  return (
    <div className="flex flex-col h-full bg-slate-950 text-slate-100 relative overflow-hidden">
      {toast && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 z-[100] pointer-events-none animate-in slide-in-from-top-10 duration-500">
          <div className={`px-8 py-4 rounded-2xl shadow-2xl border backdrop-blur-xl flex items-center gap-3 font-cinzel text-sm font-bold tracking-widest ${toast.type === 'success' ? 'bg-emerald-900/90 border-emerald-500 text-emerald-100' : 'bg-red-900/90 border-red-500 text-red-100'}`}>
             {toast.message}
          </div>
        </div>
      )}

      <header className="bg-slate-900 border-b border-slate-800 p-4 flex justify-between items-center z-20 shrink-0">
        <div className="flex items-center gap-4">
          <button onClick={goHome} className="w-10 h-10 bg-amber-600 rounded-lg flex items-center justify-center font-cinzel text-xl text-slate-900 font-bold shadow-lg shadow-amber-900/20">DM</button>
          <div className="hidden sm:block">
            <h1 className="font-cinzel text-amber-500 font-bold uppercase tracking-widest text-xs">{character.name}</h1>
          </div>
        </div>
        <div className="flex gap-2">
          <button onClick={handleSaveGame} className="px-4 py-2 bg-emerald-700 hover:bg-emerald-600 transition-colors text-[10px] font-black rounded-lg uppercase shadow-lg shadow-emerald-900/20">💾 SALVA</button>
          <button onClick={() => setShowMap(true)} className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 transition-colors text-[10px] font-black rounded-lg uppercase shadow-lg shadow-indigo-900/20">🗺️ MAPPA</button>
          <button onClick={goHome} className="px-4 py-2 bg-slate-800 hover:bg-slate-700 transition-colors text-[10px] font-black rounded-lg uppercase border border-slate-700">🏠 HOME</button>
        </div>
      </header>
      
      <div className="flex flex-1 overflow-hidden">
        <CharacterSheet character={character} onUpdateHp={a => setCharacter(p => ({...p, hp: {...p.hp, current: Math.min(p.hp.max, Math.max(0, p.hp.current+a))}}))} onRoll={handleRoll} onDeathSave={handleDeathSave} toggleInspiration={() => setCharacter(p => ({...p, inspiration: !p.inspiration}))} />
        <main className="flex-1 flex flex-col relative overflow-hidden h-full">
          <ChatWindow messages={messages} isLoading={isLoading} onSendMessage={handleSendMessage} />
        </main>
        <DiceRoller onRoll={handleRoll} lastRoll={lastRoll} character={character} advStatus={advStatus} setAdvStatus={setAdvStatus} />
      </div>
      {showMap && <WorldMapModal worldMapUrl={worldMapUrl} locations={discoveredLocations} onClose={() => setShowMap(false)} />}
    </div>
  );
};

export default App;
