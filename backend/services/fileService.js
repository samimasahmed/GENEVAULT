const { v4: uuidv4 } = require("uuid");
const path = require("path");
const supabase = require("../db");

const BUCKET_NAME = "genevault-files";

/**
 * Upload multiple files to Supabase Storage and save metadata to the files table.
 * @returns {Array} array of successfully uploaded file records
 */
async function uploadFiles(userId, files, { familyId, memberId, category }) {
  if (!supabase) throw new Error("Supabase not configured");

  const uploaded = [];

  for (const file of files) {
    const fileId = uuidv4();
    const ext = path.extname(file.originalname) || "";
    const storagePath = `${userId}/${familyId || "general"}/${fileId}${ext}`;

    // Upload to Supabase Storage
    const { error: uploadError } = await supabase.storage
      .from(BUCKET_NAME)
      .upload(storagePath, file.buffer, {
        contentType: file.mimetype,
        upsert: false,
      });

    if (uploadError) {
      console.error("Storage upload error:", uploadError.message);
      continue;
    }

    // Get public URL
    const { data: urlData } = supabase.storage
      .from(BUCKET_NAME)
      .getPublicUrl(storagePath);

    const publicUrl = urlData?.publicUrl || null;

    const record = {
      id: fileId,
      userId,
      familyId: familyId || null,
      memberId: memberId || null,
      fileName: file.originalname,
      fileType: file.mimetype,
      fileSize: file.size,
      storagePath,
      publicUrl,
      category: category || "document",
      createdAt: new Date().toISOString(),
    };

    const { error: insertError } = await supabase
      .from("files")
      .insert([record]);

    if (insertError) {
      console.error("DB insert error:", insertError.message);
      // Clean up the orphaned storage object
      await supabase.storage.from(BUCKET_NAME).remove([storagePath]);
      continue;
    }

    uploaded.push(record);
  }

  return uploaded;
}

/**
 * List files for a user with optional filters.
 */
async function listFiles(userId, { memberId, familyId, category } = {}) {
  if (!supabase) throw new Error("Supabase not configured");

  let query = supabase
    .from("files")
    .select("*")
    .eq("userId", userId)
    .order("createdAt", { ascending: false });

  if (memberId) query = query.eq("memberId", memberId);
  if (familyId) query = query.eq("familyId", familyId);
  if (category) query = query.eq("category", category);

  const { data, error } = await query;
  if (error) throw error;

  return data || [];
}

/**
 * Get a signed download URL for a file. Validates ownership.
 */
async function getSignedUrl(fileId, userId) {
  if (!supabase) throw new Error("Supabase not configured");

  const { data: file, error } = await supabase
    .from("files")
    .select("*")
    .eq("id", fileId)
    .maybeSingle();

  if (error) throw error;
  if (!file) throw Object.assign(new Error("File not found"), { status: 404 });
  if (file.userId !== userId) throw Object.assign(new Error("Not authorized"), { status: 401 });

  const { data: signedData, error: signErr } = await supabase.storage
    .from(BUCKET_NAME)
    .createSignedUrl(file.storagePath, 3600);

  if (signErr) throw signErr;

  return {
    url: signedData.signedUrl,
    fileName: file.fileName,
    fileType: file.fileType,
  };
}

/**
 * Delete a file from storage and metadata. Validates ownership.
 */
async function deleteFile(fileId, userId) {
  if (!supabase) throw new Error("Supabase not configured");

  const { data: file, error } = await supabase
    .from("files")
    .select("*")
    .eq("id", fileId)
    .maybeSingle();

  if (error) throw error;
  if (!file) throw Object.assign(new Error("File not found"), { status: 404 });
  if (file.userId !== userId) throw Object.assign(new Error("Not authorized"), { status: 401 });

  // Delete from storage (non-fatal if this fails)
  const { error: storageErr } = await supabase.storage
    .from(BUCKET_NAME)
    .remove([file.storagePath]);

  if (storageErr) {
    console.error("Storage delete error:", storageErr.message);
  }

  // Delete metadata
  const { error: deleteErr } = await supabase
    .from("files")
    .delete()
    .eq("id", fileId);

  if (deleteErr) throw deleteErr;
}

module.exports = {
  uploadFiles,
  listFiles,
  getSignedUrl,
  deleteFile,
};
