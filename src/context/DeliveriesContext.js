import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { SEED_DELIVERIES } from '../data/seed';
import { clearAll, deleteImage, loadDeliveries, saveDeliveries } from '../utils/storage';

const DeliveriesContext = createContext(null);

export function DeliveriesProvider({ children }) {
  const [deliveries, setDeliveries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const stored = await loadDeliveries();
        if (stored) {
          setDeliveries(stored);
        } else {
          setDeliveries(SEED_DELIVERIES);
          await saveDeliveries(SEED_DELIVERIES);
        }
      } catch (e) {
        setLoadError('Saved deliveries could not be read. Showing sample data.');
        setDeliveries(SEED_DELIVERIES);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const saveProof = useCallback(async (id, status, proof) => {
    const previous = deliveries.find((d) => d.id === id)?.proof;
    const next = deliveries.map((d) => (d.id === id ? { ...d, status, proof } : d));
    await saveDeliveries(next); // persist first; only update UI if it succeeded
    setDeliveries(next);
    if (previous?.imageUri && previous.imageUri !== proof?.imageUri) {
      deleteImage(previous.imageUri).catch(() => {});
    }
  }, [deliveries]);

  const resetDemo = useCallback(async () => {
    await clearAll();
    await saveDeliveries(SEED_DELIVERIES);
    setDeliveries(SEED_DELIVERIES);
  }, []);

  return (
    <DeliveriesContext.Provider value={{ deliveries, loading, loadError, saveProof, resetDemo }}>
      {children}
    </DeliveriesContext.Provider>
  );
}

export const useDeliveries = () => useContext(DeliveriesContext);
