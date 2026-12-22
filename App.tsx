import './src/i18n';
import React, { useState } from 'react';
import { StyleSheet } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { CharacterProvider, useCharacter } from './src/context/CharacterContext';
import { LanguageProvider } from './src/context/LanguageContext';
import { ThemeProvider, useTheme } from './src/context/ThemeContext';
import CombatScreen from './src/screens/CombatScreen';
import GameScreen from './src/screens/GameScreen';
import WelcomeScreen from './src/screens/WelcomeScreen';

type Screen = 'welcome' | 'game' | 'combat';

function AppContent() {
  const [screen, setScreen] = useState<Screen>('welcome');
  const { mode, colors } = useTheme();
  const { resetCharacter } = useCharacter();

  const handleStart = () => {
    resetCharacter();
    setScreen('game');
  };

  const backgroundColor = screen === 'combat' ? '#121612' : colors.background;
  const barStyle = screen === 'combat' || mode === 'dark' ? 'light' : 'dark';

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor }]}>
      <StatusBar style={barStyle} />
      {screen === 'welcome' && (
        <WelcomeScreen
          onStart={handleStart}
          onOpenCombat={() => setScreen('combat')}
        />
      )}
      {screen === 'game' && (
        <GameScreen onBackToMenu={() => setScreen('welcome')} />
      )}
      {screen === 'combat' && (
        <CombatScreen onBackToMenu={() => setScreen('welcome')} />
      )}
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <LanguageProvider>
          <CharacterProvider>
            <AppContent />
          </CharacterProvider>
        </LanguageProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
});