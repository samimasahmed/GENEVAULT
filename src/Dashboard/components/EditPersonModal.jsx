import { useState } from "react";
import { useAppStore } from "../../store/appStore";
import { fileAPI } from "../../api/fileAPI";

export default function EditPersonModal({ familyId, person, onClose, isNew, onAdded }) {
  const { addMember, updateMember } = useAppStore();
  const [data, setData] = useState({ ...person });
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState(null);

  const update = (field, value) => {
    setData((prev) => ({ ...prev, [field]: value }));
  };

  // Upload photo to Supabase Storage and store the returned URL
  const handlePhotoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Show immediate preview while uploading
    const reader = new FileReader();
    reader.onloadend = () => update("photoPreview", reader.result);
    reader.readAsDataURL(file);

    setUploading(true);
    setUploadError(null);

    try {
      // We need a memberId. For new members, use a temp ID or the person's existing ID.
      const tempMemberId = person.id || "temp-" + Date.now();
      const res = await fileAPI.upload([file], tempMemberId, familyId, "photo");
      const uploaded = res.data.files[0];
      if (uploaded?.publicUrl) {
        update("photo", uploaded.publicUrl);
        update("photoFileId", uploaded.id);
      }
    } catch (err) {
      console.error("Photo upload failed:", err);
      setUploadError("Photo upload failed. The image will be saved locally as a fallback.");
      // Fallback: keep the base64 preview as the photo
      if (data.photoPreview) {
        update("photo", data.photoPreview);
      }
    } finally {
      setUploading(false);
    }
  };

  // Upload medical documents to Supabase Storage
  const handleDocUpload = async (e) => {
    const files = [...e.target.files];
    if (files.length === 0) return;

    setUploading(true);
    setUploadError(null);

    try {
      const tempMemberId = person.id || "temp-" + Date.now();
      const res = await fileAPI.upload(files, tempMemberId, familyId, "document");
      const newDocs = res.data.files.map((f) => ({
        id: f.id,
        name: f.fileName,
        type: f.fileType,
        size: f.fileSize,
        url: f.publicUrl,
        storagePath: f.storagePath,
      }));

      update("documents", [...(data.documents || []), ...newDocs]);
    } catch (err) {
      console.error("Document upload failed:", err);
      setUploadError("Document upload failed. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  // Remove a document
  const handleRemoveDoc = async (doc, index) => {
    if (doc.id) {
      try {
        await fileAPI.delete(doc.id);
      } catch (err) {
        console.error("Failed to delete file from storage:", err);
      }
    }
    const updated = [...(data.documents || [])];
    updated.splice(index, 1);
    update("documents", updated);
  };

  const handleSave = () => {
    if (!data.name?.trim()) {
      alert("Please enter a name");
      return;
    }
    // Clean up preview field before saving
    const { photoPreview, ...saveData } = data;
    if (isNew) {
      const id = addMember(familyId, saveData);
      onAdded?.(id);
    } else {
      updateMember(familyId, person.id, saveData);
    }
    onClose();
  };

  const formatFileSize = (bytes) => {
    if (!bytes) return "";
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  };

  const displayPhoto = data.photoPreview || data.photo;

  const inputStyle = {
    width: "100%",
    padding: "0.6rem 1rem",
    borderRadius: "10px",
    border: "1px solid var(--input-border)",
    background: "var(--input-bg)",
    color: "var(--text-primary)",
    fontSize: "0.9rem",
    outline: "none",
    boxSizing: "border-box",
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "var(--bg-overlay)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 50,
      }}
    >
      <div
        className="animate-scale-in theme-transition"
        style={{
          background: "var(--bg-elevated)",
          borderRadius: "20px",
          width: "500px",
          maxHeight: "90vh",
          overflowY: "auto",
          boxShadow: "var(--shadow-xl)",
          border: "1px solid var(--border-primary)",
        }}
      >
        <div
          style={{
            position: "sticky",
            top: 0,
            background: "var(--bg-elevated)",
            borderBottom: "1px solid var(--border-primary)",
            padding: "1.25rem 1.5rem",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            zIndex: 1,
          }}
        >
          <h2 style={{ fontSize: "1.2rem", fontWeight: 700, color: "var(--text-primary)", margin: 0 }}>
            {isNew ? "Add New Person" : "Edit Person"}
          </h2>
          <button onClick={onClose} style={{ background: "none", border: "none", color: "var(--text-tertiary)", fontSize: "1.5rem", cursor: "pointer", lineHeight: 1 }}>×</button>
        </div>

        <div style={{ padding: "1.5rem", display: "flex", flexDirection: "column", gap: "1rem" }}>
          <div>
            <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 600, color: "var(--text-secondary)", marginBottom: "0.4rem" }}>Full Name *</label>
            <input style={inputStyle} placeholder="Enter full name" value={data.name} onChange={(e) => update("name", e.target.value)} />
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
            <div>
              <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 600, color: "var(--text-secondary)", marginBottom: "0.4rem" }}>Date of Birth</label>
              <input type="date" style={inputStyle} value={data.dob || ""} onChange={(e) => update("dob", e.target.value)} />
            </div>
            <div>
              <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 600, color: "var(--text-secondary)", marginBottom: "0.4rem" }}>Gender</label>
              <select style={inputStyle} value={data.gender || ""} onChange={(e) => update("gender", e.target.value)}>
                <option value="">Select</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
            <div>
              <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 600, color: "var(--text-secondary)", marginBottom: "0.4rem" }}>Height (cm)</label>
              <input type="number" style={inputStyle} placeholder="e.g., 175" value={data.height || ""} onChange={(e) => update("height", e.target.value)} />
            </div>
            <div>
              <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 600, color: "var(--text-secondary)", marginBottom: "0.4rem" }}>Blood Type</label>
              <select style={inputStyle} value={data.bloodType || ""} onChange={(e) => update("bloodType", e.target.value)}>
                <option value="">Select</option>
                <option value="A+">A+</option><option value="A-">A-</option>
                <option value="B+">B+</option><option value="B-">B-</option>
                <option value="AB+">AB+</option><option value="AB-">AB-</option>
                <option value="O+">O+</option><option value="O-">O-</option>
              </select>
            </div>
          </div>

          {/* Profile Photo Upload */}
          <div>
            <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 600, color: "var(--text-secondary)", marginBottom: "0.4rem" }}>Profile Photo</label>
            <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
              <div style={{
                width: "50px", height: "50px", borderRadius: "50%",
                background: "var(--input-bg)", border: "1px solid var(--border-primary)",
                overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center",
                position: "relative",
              }}>
                {displayPhoto ? (
                  <img src={displayPhoto} alt="Preview" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                ) : (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--text-tertiary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                    <circle cx="12" cy="7" r="4" />
                  </svg>
                )}
                {uploading && (
                  <div style={{
                    position: "absolute", inset: 0,
                    background: "rgba(0,0,0,0.5)", display: "flex",
                    alignItems: "center", justifyContent: "center",
                    borderRadius: "50%",
                  }}>
                    <div style={{
                      width: "16px", height: "16px", border: "2px solid #fff",
                      borderTopColor: "transparent", borderRadius: "50%",
                      animation: "spin 0.8s linear infinite",
                    }} />
                  </div>
                )}
              </div>
              <input type="file" accept="image/*" style={{ ...inputStyle, flex: 1 }} onChange={handlePhotoUpload} />
            </div>
          </div>

          {/* Medical Documents Upload */}
          <div>
            <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 600, color: "var(--text-secondary)", marginBottom: "0.4rem" }}>Medical Documents</label>
            <input
              type="file"
              multiple
              accept=".pdf,.doc,.docx,.txt,.jpg,.jpeg,.png"
              style={inputStyle}
              onChange={handleDocUpload}
            />
            <p style={{ fontSize: "0.7rem", color: "var(--text-tertiary)", marginTop: "0.25rem" }}>
              Upload medical records, reports, lab results (PDF, DOC, images). Max 10MB each.
            </p>

            {/* Uploaded documents list */}
            {data.documents && data.documents.length > 0 && (
              <div style={{ marginTop: "0.75rem", display: "flex", flexDirection: "column", gap: "0.4rem" }}>
                {data.documents.map((doc, i) => (
                  <div
                    key={doc.id || i}
                    style={{
                      display: "flex", alignItems: "center", gap: "0.6rem",
                      padding: "0.5rem 0.75rem", borderRadius: "8px",
                      background: "var(--bg-tertiary)", border: "1px solid var(--border-primary)",
                    }}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--text-secondary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                      <polyline points="14 2 14 8 20 8" />
                    </svg>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: "0.8rem", fontWeight: 600, color: "var(--text-primary)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {doc.name || `Document ${i + 1}`}
                      </div>
                      <div style={{ fontSize: "0.65rem", color: "var(--text-tertiary)" }}>
                        {formatFileSize(doc.size)}
                      </div>
                    </div>
                    <button
                      onClick={() => handleRemoveDoc(doc, i)}
                      style={{
                        background: "none", border: "none",
                        color: "var(--text-tertiary)", fontSize: "1.1rem",
                        cursor: "pointer", padding: "0 0.25rem", lineHeight: 1,
                      }}
                      title="Remove document"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Upload status */}
          {uploadError && (
            <div style={{
              padding: "0.5rem 0.75rem", borderRadius: "8px",
              background: "var(--danger-bg)", border: "1px solid var(--danger-border)",
              fontSize: "0.75rem", color: "var(--danger)",
            }}>
              {uploadError}
            </div>
          )}

          {uploading && (
            <div style={{
              padding: "0.5rem 0.75rem", borderRadius: "8px",
              background: "var(--info-bg)", border: "1px solid var(--info-border)",
              fontSize: "0.75rem", color: "var(--info)",
              display: "flex", alignItems: "center", gap: "0.5rem",
            }}>
              <div style={{
                width: "12px", height: "12px", border: "2px solid var(--info)",
                borderTopColor: "transparent", borderRadius: "50%",
                animation: "spin 0.8s linear infinite",
              }} />
              Uploading files...
            </div>
          )}
        </div>

        <div
          style={{
            position: "sticky",
            bottom: 0,
            background: "var(--bg-tertiary)",
            borderTop: "1px solid var(--border-primary)",
            padding: "1rem 1.5rem",
            display: "flex",
            justifyContent: "flex-end",
            gap: "0.75rem",
          }}
        >
          <button onClick={onClose} style={{ padding: "0.6rem 1.25rem", borderRadius: "10px", border: "1px solid var(--border-primary)", background: "var(--card-bg)", color: "var(--text-primary)", fontWeight: 600, fontSize: "0.85rem", cursor: "pointer" }}>
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={uploading}
            style={{
              padding: "0.6rem 1.25rem", borderRadius: "10px", border: "none",
              background: uploading ? "var(--text-tertiary)" : "var(--accent-primary)",
              color: "#ffffff", fontWeight: 600, fontSize: "0.85rem",
              cursor: uploading ? "not-allowed" : "pointer",
            }}
          >
            {isNew ? "Add Person" : "Save Changes"}
          </button>
        </div>
      </div>
    </div>
  );
}
