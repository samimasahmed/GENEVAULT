const { v4: uuidv4 } = require("uuid");
const supabase = require("../db");

// ===== MEMBER CRUD =====

async function addMember(familyId, member) {
  if (!supabase) throw new Error("Supabase not configured");

  const record = {
    id: member.id || uuidv4(),
    familyId,
    name: member.name || "",
    gender: member.gender || "",
    birthDate: member.birthDate || "",
    status: member.status || "alive",
    healthConditions: member.healthConditions || [],
    notes: member.notes || "",
    avatarUrl: member.avatarUrl || "",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  const { error } = await supabase.from("members").insert([record]);
  if (error) throw error;

  return record;
}

async function updateMember(memberId, familyId, updates) {
  if (!supabase) throw new Error("Supabase not configured");

  const payload = { updatedAt: new Date().toISOString() };
  const allowed = ["name", "gender", "birthDate", "status", "healthConditions", "notes", "avatarUrl"];
  for (const key of allowed) {
    if (updates[key] !== undefined) payload[key] = updates[key];
  }

  const { data, error } = await supabase
    .from("members")
    .update(payload)
    .eq("id", memberId)
    .eq("familyId", familyId)
    .select()
    .single();

  if (error) throw error;
  if (!data) throw Object.assign(new Error("Member not found"), { status: 404 });

  return data;
}

async function deleteMember(memberId, familyId) {
  if (!supabase) throw new Error("Supabase not configured");

  // CASCADE will remove relationships referencing this member
  const { error } = await supabase
    .from("members")
    .delete()
    .eq("id", memberId)
    .eq("familyId", familyId);

  if (error) throw error;
}

async function getMembersByFamily(familyId) {
  if (!supabase) throw new Error("Supabase not configured");

  const { data, error } = await supabase
    .from("members")
    .select("*")
    .eq("familyId", familyId)
    .order("createdAt", { ascending: true });

  if (error) throw error;
  return data || [];
}

// ===== RELATIONSHIP CRUD =====

async function addRelationship(familyId, { from, to, type }) {
  if (!supabase) throw new Error("Supabase not configured");

  const record = {
    id: uuidv4(),
    familyId,
    fromMemberId: from,
    toMemberId: to,
    type,
    createdAt: new Date().toISOString(),
  };

  const { error } = await supabase.from("relationships").insert([record]);
  if (error) throw error;

  // Return in frontend-expected shape
  return { id: record.id, from: record.fromMemberId, to: record.toMemberId, type: record.type };
}

async function removeRelationship(relationshipId, familyId) {
  if (!supabase) throw new Error("Supabase not configured");

  const { error } = await supabase
    .from("relationships")
    .delete()
    .eq("id", relationshipId)
    .eq("familyId", familyId);

  if (error) throw error;
}

async function getRelationshipsByFamily(familyId) {
  if (!supabase) throw new Error("Supabase not configured");

  const { data, error } = await supabase
    .from("relationships")
    .select("*")
    .eq("familyId", familyId);

  if (error) throw error;

  // Map DB columns to frontend shape: { id, from, to, type }
  return (data || []).map((r) => ({
    id: r.id,
    from: r.fromMemberId,
    to: r.toMemberId,
    type: r.type,
  }));
}

module.exports = {
  addMember,
  updateMember,
  deleteMember,
  getMembersByFamily,
  addRelationship,
  removeRelationship,
  getRelationshipsByFamily,
};
