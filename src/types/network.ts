export type MonsterRace = 'goblin' | 'orc' | 'troll';

export interface Monster {
  race: MonsterRace;
  strength: number;
  stamina: number;
}

export type MonsterSource = 'server' | 'cache' | 'fallback';

export interface MonsterFetchResult {
  monster: Monster;
  source: MonsterSource;
  notice: string | null;
}

export type SocketStatus =
  | 'idle'
  | 'connecting'
  | 'connected'
  | 'reconnecting'
  | 'offline'
  | 'paused'
  | 'closed';

export interface CombatWsEvent {
  id: number;
  type: 'CONNECTED' | 'SYNC_ACK' | 'BUFF_STRENGTH' | 'BUFF_STAMINA';
  delta?: number;
  message: string;
}