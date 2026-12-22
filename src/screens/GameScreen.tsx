import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import CharacterHud from '../components/CharacterHud';
import { useCharacter } from '../context/CharacterContext';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import { STORY_NODES } from '../data/storyNodes';
import { useAppTranslation } from '../hooks/useAppTranslation';
import { StoryChoice, StoryNodeId } from '../types/game';

interface GameScreenProps {
  onBackToMenu: () => void;
}

export default function GameScreen({ onBackToMenu }: GameScreenProps) {
  const [nodeId, setNodeId] = useState<StoryNodeId>('start');
  const { colors, toggleTheme } = useTheme();
  const { toggleLanguage } = useLanguage();
  const { character, applyEffect, resetCharacter } = useCharacter();
  const { t } = useAppTranslation();

  const node = STORY_NODES[nodeId];

  const handleChoice = (choice: StoryChoice) => {
    const nextHp = applyEffect(choice.effect);
    setNodeId(nextHp <= 0 ? 'endingDefeat' : choice.nextNode);
  };

  const handleRestart = () => {
    resetCharacter();
    setNodeId('start');
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.topBar}>
        <TouchableOpacity
          style={[styles.smallBtn, { backgroundColor: colors.secondary }]}
          onPress={onBackToMenu}
        >
          <Text style={[styles.smallBtnText, { color: colors.buttonText }]}>
            {t('game.menuBtn')}
          </Text>
        </TouchableOpacity>
        <View style={styles.topRight}>
          <TouchableOpacity
            style={[styles.smallBtn, { backgroundColor: colors.secondary }]}
            onPress={toggleLanguage}
          >
            <Text style={[styles.smallBtnText, { color: colors.buttonText }]}>
              {t('game.langBtn')}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.smallBtn, { backgroundColor: colors.secondary }]}
            onPress={toggleTheme}
          >
            <Text style={[styles.smallBtnText, { color: colors.buttonText }]}>
              {t('game.themeBtn')}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <CharacterHud />

      <ScrollView
        style={[
          styles.storyCard,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
        contentContainerStyle={styles.storyContent}
      >
        <Text style={[styles.storyTitle, { color: colors.text }]}>
          {t(node.titleKey)}
        </Text>
        <Text style={[styles.storyText, { color: colors.text }]}>
          {t(node.textKey)}
        </Text>
      </ScrollView>

      <View style={styles.choices}>
        {node.choices.map((choice) => {
          const locked =
            Boolean(choice.requiredItem) &&
            !character.inventory.includes(choice.requiredItem!);
          const suffix =
            locked && choice.requiredItem
              ? ` ${t('game.requiresItem', { item: t(`items.${choice.requiredItem}`) })}`
              : '';

          return (
            <TouchableOpacity
              key={choice.id}
              disabled={locked}
              style={[
                styles.choiceBtn,
                {
                  backgroundColor: locked ? colors.border : colors.primary,
                  opacity: locked ? 0.65 : 1,
                },
              ]}
              onPress={() => handleChoice(choice)}
            >
              <Text style={[styles.choiceText, { color: colors.buttonText }]}>
                {t(choice.labelKey)}
                {suffix}
              </Text>
            </TouchableOpacity>
          );
        })}

        {node.isEnding && (
          <TouchableOpacity
            style={[styles.choiceBtn, { backgroundColor: colors.primary }]}
            onPress={handleRestart}
          >
            <Text style={[styles.choiceText, { color: colors.buttonText }]}>
              {t('game.restartBtn')}
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 18 },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  topRight: { flexDirection: 'row', gap: 8 },
  smallBtn: { paddingVertical: 6, paddingHorizontal: 12, borderRadius: 6 },
  smallBtnText: { fontSize: 13, fontWeight: '600' },
  storyCard: {
    flex: 1,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 16,
  },
  storyContent: { padding: 18 },
  storyTitle: { fontSize: 22, fontWeight: 'bold', marginBottom: 12 },
  storyText: { fontSize: 16, lineHeight: 24 },
  choices: { gap: 10 },
  choiceBtn: { padding: 14, borderRadius: 8, alignItems: 'center' },
  choiceText: { fontSize: 14, fontWeight: '600', textAlign: 'center' },
});