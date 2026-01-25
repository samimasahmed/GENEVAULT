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
              relationships: [], // NEW: Store relationships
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
                  // Also remove all relationships involving this person
                  relationships: (f.relationships || []).filter(
                    (r) => r.from !== memberId && r.to !== memberId,
                  ),
                }
              : f,
          ),
        })),

      // ===== NEW: RELATIONSHIP METHODS =====

      // Add a relationship
      addRelationship: (familyId, from, to, type) =>
        set((state) => ({
          families: state.families.map((f) =>
            f.id === familyId
              ? {
                  ...f,
                  relationships: [
                    ...(f.relationships || []),
                    {
                      id: crypto.randomUUID(),
                      from,
                      to,
                      type, // 'parent' or 'spouse'
                    },
                  ],
                }
              : f,
          ),
        })),

      // Remove a relationship
      removeRelationship: (familyId, relationshipId) =>
        set((state) => ({
          families: state.families.map((f) =>
            f.id === familyId
              ? {
                  ...f,
                  relationships: (f.relationships || []).filter(
                    (r) => r.id !== relationshipId,
                  ),
                }
              : f,
          ),
        })),

      // Get parents of a person
      getParents: (familyId, personId) => {
        const family = get().families.find((f) => f.id === familyId);
        if (!family) return [];

        return (family.relationships || [])
          .filter((r) => r.type === "parent" && r.to === personId)
          .map((r) => family.members.find((m) => m.id === r.from))
          .filter(Boolean);
      },

      // Get children of a person
      getChildren: (familyId, personId) => {
        const family = get().families.find((f) => f.id === familyId);
        if (!family) return [];

        return (family.relationships || [])
          .filter((r) => r.type === "parent" && r.from === personId)
          .map((r) => family.members.find((m) => m.id === r.to))
          .filter(Boolean);
      },

      // Get spouse of a person
      getSpouse: (familyId, personId) => {
        const family = get().families.find((f) => f.id === familyId);
        if (!family) return null;

        const spouseRel = (family.relationships || []).find(
          (r) =>
            r.type === "spouse" && (r.from === personId || r.to === personId),
        );

        if (!spouseRel) return null;

        const spouseId =
          spouseRel.from === personId ? spouseRel.to : spouseRel.from;
        return family.members.find((m) => m.id === spouseId) || null;
      },

      // Get siblings of a person (same parents)
      getSiblings: (familyId, personId) => {
        const family = get().families.find((f) => f.id === familyId);
        if (!family) return [];

        const parents = get().getParents(familyId, personId);
        const parentIds = parents.map((p) => p.id);

        if (parentIds.length === 0) return [];

        const siblings = [];
        family.members.forEach((member) => {
          if (member.id === personId) return;

          const memberParents = get().getParents(familyId, member.id);
          const memberParentIds = memberParents.map((p) => p.id);

          // Check if they share at least one parent
          const sharedParents = parentIds.filter((pid) =>
            memberParentIds.includes(pid),
          );

          if (sharedParents.length > 0) {
            siblings.push(member);
          }
        });

        return siblings;
      },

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
