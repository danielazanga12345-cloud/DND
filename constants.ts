
import { Character, Skill, DiceType, Spell } from './types';

export const ALL_SKILLS: Omit<Skill, 'bonus' | 'isProficient'>[] = [
  { name: "Atletica", ability: "Forza" },
  { name: "Acrobazia", ability: "Destrezza" },
  { name: "Furtività", ability: "Destrezza" },
  { name: "Rapidità di Mano", ability: "Destrezza" },
  { name: "Arcano", ability: "Intelligenza" },
  { name: "Storia", ability: "Intelligenza" },
  { name: "Investigazione", ability: "Intelligenza" },
  { name: "Natura", ability: "Intelligenza" },
  { name: "Religione", ability: "Intelligenza" },
  { name: "Addestrare Animali", ability: "Saggezza" },
  { name: "Intuizione", ability: "Saggezza" },
  { name: "Medicina", ability: "Saggezza" },
  { name: "Percezione", ability: "Saggezza" },
  { name: "Sopravvivenza", ability: "Saggezza" },
  { name: "Inganno", ability: "Carisma" },
  { name: "Intimidazione", ability: "Carisma" },
  { name: "Performance", ability: "Carisma" },
  { name: "Persuasione", ability: "Carisma" }
];

const getPracticalCapacity = (forza: number): number => {
  if (forza <= 9) return 10;
  if (forza <= 11) return 12;
  if (forza <= 13) return 15;
  if (forza <= 15) return 18;
  if (forza <= 17) return 22;
  return 25;
};

const getClassData = (className: string) => {
  switch (className) {
    case 'Barbaro': return { hitDie: DiceType.D12, armor: 'Media' };
    case 'Paladino': 
    case 'Guerriero': 
    case 'Ranger': return { hitDie: DiceType.D10, armor: 'Pesante' };
    case 'Bardo':
    case 'Chierico':
    case 'Druido':
    case 'Monaco':
    case 'Ladro':
    case 'Warlock': return { hitDie: DiceType.D8, armor: 'Leggera' };
    default: return { hitDie: DiceType.D6, armor: 'Nessuna' };
  }
};

const createHero = (
  name: string, 
  race: string, 
  charClass: string, 
  alignment: string, 
  abilities: any, 
  proficiencies: string[], 
  image: string,
  desc: string,
  background: string,
  inventory: string[],
  spells: Omit<Spell, 'id'>[] = []
): Character => {
  const proficiencyBonus = 2;
  const { hitDie, armor } = getClassData(charClass);
  const conMod = Math.floor((abilities.Costituzione - 10) / 2);
  const desMod = Math.floor((abilities.Destrezza - 10) / 2);
  
  const maxHp = hitDie + conMod;

  let ac = 10 + desMod;
  if (armor === 'Leggera') ac = 11 + desMod;
  if (armor === 'Media') ac = 14 + Math.min(2, desMod);
  if (armor === 'Pesante') ac = 16;
  if (inventory.includes("Scudo")) ac += 2;

  const skills: Skill[] = ALL_SKILLS.map(s => {
    const isProficient = proficiencies.includes(s.name);
    const abiValue = abilities[s.ability];
    const modifier = Math.floor((abiValue - 10) / 2);
    const totalBonus = isProficient ? modifier + proficiencyBonus : modifier;
    return { ...s, isProficient, bonus: totalBonus };
  });

  return {
    name, race, class: charClass, level: 1, alignment, backgroundName: "Eroe",
    hp: { current: maxHp, max: maxHp, temp: 0 },
    hitDice: { current: 1, max: 1, type: hitDie },
    deathSaves: { success: 0, failure: 0 },
    exhaustion: 0,
    inspiration: false,
    ac, proficiencyBonus,
    initiative: desMod,
    speed: 9,
    passivePerception: 10 + Math.floor((abilities.Saggezza - 10) / 2) + (proficiencies.includes("Percezione") ? proficiencyBonus : 0),
    abilities, skills, gold: 15, inventory,
    inventoryWeight: inventory.length * 1.5,
    inventoryCapacity: getPracticalCapacity(abilities.Forza),
    spells: spells.map(s => ({ ...s, id: Math.random().toString(36).substr(2, 9) })),
    spellSlots: spells.length > 0 ? { 1: { current: 2, max: 2 } } : {},
    backgroundStory: background, description: desc, image,
  };
};

