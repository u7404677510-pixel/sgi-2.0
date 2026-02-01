'use client';

import { useEffect } from 'react';
import { useArtisanStore } from '@/stores/artisanStore';
import { useDevisStore } from '@/stores/devisStore';

export function FirebaseProvider({ children }: { children: React.ReactNode }) {
  const subscribeToArtisans = useArtisanStore(state => state.subscribeToArtisans);
  const subscribeToInterventions = useDevisStore(state => state.subscribeToInterventions);

  useEffect(() => {
    // Subscribe to real-time updates from Firebase
    const unsubscribeArtisans = subscribeToArtisans();
    const unsubscribeInterventions = subscribeToInterventions();

    // Cleanup subscriptions on unmount
    return () => {
      unsubscribeArtisans();
      unsubscribeInterventions();
    };
  }, [subscribeToArtisans, subscribeToInterventions]);

  return <>{children}</>;
}
