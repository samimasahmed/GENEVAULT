const { v4: uuidv4 } = require("uuid");
const supabase = require("../db");
const memberService = require("./memberService");

/**
 * Get all families for a user, with members and relationships populated.
 */
async function getByUserId(userId) {
  if (!supabase) throw new Error("Supabase not configured");

  const { data, error } = await supabase
    .from("families")
    .select("id, name, userId, createdAt, updatedAt")
    .eq("userId", userId)
    .order("createdAt", { ascending: false });

  if (error) throw error;

  // Populate members + relationships for each family
  const families = data || [];
  for (const family of families) {
    family.members = await memberService.getMembersByFamily(family.id);
    family.relationships = await memberService.getRelationshipsByFamily(family.id);
  }

  return families;
}

/**
 * Get a single family by ID with populated members/relationships.
 */
async function getById(id, userId) {
  if (!supabase) throw new Error("Supabase not configured");

  const { data, error } = await supabase
    .from("families")
    .select("id, name, userId, createdAt, updatedAt")
    .eq("id", id)
    .maybeSingle();

  if (error) throw error;
  if (!data) throw Object.assign(new Error("Family not found"), { status: 404 });
  if (data.userId !== userId) throw Object.assign(new Error("Not authorized"), { status: 401 });

  data.members = await memberService.getMembersByFamily(id);
  data.relationships = await memberService.getRelationshipsByFamily(id);

  return data;
}

/**
 * Create a new family (name only — members added separately).
 */
async function create(userId, { name }) {
  if (!supabase) throw new Error("Supabase not configured");

  const newFamily = {
    id: uuidv4(),
    name,
    userId,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  const { error } = await supabase.from("families").insert([newFamily]);
  if (error) throw error;

  // Return with empty arrays for consistency
  return { ...newFamily, members: [], relationships: [] };
}

/**
 * Update family metadata (name only). Members/relationships have their own endpoints.
 */
async function update(id, userId, updates) {
  if (!supabase) throw new Error("Supabase not configured");

  await getById(id, userId); // ownership check

  const payload = { updatedAt: new Date().toISOString() };
  if (updates.name !== undefined) payload.name = updates.name;

  const { data, error } = await supabase
    .from("families")
    .update(payload)
    .eq("id", id)
    .select("id, name, userId, createdAt, updatedAt")
    .single();

  if (error) throw error;

  // Re-populate
  data.members = await memberService.getMembersByFamily(id);
  data.relationships = await memberService.getRelationshipsByFamily(id);

  return data;
}

/**
 * Delete a family (CASCADE deletes members + relationships).
 */
async function remove(id, userId) {
  if (!supabase) throw new Error("Supabase not configured");

  await getById(id, userId); // ownership check

  const { error } = await supabase.from("families").delete().eq("id", id);
  if (error) throw error;
}

module.exports = {
  getByUserId,
  getById,
  create,
  update,
  remove,
};
