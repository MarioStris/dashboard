import { useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import { useStore } from '../stores/store';

export function useSocket() {
  const socketRef = useRef(null);

  useEffect(() => {
    const socket = io('/', {
      transports: ['polling', 'websocket'],
      upgrade: true,
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: Infinity,
      timeout: 20000,
    });
    socketRef.current = socket;

    socket.on('connect', () => {
      useStore.getState().setSocketConnected(true);
    });

    socket.on('disconnect', () => {
      useStore.getState().setSocketConnected(false);
    });

    socket.on('agent-event', (event) => {
      useStore.getState().addEvent(event);
    });

    socket.on('file-change', ({ path, type }) => {
      if (type === 'unlink') useStore.getState().removeFile(path);
      else useStore.getState().addFileChange({ path, type, modified: new Date().toISOString() });
    });

    socket.on('phase-update', ({ phase, status }) => {
      useStore.getState().setPhaseStatus(phase, status);
    });

    socket.on('connect_error', () => {
      useStore.getState().setSocketConnected(false);
    });

    return () => socket.disconnect();
  }, []); // Empty dependency array - runs once on mount

  return socketRef;
}
