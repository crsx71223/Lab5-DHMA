import React from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useCharacter } from '../context/CharacterContext';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import { useAppTranslation } from '../hooks/useAppTranslation';
import { CharacterClass } from '../types/game';

const CLASSES: CharacterClass[] = ['warrior', 'mage', 'rogue'];

interface WelcomeScreenProps {
  onStart: () => void;
  onOpenCombat: () => void;
}

export default function WelcomeScreen({
  onStart,
  onOpenCombat,
}: WelcomeScreenProps) {
  const { t } = useAppTranslation();
  const { toggleLanguage } = useLanguage();
  const { mode, colors, toggleTheme } = useTheme();
  const { character, setName, setCharacterClass } = useCharacter();

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Text style={[styles.title, { color: colors.text }]}>{t('app.title')}</Text>

      <TextInput
        style={[
          styles.input,
          {
            backgroundColor: colors.surface,
            borderColor: colors.border,
            color: colors.text,
          },
        ]}
        placeholder={t('welcome.namePlaceholder')}
        placeholderTextColor={colors.mutedText}
        value={character.name}
        onChangeText={setName}
      />

      <Text style={[styles.label, { color: colors.mutedText }]}>
        {t('welcome.selectClass')}
      </Text>
      <View style={styles.classRow}>
        {CLASSES.map((cls) => {
          const selected = character.characterClass === cls;
          return (
            <TouchableOpacity
              key={cls}
              style={[
                styles.classChip,
                {
                  backgroundColor: selected ? colors.primary : colors.surface,
                  borderColor: selected ? colors.primary : colors.border,
                },
              ]}
              onPress={() => setCharacterClass(cls)}
            >
              <Text
                style={{
                  color: selected ? colors.buttonText : colors.text,
                  fontWeight: '600',
                }}
              >
                {t(`classes.${cls}`)}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <Text style={[styles.preview, { color: colors.mutedText }]}>
        {t('welcome.preview')}
      </Text>

      <TouchableOpacity
        style={[styles.button, { backgroundColor: colors.secondary }]}
        onPress={toggleLanguage}
      >
        <Text style={[styles.buttonText, { color: colors.buttonText }]}>
          {t('welcome.toggleLanguage')}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.button, { backgroundColor: colors.secondary }]}
        onPress={toggleTheme}
      >
        <Text style={[styles.buttonText, { color: colors.buttonText }]}>
          {mode === 'light'
            ? t('welcome.toggleThemeToDark')
            : t('welcome.toggleThemeToLight')}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.button, styles.startButton, { backgroundColor: colors.primary }]}
        onPress={onStart}
      >
        <Text style={[styles.buttonText, { color: colors.buttonText }]}>
          {t('welcome.startGame')}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.button, { backgroundColor: colors.danger }]}
        onPress={onOpenCombat}
      >
        <Text style={[styles.buttonText, { color: colors.buttonText }]}>
          Combat Arena (Lab 7)
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  title: { fontSize: 32, fontWeight: 'bold', marginBottom: 20 },
  input: {
    width: '90%',
    height: 48,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 14,
    marginBottom: 14,
  },
  label: { fontSize: 14, marginBottom: 8 },
  classRow: { flexDirection: 'row', gap: 8, marginBottom: 16 },
  classChip: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 8,
    borderWidth: 1,
  },
  preview: { textAlign: 'center', fontSize: 14, marginBottom: 20, width: '90%' },
  button: {
    padding: 13,
    borderRadius: 8,
    width: '90%',
    alignItems: 'center',
    marginBottom: 10,
  },
  startButton: { marginTop: 8 },
  buttonText: { fontSize: 14, fontWeight: '600' },
});