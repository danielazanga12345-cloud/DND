
export type AbilityType = 'Forza' | 'Destrezza' | 'Costituzione' | 'Intelligenza' | 'Saggezza' | 'Carisma';

export interface Skill {
  name: string;
  ability: AbilityType;
  isProficient: boolean;
  bonus: number;
}

export interface AbilityScores {
  Forza: number;
  Destrezza: number;
  Costituzione: number;
  Intelligenza: number;
  Saggezza: number;
  Carisma: number;
}

export interface Spell {
  id: string;
  name: string;
  level: number;
  description: string;
  longDescription: string;
  isPrepared: boolean;
}

export interface MapLocation {
  id: string;
  name: string;
  description: string;
  imageUrl: string;
}

export interface Character {
  name: string;
  race: string;
  class: string;
  level: number;
  alignment: string;
  backgroundName: string;
  hp: { current: number; max: number; temp: number };
  hitDice: { current: number; max: number; type: DiceType };
  deathSaves: { success: number; failure: number };
  exhaustion: number; 
  inspiration: boolean;
  ac: number;
  proficiencyBonus: number;
  abilities: AbilityScores;
  skills: Skill[];
  inventory: string[];
  inventoryWeight: number; 
  inventoryCapacity: number; 
  spells: Spell[];
  spellSlots: Record<number, { current: number; max: number }>;
  backgroundStory: string;
  description: string;
  image: string;
  gold: number;
  initiative: number;
  speed: number;
  passivePerception: number;
}

export interface Message {
  role: 'user' | 'model';
  text: string;
  timestamp: number;
  imageUrl?: string;
  isStreaming?: boolean;
  diceRoll?: {
    type: string;
    result: number;
    modifier: number;
    total: number;
    rollMode: RollMode;
    secondResult?: number;
    individualRolls?: number[];
  };
}

export interface SaveSlot {
  id: string;
  name: string;
  date: number;
  character: Character;
  messages: Message[];
  worldMapUrl: string;
  discoveredLocations: MapLocation[];
}

export enum DiceType {
  D4 = 4,
  D6 = 6,
  D8 = 8,
  D10 = 10,
  D12 = 12,
  D20 = 20,
  D100 = 100
}

export type RollMode = 'NORMAL' | 'ADVANTAGE' | 'DISADVANTAGE';
