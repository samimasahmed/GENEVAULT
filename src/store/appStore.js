import { create } from "zustand";
import { familyAPI, authAPI, memberAPI } from "../api/api";

export const useAppStore = create((set, get) => ({
  // ===== AUTH STATE =====
  // Token lives in HttpOnly cookie — JS never touches it
  user: null,
  isAuthenticated: false,

  setAuth: (user) => {
    set({ user, isAuthenticated: true });
  },

  clearAuth: async () => {
    try { await authAPI.logout(); } catch (_) {}
    set({ user: null, isAuthenticated: false, families: [], activeFamilyId: null });
  },

  // ===== FAMILY STATE =====
  families: [],
  activeFamilyId: null,
  loading: false,
  error: null,

  // Fetch all families from the API (called on dashboard mount)
  fetchFamilies: async () => {
    set({ loading: true, error: null });
    try {
      const res = await familyAPI.getAll();
      set({ families: res.data, loading: false });
    } catch (err) {
      console.error("Failed to fetch families:", err);
      set({ error: "Failed to load families", loading: false });
    }
  },

  // Create a family via API and add to local state
  addFamily: async (family) => {
    try {
      const res = await familyAPI.create({ name: family.name });
      const newFamily = { ...res.data, members: [], relationships: [] };

      // If members were provided (from AddFamilyModal), add them individually
      if (family.members?.length) {
        for (const member of family.members) {
          try {
            const memberRes = await memberAPI.add(newFamily.id, member);
            newFamily.members.push(memberRes.data);
          } catch (err) {
            console.error("Failed to add member during family creation:", err);
          }
        }
      }

      set((state) => ({
        families: [newFamily, ...state.families],
      }));
      return newFamily.id;
    } catch (err) {
      console.error("Failed to create family:", err);
      throw err;
    }
  },

  updateFamily: async (familyId, updates) => {
    try {
      const res = await familyAPI.update(familyId, updates);
      set((state) => ({
        families: state.families.map((f) =>
          f.id === familyId ? res.data : f,
        ),
      }));
    } catch (err) {
      console.error("Failed to update family:", err);
    }
  },

  deleteFamily: async (familyId) => {
    try {
      await familyAPI.delete(familyId);
      set((state) => ({
        families: state.families.filter((f) => f.id !== familyId),
        activeFamilyId:
          state.activeFamilyId === familyId ? null : state.activeFamilyId,
      }));
    } catch (err) {
      console.error("Failed to delete family:", err);
      throw err;
    }
  },

  setActiveFamily: (familyId) => set({ activeFamilyId: familyId }),

  getActiveFamily: () => {
    const state = get();
    return state.families.find((f) => f.id === state.activeFamilyId);
  },

  // ===== GRANULAR MEMBER METHODS =====
  // Each mutation hits its own endpoint — single row insert/update/delete

  addMember: async (familyId, member) => {
    try {
      const res = await memberAPI.add(familyId, member);
      set((state) => ({
        families: state.families.map((f) =>
          f.id === familyId
            ? { ...f, members: [...f.members, res.data] }
            : f,
        ),
      }));
      return res.data.id;
    } catch (err) {
      console.error("Failed to add member:", err);
      throw err;
    }
  },

  updateMember: async (familyId, memberId, updates) => {
    try {
      const res = await memberAPI.update(familyId, memberId, updates);
      set((state) => ({
        families: state.families.map((f) =>
          f.id === familyId
            ? {
                ...f,
                members: f.members.map((m) =>
                  m.id === memberId ? res.data : m,
                ),
              }
            : f,
        ),
      }));
    } catch (err) {
      console.error("Failed to update member:", err);
    }
  },

  deleteMember: async (familyId, memberId) => {
    try {
      await memberAPI.delete(familyId, memberId);
      set((state) => ({
        families: state.families.map((f) =>
          f.id === familyId
            ? {
                ...f,
                members: f.members.filter((m) => m.id !== memberId),
                relationships: (f.relationships || []).filter(
                  (r) => r.from !== memberId && r.to !== memberId,
                ),
              }
            : f,
        ),
      }));
    } catch (err) {
      console.error("Failed to delete member:", err);
      throw err;
    }
  },

  // ===== GRANULAR RELATIONSHIP METHODS =====

  addRelationship: async (familyId, from, to, type) => {
    try {
      const res = await memberAPI.addRelationship(familyId, { from, to, type });
      set((state) => ({
        families: state.families.map((f) =>
          f.id === familyId
            ? {
                ...f,
                relationships: [...(f.relationships || []), res.data],
              }
            : f,
        ),
      }));
    } catch (err) {
      console.error("Failed to add relationship:", err);
    }
  },

  removeRelationship: async (familyId, relationshipId) => {
    try {
      await memberAPI.removeRelationship(familyId, relationshipId);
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
      }));
    } catch (err) {
      console.error("Failed to remove relationship:", err);
    }
  },

  // ===== READ-ONLY GRAPH TRAVERSAL (unchanged) =====

  getParents: (familyId, personId) => {
    const family = get().families.find((f) => f.id === familyId);
    if (!family) return [];

    return (family.relationships || [])
      .filter((r) => r.type === "parent" && r.to === personId)
      .map((r) => family.members.find((m) => m.id === r.from))
      .filter(Boolean);
  },

  getChildren: (familyId, personId) => {
    const family = get().families.find((f) => f.id === familyId);
    if (!family) return [];

    return (family.relationships || [])
      .filter((r) => r.type === "parent" && r.from === personId)
      .map((r) => family.members.find((m) => m.id === r.to))
      .filter(Boolean);
  },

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
}));
