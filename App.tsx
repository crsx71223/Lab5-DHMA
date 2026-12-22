import './src/i18n';
import React, { useState } from 'react';
import { StyleSheet } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { CharacterProvider, useCharacter } from './src/context/CharacterContext';
import { LanguageProvider } from './src/context/LanguageContext';
import { ThemeProvider, useTheme } from './src/context/ThemeContext';
import GameScreen from './src/screens/GameScreen';
import WelcomeScreen from './src/screens/WelcomeScreen';

function AppContent() {
  const [screen, setScreen] = useState<'welcome' | 'game'>('welcome');
  const { mode, colors } = useTheme();
  const { resetCharacter } = useCharacter();

  const handleStart = () => {
    resetCharacter();
    setScreen('game');
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <StatusBar style={mode === 'dark' ? 'light' : 'dark'} />
      {screen === 'welcome' ? (
        <WelcomeScreen onStart={handleStart} />
      ) : (
        <GameScreen onBackToMenu={() => setScreen('welcome')} />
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