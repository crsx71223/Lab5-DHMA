import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import NetInfo from '@react-native-community/netinfo';
import { WS_COMBAT_URL } from '../config/server';
import { CombatWsEvent, SocketStatus } from '../types/network';

const BASE_BACKOFF_MS = 1000;
const MAX_BACKOFF_MS = 16000;

export function useCombatSocket(
  isCombatActive: boolean,
  onEvent: (event: CombatWsEvent) => void
) {
  const [status, setStatus] = useState<SocketStatus>('idle');
  const [statusMessage, setStatusMessage] = useState<string>('Waiting for battle...');

  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const attemptRef = useRef(0);
  const isActiveRef = useRef(isCombatActive);
  const isOnlineRef = useRef(true);
  const isForegroundRef = useRef((AppState.currentState ?? 'active') === 'active');
  const needsSyncRef = useRef(false);
  const onEventRef = useRef(onEvent);

  isActiveRef.current = isCombatActive;
  onEventRef.current = onEvent;

  const clearReconnectTimer = useCallback(() => {
    if (reconnectTimerRef.current) {
      clearTimeout(reconnectTimerRef.current);
      reconnectTimerRef.current = null;
    }
  }, []);

  const detachAndClose = useCallback(
    (code = 1000, reason = 'Manual close') => {
      clearReconnectTimer();
      const ws = wsRef.current;
      wsRef.current = null;
      if (!ws) return;

      ws.onopen = null;
      ws.onmessage = null;
      ws.onerror = null;
      ws.onclose = null;

      if (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING) {
        ws.close(code, reason);
      }
    },
    [clearReconnectTimer]
  );

  const connectRef = useRef<() => void>(() => {});

  const scheduleReconnect = useCallback(() => {
    if (!isActiveRef.current || !isForegroundRef.current || !isOnlineRef.current) {
      return;
    }

    clearReconnectTimer();
    const delay = Math.min(BASE_BACKOFF_MS * 2 ** attemptRef.current, MAX_BACKOFF_MS);
    attemptRef.current += 1;

    setStatus('reconnecting');
    setStatusMessage(
      `Connection lost. Reconnecting in ${(delay / 1000).toFixed(0)}s (attempt ${attemptRef.current})...`
    );

    reconnectTimerRef.current = setTimeout(() => {
      reconnectTimerRef.current = null;
      connectRef.current();
    }, delay);
  }, [clearReconnectTimer]);

  connectRef.current = () => {
    if (!isActiveRef.current) return;
    if (!isForegroundRef.current) {
      setStatus('paused');
      setStatusMessage('Connection paused while app is in background.');
      return;
    }
    if (!isOnlineRef.current) {
      setStatus('offline');
      setStatusMessage('Offline — combat state preserved. Waiting for network...');
      return;
    }

    detachAndClose(1000, 'Reinitializing');
    setStatus('connecting');
    setStatusMessage('Connecting to live combat server...');

    const ws = new WebSocket(WS_COMBAT_URL);
    wsRef.current = ws;

    ws.onopen = () => {
      if (wsRef.current !== ws) return;
      attemptRef.current = 0;
      setStatus('connected');
      setStatusMessage('Live combat server connected.');

      if (needsSyncRef.current) {
        needsSyncRef.current = false;
        ws.send(JSON.stringify({ type: 'SYNC' }));
      }
    };

    ws.onmessage = (msgEvent) => {
      if (wsRef.current !== ws || !isActiveRef.current) return;
      try {
        const parsed = JSON.parse(String(msgEvent.data)) as CombatWsEvent;
        onEventRef.current(parsed);
      } catch {
        // Ignore malformed server payload
      }
    };

    ws.onerror = () => {
      // onclose handles reconnect scheduling
    };

    ws.onclose = () => {
      if (wsRef.current !== ws) return;
      wsRef.current = null;
      if (isActiveRef.current && isForegroundRef.current && isOnlineRef.current) {
        scheduleReconnect();
      }
    };
  };

  // Start or terminate WebSocket strictly with combat lifecycle
  useEffect(() => {
    if (isCombatActive) {
      attemptRef.current = 0;
      connectRef.current();
    } else {
      detachAndClose(1000, 'Combat ended');
      setStatus('closed');
      setStatusMessage('Combat ended — WebSocket closed.');
    }

    return () => {
      detachAndClose(1000, 'Unmount');
    };
  }, [isCombatActive, detachAndClose]);

  // Register NetInfo and AppState listeners once (never re-registered on reconnect)
  useEffect(() => {
    const unsubscribeNet = NetInfo.addEventListener((state) => {
      const online = state.isConnected !== false;
      const wasOnline = isOnlineRef.current;
      isOnlineRef.current = online;

      if (!isActiveRef.current) return;

      if (!online) {
        detachAndClose(1000, 'Network offline');
        setStatus('offline');
        setStatusMessage('Network lost — combat state preserved. Waiting for connection...');
      } else if (!wasOnline && isForegroundRef.current) {
        attemptRef.current = 0;
        needsSyncRef.current = true;
        connectRef.current();
      }
    });

    const appSub = AppState.addEventListener('change', (nextState) => {
      const isNowActive = nextState === 'active';
      const wasActive = isForegroundRef.current;
      isForegroundRef.current = isNowActive;

      if (!isActiveRef.current) return;

      if (wasActive && !isNowActive) {
        detachAndClose(1000, 'App backgrounded');
        setStatus('paused');
        setStatusMessage('App in background — WebSocket suspended.');
      } else if (!wasActive && isNowActive) {
        attemptRef.current = 0;
        needsSyncRef.current = true;
        connectRef.current();
      }
    });

    return () => {
      unsubscribeNet();
      appSub.remove();
    };
  }, [detachAndClose]);

  return { status, statusMessage };
}