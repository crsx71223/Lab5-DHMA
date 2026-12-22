import React from 'react';
import { ActivityIndicator, Button, StyleSheet, Text, View } from 'react-native';
import NetworkBanner from '../components/NetworkBanner';
import { useNetworkDuel } from '../hooks/useNetworkDuel';

interface CombatScreenProps {
  onBackToMenu: () => void;
}

export default function CombatScreen({ onBackToMenu }: CombatScreenProps) {
  const {
    phase,
    round,
    playerStamina,
    playerMaxStamina,
    playerStrength,
    enemy,
    enemyMaxStamina,
    monsterSource,
    fetchNotice,
    socketStatus,
    socketMessage,
    combatLog,
    exchangeBlows,
    loadEncounter,
  } = useNetworkDuel();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Lab 7 Combat — Round {round}</Text>

      <NetworkBanner
        source={monsterSource}
        fetchNotice={fetchNotice}
        socketStatus={socketStatus}
        socketMessage={socketMessage}
      />

      {phase === 'LOADING' || !enemy ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#81c784" />
          <Text style={styles.muted}>Fetching opponent from server...</Text>
        </View>
      ) : (
        <>
          <View style={styles.card}>
            <Text style={styles.enemyName}>{enemy.race.toUpperCase()}</Text>
            <Text style={styles.stat}>
              Strength: {enemy.strength} | Stamina: {enemy.stamina} / {enemyMaxStamina}
            </Text>
          </View>

          <View style={styles.playerBar}>
            <Text style={styles.playerText}>
              Hero — Strength: {playerStrength} | Stamina: {playerStamina} / {playerMaxStamina}
            </Text>
          </View>

          {(phase === 'VICTORY' || phase === 'DEFEAT') && (
            <Text
              style={[
                styles.result,
                phase === 'VICTORY' ? styles.victory : styles.defeat,
              ]}
            >
              {phase === 'VICTORY' ? 'Victory!' : 'Defeat...'}
            </Text>
          )}

          <View style={styles.logBox}>
            {combatLog.map((entry, idx) => (
              <Text key={`${idx}-${entry}`} style={styles.logLine}>
                {entry}
              </Text>
            ))}
          </View>

          <View style={styles.controls}>
            {phase === 'FIGHTING' && (
              <Button title={`Attack (Round ${round})`} onPress={exchangeBlows} />
            )}
            <View style={styles.spacer} />
            <Button title="New Encounter" color="#8d6e63" onPress={loadEncounter} />
            <View style={styles.spacer} />
            <Button title="Back to Menu" color="#546e7a" onPress={onBackToMenu} />
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121612',
    padding: 16,
    gap: 12,
  },
  title: { color: '#ffffff', fontSize: 22, fontWeight: 'bold', textAlign: 'center' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 10 },
  muted: { color: '#b0bec5', fontSize: 14 },
  card: {
    backgroundColor: '#1e241e',
    borderColor: '#3a4a3a',
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    gap: 6,
  },
  enemyName: { color: '#e8f5e9', fontSize: 24, fontWeight: 'bold' },
  stat: { color: '#c8e6c9', fontSize: 16, fontWeight: '600' },
  playerBar: {
    backgroundColor: '#1b2631',
    borderRadius: 10,
    padding: 12,
    alignItems: 'center',
  },
  playerText: { color: '#aed6f1', fontSize: 15, fontWeight: '600' },
  result: { fontSize: 30, fontWeight: '900', textAlign: 'center' },
  victory: { color: '#66bb6a' },
  defeat: { color: '#ef5350' },
  logBox: {
    flex: 1,
    backgroundColor: '#181d18',
    borderRadius: 10,
    padding: 12,
    gap: 6,
  },
  logLine: { color: '#e0e0e0', fontSize: 13 },
  controls: { width: '100%' },
  spacer: { height: 8 },
});