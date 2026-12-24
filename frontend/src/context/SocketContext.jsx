import { io } from 'socket.io-client';
import { createContext, useEffect, useMemo, useState } from 'react';
import { useAuth } from '../hooks/useAuth.js';
import { useToast } from '../hooks/useToast.js';
import { SOCKET_URL, setActiveSocketId } from '../services/socketBridge.js';

export const SocketContext = createContext(null);

function createSocket(token) {
  return io(SOCKET_URL, {
    auth: { token },
    // The connection is opened by the effect below once handlers are attached.
    autoConnect: false,
    transports: ['websocket', 'polling'],
    reconnection: true,
    reconnectionAttempts: Infinity,
    reconnectionDelay: 800,
    reconnectionDelayMax: 5000,
    timeout: 10000,
  });
}

/**
 * Owns exactly one Socket.IO connection for the signed-in session. This
 * provider is mounted under a session key, so a new sign-in gets a fresh
 * instance and signing out tears the connection down.
 * Consumers subscribe to events on the exposed socket and remove their own
 * listeners in cleanup, so re-renders never duplicate handlers.
 */
export function SocketProvider({ children }) {
  const { token, logout } = useAuth();
  const { toast } = useToast();
  const [socket] = useState(() => (token ? createSocket(token) : null));
  const [status, setStatus] = useState(token ? 'connecting' : 'disconnected');

  useEffect(() => {
    if (!socket) {
      setActiveSocketId(null);
      return undefined;
    }

    let authRejected = false;

    const handleConnect = () => {
      setActiveSocketId(socket.id);
      setStatus('connected');
    };

    const handleDisconnect = (reason) => {
      setActiveSocketId(null);

      if (reason === 'io client disconnect') {
        if (!authRejected) {
          setStatus('disconnected');
        }
        return;
      }

      setStatus('reconnecting');
    };

    const handleConnectError = (error) => {
      setActiveSocketId(null);

      const code = error?.data?.code;
      const message = error?.message || '';
      const isAuthFailure = code === 'AUTH_REQUIRED' || /unauthorized/i.test(message);

      if (isAuthFailure) {
        authRejected = true;
        setStatus('disconnected');
        socket.disconnect();
        toast.error(
          'Live connection rejected',
          'Your session could not be verified. Please sign in again.',
        );
        logout();
        return;
      }

      setStatus('reconnecting');
    };

    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);
    socket.on('connect_error', handleConnectError);
    socket.connect();

    return () => {
      socket.off('connect', handleConnect);
      socket.off('disconnect', handleDisconnect);
      socket.off('connect_error', handleConnectError);
      setActiveSocketId(null);
      socket.disconnect();
    };
  }, [socket, logout, toast]);

  const value = useMemo(
    () => ({
      socket,
      status,
      isConnected: status === 'connected',
    }),
    [socket, status],
  );

  return <SocketContext.Provider value={value}>{children}</SocketContext.Provider>;
}
