import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { CharacterClass, CharacterState, ChoiceEffect, ItemId } from '../types/game';

const CLASS_DEFAULTS: Record<CharacterClass, { maxHp: number; starterItem: ItemId }> = {
  warrior: { maxHp: 100, starterItem: 'sword' },
  mage: { maxHp: 75, starterItem: 'staff' },
  rogue: { maxHp: 85, starterItem: 'dagger' },
};

function buildCharacter(name: string, characterClass: CharacterClass): CharacterState {
  const { maxHp, starterItem } = CLASS_DEFAULTS[characterClass];
  return {
    name,
    characterClass,
    hp: maxHp,
    maxHp,
    inventory: [starterItem],
  };
}

interface CharacterContextValue {
  character: CharacterState;
  setName: (name: string) => void;
  setCharacterClass: (characterClass: CharacterClass) => void;
  applyEffect: (effect?: ChoiceEffect) => number;
  resetCharacter: () => void;
}

const CharacterContext = createContext<CharacterContextValue | undefined>(undefined);

export function CharacterProvider({ children }: { children: React.ReactNode }) {
  const [character, setCharacter] = useState<CharacterState>(() =>
    buildCharacter('', 'warrior')
  );

  const setName = useCallback((name: string) => {
    setCharacter((prev) => ({ ...prev, name }));
  }, []);

  const setCharacterClass = useCallback((characterClass: CharacterClass) => {
    setCharacter((prev) => buildCharacter(prev.name, characterClass));
  }, []);

  const applyEffect = useCallback(
    (effect?: ChoiceEffect) => {
      if (!effect) return character.hp;

      const nextHp = Math.max(
        0,
        Math.min(character.maxHp, character.hp + (effect.hpDelta ?? 0))
      );

      setCharacter((prev) => {
        let nextInventory = [...prev.inventory];
        if (effect.removeItem) {
          nextInventory = nextInventory.filter((item) => item !== effect.removeItem);
        }
        if (effect.addItem && !nextInventory.includes(effect.addItem)) {
          nextInventory.push(effect.addItem);
        }
        return { ...prev, hp: nextHp, inventory: nextInventory };
      });

      return nextHp;
    },
    [character.hp, character.maxHp]
  );

  const resetCharacter = useCallback(() => {
    setCharacter((prev) => buildCharacter(prev.name, prev.characterClass));
  }, []);

  const value = useMemo(
    () => ({ character, setName, setCharacterClass, applyEffect, resetCharacter }),
    [character, setName, setCharacterClass, applyEffect, resetCharacter]
  );

  return (
    <CharacterContext.Provider value={value}>{children}</CharacterContext.Provider>
  );
}

export function useCharacter() {
  const ctx = useContext(CharacterContext);
  if (!ctx) throw new Error('useCharacter must be used inside CharacterProvider');
  return ctx;
}