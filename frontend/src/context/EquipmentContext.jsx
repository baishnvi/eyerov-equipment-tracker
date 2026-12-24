import { createContext, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useAuth } from '../hooks/useAuth.js';
import { useSocket } from '../hooks/useSocket.js';
import { useToast } from '../hooks/useToast.js';
import { getApiErrorMessage } from '../lib/errors.js';
import {
  createEquipmentRequest,
  deleteEquipmentRequest,
  fetchEquipment,
  updateEquipmentRequest,
} from '../services/equipment.service.js';

export const EquipmentContext = createContext(null);

function sortByNewest(list) {
  return [...list].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
}

function upsertItem(list, equipment) {
  const exists = list.some((item) => item.id === equipment.id);

  if (exists) {
    return list.map((item) => (item.id === equipment.id ? equipment : item));
  }

  return sortByNewest([equipment, ...list]);
}

function actorName(payload) {
  return payload?.meta?.actor?.name || 'Another operator';
}

export function EquipmentProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const { socket } = useSocket();
  const { toast } = useToast();

  const [items, setItems] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const requestIdRef = useRef(0);
  const eventVersionRef = useRef(0);

  const loadEquipment = useCallback(
    async ({ silent = false } = {}) => {
      if (!isAuthenticated) {
        return;
      }

      requestIdRef.current += 1;
      const requestId = requestIdRef.current;

      if (!silent) {
        setLoading(true);
      }

      setError(null);

      try {
        const versionAtStart = eventVersionRef.current;
        let snapshot = await fetchEquipment();
        let retries = 0;

        // If a live event arrived while the snapshot was in flight, take one more
        // read so an older response can never overwrite a newer socket update.
        while (eventVersionRef.current !== versionAtStart && retries < 2) {
          snapshot = await fetchEquipment();
          retries += 1;
        }

        if (requestId === requestIdRef.current) {
          setItems(sortByNewest(snapshot));
          setLoaded(true);
        }
      } catch (err) {
        if (requestId === requestIdRef.current) {
          setError(
            getApiErrorMessage(
              err,
              "We couldn't load the equipment register. Check that the API is running and try again.",
            ),
          );
        }
      } finally {
        if (requestId === requestIdRef.current) {
          setLoading(false);
        }
      }
    },
    [isAuthenticated],
  );

  // Load the register for the signed-in session. This provider is mounted under
  // a per-user key, so signing out or switching accounts starts from clean state.
  useEffect(() => {
    if (!isAuthenticated) {
      return undefined;
    }

    // Initial data fetch is the purpose of this effect; the loading flag set at
    // the start of loadEquipment() is the standard request lifecycle.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadEquipment();

    return () => {
      // Discard any in-flight snapshot once this session is torn down.
      requestIdRef.current += 1;
    };
  }, [isAuthenticated, loadEquipment]);

  // Subscribe to live equipment events for the lifetime of the current socket.
  useEffect(() => {
    if (!socket) {
      return undefined;
    }

    let wasDisconnected = false;

    const isOwnEvent = (payload) => {
      const origin = payload?.meta?.originSocketId;
      return Boolean(origin && socket.id && origin === socket.id);
    };

    const handleCreated = (payload) => {
      eventVersionRef.current += 1;
      const equipment = payload?.equipment;

      if (!equipment?.id) {
        return;
      }

      setItems((current) => sortByNewest([equipment, ...current.filter((item) => item.id !== equipment.id)]));

      if (!isOwnEvent(payload)) {
        toast.info(
          'Equipment added',
          `${actorName(payload)} added “${equipment.name}” to the register.`,
        );
      }
    };

    const handleUpdated = (payload) => {
      eventVersionRef.current += 1;
      const equipment = payload?.equipment;

      if (!equipment?.id) {
        return;
      }

      setItems((current) => upsertItem(current, equipment));

      if (!isOwnEvent(payload)) {
        if (payload?.meta?.change === 'status') {
          toast.info(
            'Status updated',
            `${actorName(payload)} moved “${equipment.name}” to ${equipment.status}.`,
          );
        } else {
          toast.info('Equipment updated', `${actorName(payload)} updated “${equipment.name}”.`);
        }
      }
    };

    const handleDeleted = (payload) => {
      eventVersionRef.current += 1;
      const equipment = payload?.equipment;

      if (!equipment?.id) {
        return;
      }

      setItems((current) => current.filter((item) => item.id !== equipment.id));

      if (!isOwnEvent(payload)) {
        toast.info('Equipment removed', `${actorName(payload)} deleted “${equipment.name}”.`);
      }
    };

    const handleDisconnect = (reason) => {
      if (reason !== 'io client disconnect') {
        wasDisconnected = true;
      }
    };

    // After a dropped connection is restored, re-read the register to catch any
    // events that were missed while this tab was offline.
    const handleConnect = () => {
      if (wasDisconnected) {
        wasDisconnected = false;
        loadEquipment({ silent: true });
      }
    };

    socket.on('equipment:created', handleCreated);
    socket.on('equipment:updated', handleUpdated);
    socket.on('equipment:deleted', handleDeleted);
    socket.on('disconnect', handleDisconnect);
    socket.on('connect', handleConnect);

    return () => {
      socket.off('equipment:created', handleCreated);
      socket.off('equipment:updated', handleUpdated);
      socket.off('equipment:deleted', handleDeleted);
      socket.off('disconnect', handleDisconnect);
      socket.off('connect', handleConnect);
    };
  }, [socket, loadEquipment, toast]);

  const createEquipment = useCallback(async (payload) => {
    const equipment = await createEquipmentRequest(payload);
    eventVersionRef.current += 1;
    setItems((current) => sortByNewest([equipment, ...current.filter((item) => item.id !== equipment.id)]));
    setLoaded(true);
    return equipment;
  }, []);

  const updateEquipment = useCallback(async (id, payload) => {
    const equipment = await updateEquipmentRequest(id, payload);
    eventVersionRef.current += 1;
    setItems((current) => upsertItem(current, equipment));
    setLoaded(true);
    return equipment;
  }, []);

  const deleteEquipment = useCallback(async (id) => {
    const deleted = await deleteEquipmentRequest(id);
    eventVersionRef.current += 1;
    setItems((current) => current.filter((item) => item.id !== id));
    return deleted;
  }, []);

  const refresh = useCallback(() => loadEquipment({ silent: loaded }), [loadEquipment, loaded]);

  const stats = useMemo(() => {
    const counts = { total: items.length, available: 0, inUse: 0, maintenance: 0 };

    for (const item of items) {
      if (item.status === 'Available') counts.available += 1;
      else if (item.status === 'In Use') counts.inUse += 1;
      else if (item.status === 'Maintenance') counts.maintenance += 1;
    }

    return counts;
  }, [items]);

  const value = useMemo(
    () => ({
      items,
      stats,
      loading,
      initialLoading: isAuthenticated && !loaded && !error,
      error,
      refresh,
      createEquipment,
      updateEquipment,
      deleteEquipment,
    }),
    [
      items,
      stats,
      loading,
      isAuthenticated,
      loaded,
      error,
      refresh,
      createEquipment,
      updateEquipment,
      deleteEquipment,
    ],
  );

  return <EquipmentContext.Provider value={value}>{children}</EquipmentContext.Provider>;
}
