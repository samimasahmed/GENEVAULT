import { create } from "zustand";
import { persist } from "zustand/middleware";

export const useAppStore = create(
  persist(
    (set, get) => ({
      families: [],
      activeFamilyId: null,

      addFamily: (family) =>
        set((state) => ({
          families: [
            ...state.families,
            {
              ...family,
              id: crypto.randomUUID(),
              members: family.members || [],
              createdAt: new Date().toISOString(),
            },
          ],
        })),

      updateFamily: (familyId, updates) =>
        set((state) => ({
          families: state.families.map((f) =>
            f.id === familyId ? { ...f, ...updates } : f,
          ),
        })),

      deleteFamily: (familyId) =>
        set((state) => ({
          families: state.families.filter((f) => f.id !== familyId),
          activeFamilyId:
            state.activeFamilyId === familyId ? null : state.activeFamilyId,
        })),

      setActiveFamily: (familyId) => set({ activeFamilyId: familyId }),

      getActiveFamily: () => {
        const state = get();
        return state.families.find((f) => f.id === state.activeFamilyId);
      },

      addMember: (familyId, member) =>
        set((state) => ({
          families: state.families.map((f) =>
            f.id === familyId
              ? {
                  ...f,
                  members: [
                    ...f.members,
                    {
                      ...member,
                      id: crypto.randomUUID(),
                    },
                  ],
                }
              : f,
          ),
        })),

      updateMember: (familyId, memberId, updates) =>
        set((state) => ({
          families: state.families.map((f) =>
            f.id === familyId
              ? {
                  ...f,
                  members: f.members.map((m) =>
                    m.id === memberId ? { ...m, ...updates } : m,
                  ),
                }
              : f,
          ),
        })),

      deleteMember: (familyId, memberId) =>
        set((state) => ({
          families: state.families.map((f) =>
            f.id === familyId
              ? {
                  ...f,
                  members: f.members.filter((m) => m.id !== memberId),
                }
              : f,
          ),
        })),

      clearData: () =>
        set({
          families: [],
          activeFamilyId: null,
        }),
    }),
    {
      name: "genevault-storage",
    },
  ),
);
