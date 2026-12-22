import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { MonsterSource, SocketStatus } from '../types/network';

interface NetworkBannerProps {
  source: MonsterSource;
  fetchNotice: string | null;
  socketStatus: SocketStatus;
  socketMessage: string;
}

const STATUS_COLORS: Record<SocketStatus, string> = {
  connected: '#2e7d32',
  connecting: '#1565c0',
  reconnecting: '#ef6c00',
  offline: '#c62828',
  paused: '#6a1b9a',
  closed: '#455a64',
  idle: '#455a64',
};

export default function NetworkBanner({
  source,
  fetchNotice,
  socketStatus,
  socketMessage,
}: NetworkBannerProps) {
  return (
    <View style={styles.wrapper}>
      <View style={[styles.badge, { backgroundColor: STATUS_COLORS[socketStatus] }]}>
        <Text style={styles.badgeText}>
          WS [{socketStatus.toUpperCase()}]: {socketMessage}
        </Text>
      </View>

      {fetchNotice && (
        <View style={styles.noticeBox}>
          <Text style={styles.noticeText}>
            Source: {source.toUpperCase()} — {fetchNotice}
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { width: '100%', gap: 6 },
  badge: { paddingVertical: 8, paddingHorizontal: 12, borderRadius: 8 },
  badgeText: { color: '#ffffff', fontSize: 12, fontWeight: '700' },
  noticeBox: {
    backgroundColor: '#4e342e',
    borderColor: '#ffb74d',
    borderWidth: 1,
    padding: 8,
    borderRadius: 8,
  },
  noticeText: { color: '#ffe0b2', fontSize: 12 },
});