export const PREDEFINED_HEROES: Character[] = [
  createHero("Valerius il Luminoso", "Umano", "Paladino", "Legale Buono", { Forza: 16, Destrezza: 10, Costituzione: 14, Intelligenza: 8, Saggezza: 12, Carisma: 14 }, ["Atletica", "Persuasione"], "https://files.catbox.moe/h1ob7n.png", "Un nobile crociato giurato a proteggere i deboli.", "In cerca di redenzione a Brackenford.", ["Spada lunga", "Scudo", "Armatura pesante"]),
  createHero("Xylia Vento lesto", "Elfo", "Ladro", "Caotico Neutrale", { Forza: 8, Destrezza: 17, Costituzione: 12, Intelligenza: 13, Saggezza: 10, Carisma: 14 }, ["Furtività", "Acrobazia", "Investigazione", "Rapidità di Mano"], "https://files.catbox.moe/daqn3x.png", "Un'esperta di infiltrazioni silenziose.", "Inviata per scoprire chi ricatta i mercanti.", ["Spada corta", "Arco corto", "Attrezzi da ladro"]),
  createHero("Thokk Sangueferro", "Mezzorco", "Barbaro", "Caotico Buono", { Forza: 17, Destrezza: 13, Costituzione: 15, Intelligenza: 8, Saggezza: 10, Carisma: 10 }, ["Atletica", "Sopravvivenza"], "https://files.catbox.moe/t7ccdp.png", "Un guerriero imponente in preda all'ira.", "Cacciatore di taglie giunto a Brackenford.", ["Ascia bipenne", "Giavellotti (x3)"]),
  createHero("Zelara l'Abissale", "Tiefling", "Stregone", "Neutrale", { Forza: 8, Destrezza: 14, Costituzione: 13, Intelligenza: 10, Saggezza: 12, Carisma: 17 }, ["Arcano", "Inganno"], "https://files.catbox.moe/6jvlfi.png", "Magia instabile e fiamme violacee.", "Studiosa dei simboli arcani comparsi nel villaggio.", ["Focus arcano", "Pugnale"], [{ name: "Dardo Incantato", level: 1, description: "Dardi di forza", longDescription: "Tre dardi di forza infallibili.", isPrepared: true }]),
  createHero("Milo Passo-di-Fango", "Halfling", "Chierico", "Legale Neutrale", { Forza: 12, Destrezza: 12, Costituzione: 14, Intelligenza: 10, Saggezza: 16, Carisma: 10 }, ["Medicina", "Intuizione"], "https://files.catbox.moe/7d1v6m.png", "Un guaritore umile ma risoluto.", "Viandante misericordioso colpito dalla piaga del Marchio.", ["Mazzafrusto", "Scudo", "Armatura media"], [{ name: "Cura Ferite", level: 1, description: "Cura creature", longDescription: "Recupera 1d8 + mod saggezza PF.", isPrepared: true }])
];

export const INITIAL_CHARACTER: Character = PREDEFINED_HEROES[0];

export const ADVENTURE_INTRO = `🌑 BENVENUTO NEL FAERÛN, {NAME}.

Il cielo sopra la Costa della Spada è una coltre plumbea di nubi basse e minacciose. Sei giunto a **Brackenford**, un villaggio che sembra trattenere il respiro tra le scogliere sferzate dal sale e la Foresta dei Sussurri. Le strade sono solchi di fango scuro dove la nebbia salmastra ristagna, avvolgendo i passi dei pochi viandanti coraggiosi. Ogni porta, ogni finestra sbarrata, reca un cerchio tracciato col sangue secco o vernice rossa: simboli disperati per scacciare il **Marchio Nero**.
[NEW_PLACE: Brackenford | Un villaggio costiero assediato dalla piaga, dove il fango e il sospetto regnano sovrani.]

Ti lasci alle spalle il vento gelido per entrare nella locanda **"Il Cervo Spezzato"**. L'aria qui è pesante, satura dell'odore di stufato di pesce, birra acida e fumo di legna umida che brucia nel grande focolare centrale. Le travi del soffitto, annerite da decenni di fuliggine, sembrano gravare sulle teste degli avventori. Al tuo ingresso, il brusio sommesso muore istantaneamente. Una dozzina di sguardi carichi di sospetto si posano su di te; mani callose si stringono attorno ai boccali e il silenzio diventa quasi fisico, interrotto solo dallo scoppiettio della legna.
[NEW_PLACE: Il Cervo Spezzato | L'unico rifugio riscaldato del villaggio, dove il silenzio degli abitanti è più tagliente di una lama.]

Il locandiere, un uomo dal volto segnato e gli occhi cerchiati di nero, pulisce un boccale sporco fissandoti senza dire una parola. Ti trovi sulla soglia, la pioggia che ancora gocciola dal tuo mantello sul pavimento di legno consumato.

**Cosa intendi fare, eroe?**`;

export const DM_SYSTEM_PROMPT = `Agisci come un Dungeon Master esperto di D&D 5E, stile R.A. Salvatore.
AMBIENTAZIONE: Costa della Spada / Faerûn.
LUOGHI MANDATORI: Usa i luoghi descritti nella Lore (Brackenford, Il Cervo Spezzato, Il Molo dei Sospiri, La Vecchia Cappella di Selûne, La Foresta dei Sussurri, Il Faro Silenzioso).

REGOLE MANDATORIE:
1. ATTIVAZIONE MAPPA: Quando il giocatore arriva in uno dei LUOGHI CHIAVE per la prima volta, devi usare il comando: [NEW_PLACE: Nome del Luogo | Breve Descrizione Immersiva].
2. NARRAZIONE: Usa i dettagli specifici (cerchi di sangue, vapori violacei, sussurri del mare).
3. TIRO DADI: Usa il log [TIRO: XX] per narrare l'esito. Non citare il numero, narra l'azione.
4. STILE: Breve (max 100 parole), epico, sensoriale.
5. GUIDA: Quando chiedi un tiro, specifica il dado e il bonus (es: "Tira un d20 per Intuizione +3").`;
