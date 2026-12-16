import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { DEFAULT_ISSUER, EXAMPLE_CLIENT } from '../lib/defaults';
import type { Party } from '../types/invoice';

interface ProfilesState {
  issuer: Party;
  clients: Party[];
  setIssuer: (issuer: Party) => void;
  upsertClient: (client: Party) => void;
  removeClient: (client: Party) => void;
  hydrateBackup: (issuer: Party, clients: Party[]) => void;
}

function sameParty(a: Party, b: Party): boolean {
  return a.legalName === b.legalName && a.taxId === b.taxId && a.taxIdLabel === b.taxIdLabel;
}

export const useProfilesStore = create<ProfilesState>()(
  persist(
    (set) => ({
      issuer: { ...DEFAULT_ISSUER },
      clients: [{ ...EXAMPLE_CLIENT }],
      setIssuer: (issuer) => set({ issuer }),
      upsertClient: (client) =>
        set((state) => {
          const exists = state.clients.some((c) => sameParty(c, client));
          return {
            clients: exists ? state.clients.map((c) => (sameParty(c, client) ? client : c)) : [...state.clients, client],
          };
        }),
      removeClient: (client) =>
        set((state) => ({ clients: state.clients.filter((c) => !sameParty(c, client)) })),
      hydrateBackup: (issuer, clients) => set({ issuer, clients }),
    }),
    { name: 'tech-invoice-studio:profiles' },
  ),
);
