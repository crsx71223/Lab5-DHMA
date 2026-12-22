export type Language = 'en' | 'tr';
export type ThemeMode = 'light' | 'dark';
export type CharacterClass = 'warrior' | 'mage' | 'rogue';
export type ItemId =
  | 'sword'
  | 'staff'
  | 'dagger'
  | 'potion'
  | 'rustyKey'
  | 'ancientRelic';

export type StoryNodeId =
  | 'start'
  | 'shrine'
  | 'torchTunnel'
  | 'combat'
  | 'vault'
  | 'endingVictory'
  | 'endingCursed'
  | 'endingDefeat';

export interface CharacterState {
  name: string;
  characterClass: CharacterClass;
  hp: number;
  maxHp: number;
  inventory: ItemId[];
}

export interface ChoiceEffect {
  hpDelta?: number;
  addItem?: ItemId;
  removeItem?: ItemId;
}

export interface StoryChoice {
  id: string;
  labelKey: string;
  nextNode: StoryNodeId;
  effect?: ChoiceEffect;
  requiredItem?: ItemId;
}

export interface StoryNode {
  id: StoryNodeId;
  titleKey: string;
  textKey: string;
  choices: StoryChoice[];
  isEnding?: boolean;
}