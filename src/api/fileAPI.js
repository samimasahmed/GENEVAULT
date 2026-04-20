import api from "./api";

/**
 * File upload/download/delete API for Supabase Storage.
 * All requests are authenticated via HttpOnly cookies (withCredentials).
 */
export const fileAPI = {
  /**
   * Upload one or more files tied to a family member.
   * @param {File[]} files - Array of File objects from an <input type="file">
   * @param {string} memberId - The member this file belongs to
   * @param {string} familyId - The family this file belongs to
   * @param {string} category - "photo" | "document"
   * @returns {Promise<{files: Array}>}
   */
  upload: async (files, memberId, familyId, category = "document") => {
    const formData = new FormData();
    files.forEach((file) => formData.append("files", file));
    if (memberId) formData.append("memberId", memberId);
    if (familyId) formData.append("familyId", familyId);
    formData.append("category", category);

    return api.post("/files/upload", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },

  /**
   * List files for a member and/or family.
   */
  list: (memberId, familyId, category) => {
    const params = {};
    if (memberId) params.memberId = memberId;
    if (familyId) params.familyId = familyId;
    if (category) params.category = category;
    return api.get("/files", { params });
  },

  /**
   * Get a signed download URL for a specific file.
   */
  getDownloadUrl: (fileId) => api.get(`/files/${fileId}/download`),

  /**
   * Delete a file from storage and metadata.
   */
  delete: (fileId) => api.delete(`/files/${fileId}`),
};

export default fileAPI;
