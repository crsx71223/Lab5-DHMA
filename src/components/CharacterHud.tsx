import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useCharacter } from '../context/CharacterContext';
import { useTheme } from '../context/ThemeContext';
import { useAppTranslation } from '../hooks/useAppTranslation';

export default function CharacterHud() {
  const { colors } = useTheme();
  const { character } = useCharacter();
  const { t } = useAppTranslation();

  const displayName = character.name.trim() || t('welcome.defaultName');

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: colors.surface, borderColor: colors.border },
      ]}
    >
      <View style={styles.row}>
        <Text style={[styles.name, { color: colors.text }]}>
          {displayName} ({t(`classes.${character.characterClass}`)})
        </Text>
        <Text style={[styles.hp, { color: colors.primary }]}>{t('hud.hp')}</Text>
      </View>
      <Text style={[styles.inventory, { color: colors.mutedText }]}>
        {t('hud.inventory')}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    marginBottom: 16,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  name: { fontSize: 15, fontWeight: '700' },
  hp: { fontSize: 15, fontWeight: '700' },
  inventory: { fontSize: 13 },
});