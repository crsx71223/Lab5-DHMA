import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo from '@react-native-community/netinfo';
import { FETCH_TIMEOUT_MS, HTTP_MONSTER_URL } from '../config/server';
import { Monster, MonsterFetchResult, MonsterRace } from '../types/network';

const CACHE_KEY = '@lab7_monster_cache_v1';
const MAX_CACHED_TEMPLATES = 10;

const VALID_RACES: MonsterRace[] = ['goblin', 'orc', 'troll'];

const DEFAULT_FALLBACK: Monster = {
  race: 'goblin',
  strength: 3,
  stamina: 40,
};

function isValidMonster(data: unknown): data is Monster {
  if (!data || typeof data !== 'object') return false;
  const candidate = data as Record<string, unknown>;
  return (
    typeof candidate.race === 'string' &&
    VALID_RACES.includes(candidate.race.toLowerCase() as MonsterRace) &&
    typeof candidate.strength === 'number' &&
    candidate.strength > 0 &&
    typeof candidate.stamina === 'number' &&
    candidate.stamina > 0
  );
}

async function saveToCache(monster: Monster): Promise<void> {
  try {
    const raw = await AsyncStorage.getItem(CACHE_KEY);
    const list: Monster[] = raw ? JSON.parse(raw) : [];
    const updated = [monster, ...list].slice(0, MAX_CACHED_TEMPLATES);
    await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(updated));
  } catch (err) {
    console.warn('Failed to update monster cache:', err);
  }
}

async function loadFromCache(): Promise<Monster | null> {
  try {
    const raw = await AsyncStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const list: Monster[] = JSON.parse(raw);
    if (!Array.isArray(list) || list.length === 0) return null;
    return { ...list[Math.floor(Math.random() * list.length)] };
  } catch {
    return null;
  }
}

async function resolveFallback(reason: string): Promise<MonsterFetchResult> {
  const cached = await loadFromCache();
  if (cached) {
    return {
      monster: cached,
      source: 'cache',
      notice: `${reason} Loaded cached ${cached.race} from local storage.`,
    };
  }
  return {
    monster: { ...DEFAULT_FALLBACK },
    source: 'fallback',
    notice: `${reason} No cached data available; using default opponent.`,
  };
}

export async function fetchMonsterWithCache(
  url: string = HTTP_MONSTER_URL
): Promise<MonsterFetchResult> {
  const netState = await NetInfo.fetch();
  if (netState.isConnected === false) {
    return resolveFallback('No network connection.');
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

  try {
    const response = await fetch(url, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });

    if (!response.ok) {
      const category = response.status >= 500 ? 'Server error' : 'Client error';
      throw new Error(`${category} (HTTP ${response.status}).`);
    }

    const json: unknown = await response.json();
    if (!isValidMonster(json)) {
      throw new Error('Server returned invalid monster JSON.');
    }

    const monster: Monster = {
      race: json.race.toLowerCase() as MonsterRace,
      strength: json.strength,
      stamina: json.stamina,
    };

    await saveToCache(monster);
    return { monster, source: 'server', notice: null };
  } catch (err) {
    if (err instanceof Error && err.name === 'AbortError') {
      return resolveFallback(`Request timed out after ${FETCH_TIMEOUT_MS / 1000}s.`);
    }
    const detail = err instanceof Error ? err.message : 'Network request failed.';
    return resolveFallback(detail);
  } finally {
    clearTimeout(timeoutId);
  }
}