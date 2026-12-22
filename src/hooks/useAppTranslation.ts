import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { useCharacter } from '../context/CharacterContext';

export function interpolate(
  template: string,
  variables: Record<string, string | number>
): string {
  return template.replace(/\{(\w+)\}/g, (match, key) =>
    key in variables ? String(variables[key]) : match
  );
}

export function useAppTranslation() {
  const { t: rawT, i18n } = useTranslation();
  const { character } = useCharacter();

  const t = useCallback(
    (key: string, customVars?: Record<string, string | number>): string => {
      const playerName = character.name.trim() || String(rawT('welcome.defaultName'));
      const classLabel = String(rawT(`classes.${character.characterClass}`));
      const inventoryLabel =
        character.inventory.length > 0
          ? character.inventory.map((id) => String(rawT(`items.${id}`))).join(', ')
          : String(rawT('hud.emptyInventory'));

      const template = String(rawT(key));
      return interpolate(template, {
        playerName,
        characterClass: classLabel,
        hp: character.hp,
        maxHp: character.maxHp,
        inventory: inventoryLabel,
        ...customVars,
      });
    },
    [rawT, character]
  );

  return { t, i18n };
}