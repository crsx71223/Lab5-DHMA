import { useCallback, useEffect, useState } from 'react';
import { fetchMonsterWithCache } from '../services/monsterApi';
import { CombatWsEvent, Monster, MonsterSource } from '../types/network';
import { useCombatSocket } from './useCombatSocket';

const PLAYER_STRENGTH = 5;
const PLAYER_MAX_STAMINA = 80;

type DuelPhase = 'LOADING' | 'FIGHTING' | 'VICTORY' | 'DEFEAT';

function rollDamage(strength: number): number {
  const roll = Math.floor(Math.random() * 6) + 1;
  return Math.max(1, Math.floor((roll - 0.5) * strength));
}

export function useNetworkDuel() {
  const [phase, setPhase] = useState<DuelPhase>('LOADING');
  const [round, setRound] = useState(1);
  const [playerStamina, setPlayerStamina] = useState(PLAYER_MAX_STAMINA);
  const [enemy, setEnemy] = useState<Monster | null>(null);
  const [enemyMaxStamina, setEnemyMaxStamina] = useState(0);
  const [monsterSource, setMonsterSource] = useState<MonsterSource>('server');
  const [fetchNotice, setFetchNotice] = useState<string | null>(null);
  const [combatLog, setCombatLog] = useState<string[]>([]);

  const pushLog = useCallback((line: string) => {
    setCombatLog((prev) => [line, ...prev].slice(0, 6));
  }, []);

  const loadEncounter = useCallback(async () => {
    setPhase('LOADING');
    setFetchNotice(null);
    setCombatLog([]);
    setRound(1);
    setPlayerStamina(PLAYER_MAX_STAMINA);

    const result = await fetchMonsterWithCache();
    setEnemy(result.monster);
    setEnemyMaxStamina(result.monster.stamina);
    setMonsterSource(result.source);
    setFetchNotice(result.notice);
    setPhase('FIGHTING');
    pushLog(
      `Encountered ${result.monster.race} (STR ${result.monster.strength}, STA ${result.monster.stamina}).`
    );
  }, [pushLog]);

  useEffect(() => {
    loadEncounter();
  }, [loadEncounter]);

  const handleSocketEvent = useCallback(
    (event: CombatWsEvent) => {
      if (event.type === 'BUFF_STRENGTH' && event.delta) {
        setEnemy((prev) =>
          prev ? { ...prev, strength: prev.strength + event.delta! } : prev
        );
        pushLog(`[LIVE] ${event.message} (+${event.delta} STR)`);
      } else if (event.type === 'BUFF_STAMINA' && event.delta) {
        setEnemy((prev) =>
          prev ? { ...prev, stamina: prev.stamina + event.delta! } : prev
        );
        setEnemyMaxStamina((prev) => prev + event.delta!);
        pushLog(`[LIVE] ${event.message} (+${event.delta} STA)`);
      } else if (event.type === 'SYNC_ACK') {
        pushLog(`[LIVE] ${event.message}`);
      }
    },
    [pushLog]
  );

  const isCombatActive =
    phase === 'FIGHTING' && enemy !== null && enemy.stamina > 0 && playerStamina > 0;

  const socket = useCombatSocket(isCombatActive, handleSocketEvent);

  const exchangeBlows = useCallback(() => {
    if (!isCombatActive || !enemy) return;

    const playerDmg = rollDamage(PLAYER_STRENGTH);
    const nextEnemySta = Math.max(0, enemy.stamina - playerDmg);

    if (nextEnemySta <= 0) {
      setEnemy({ ...enemy, stamina: 0 });
      setPhase('VICTORY');
      pushLog(`Round ${round}: You dealt ${playerDmg} fatal dmg. Victory!`);
      return;
    }

    const enemyDmg = rollDamage(enemy.strength);
    const nextPlayerSta = Math.max(0, playerStamina - enemyDmg);

    setEnemy({ ...enemy, stamina: nextEnemySta });
    setPlayerStamina(nextPlayerSta);

    if (nextPlayerSta <= 0) {
      setPhase('DEFEAT');
      pushLog(
        `Round ${round}: You dealt ${playerDmg}, enemy struck back for ${enemyDmg}. Defeat...`
      );
      return;
    }

    pushLog(
      `Round ${round}: You dealt ${playerDmg} dmg, ${enemy.race} dealt ${enemyDmg} dmg.`
    );
    setRound((r) => r + 1);
  }, [isCombatActive, enemy, playerStamina, round, pushLog]);

  return {
    phase,
    round,
    playerStamina,
    playerMaxStamina: PLAYER_MAX_STAMINA,
    playerStrength: PLAYER_STRENGTH,
    enemy,
    enemyMaxStamina,
    monsterSource,
    fetchNotice,
    socketStatus: socket.status,
    socketMessage: socket.statusMessage,
    combatLog,
    exchangeBlows,
    loadEncounter,
  };
}