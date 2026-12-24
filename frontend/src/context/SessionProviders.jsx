import App from '../App.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { EquipmentProvider } from './EquipmentContext.jsx';
import { EquipmentDialogProvider } from './EquipmentDialogContext.jsx';
import { SocketProvider } from './SocketContext.jsx';

/**
 * Session-scoped providers are keyed by user id: signing out or switching
 * accounts remounts the socket and equipment store with fresh state, and the
 * signed-out view never opens a realtime connection or fetches the register.
 */
export function SessionProviders() {
  const { user } = useAuth();

  return (
    <SocketProvider key={user?.id ?? 'signed-out'}>
      <EquipmentProvider>
        <EquipmentDialogProvider>
          <App />
        </EquipmentDialogProvider>
      </EquipmentProvider>
    </SocketProvider>
  );
}
