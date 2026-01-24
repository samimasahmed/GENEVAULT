import { useState } from "react";

const createPerson = () => ({
  id: crypto.randomUUID(),
  name: "",
  dob: "",
  photo: null,
  files: [],
});

const AddFamilyModal = ({ onClose, onSave, initialData }) => {
  const [familyName, setFamilyName] = useState(initialData?.name || "");
  const [members, setMembers] = useState(initialData?.members || []);
  const [relations, setRelations] = useState(initialData?.relations || []);

  /* ------------------ PERSON CRUD ------------------ */

  const addPerson = () => {
    setMembers((prev) => [...prev, createPerson()]);
  };

  const updatePerson = (id, field, value) => {
    setMembers((prev) =>
      prev.map((p) => (p.id === id ? { ...p, [field]: value } : p)),
    );
  };

  const removePerson = (id) => {
    if (!window.confirm("Remove this person?")) return;

    setMembers((prev) => prev.filter((p) => p.id !== id));
    setRelations((prev) => prev.filter((r) => r.from !== id && r.to !== id));
  };

  /* ------------------ RELATIONS ------------------ */

  const addParent = (childId, parentId) => {
    if (!parentId) return;

    setRelations((prev) => [
      ...prev,
      { from: childId, type: "parent", to: parentId },
    ]);
  };

  const addSpouse = (a, b) => {
    if (!a || !b || a === b) return;

    setRelations((prev) => [
      ...prev,
      { from: a, type: "spouse", to: b },
      { from: b, type: "spouse", to: a },
    ]);
  };

  /* ------------------ UI ------------------ */

  return (
    <div className="fixed inset-0 bg-black/40 flex justify-center items-center z-50">
      <div className="bg-white rounded-xl w-[600px] max-h-[80vh] overflow-y-auto p-6">
        <h2 className="text-lg font-semibold mb-4">
          {initialData ? "Edit Family" : "Add New Family"}
        </h2>

        <input
          className="w-full border rounded px-3 py-2 mb-4"
          placeholder="Family Name"
          value={familyName}
          onChange={(e) => setFamilyName(e.target.value)}
        />

        {members.map((p) => (
          <div key={p.id} className="border rounded-lg p-4 mb-4 relative">
            <button
              onClick={() => removePerson(p.id)}
              className="absolute top-2 right-2 text-gray-500 hover:text-black"
            >
              ×
            </button>

            <input
              className="w-full border px-2 py-1 rounded mb-2"
              placeholder="Name"
              value={p.name}
              onChange={(e) => updatePerson(p.id, "name", e.target.value)}
            />

            <input
              type="date"
              className="w-full border px-2 py-1 rounded mb-3"
              value={p.dob}
              onChange={(e) => updatePerson(p.id, "dob", e.target.value)}
            />

            {/* RELATIONS */}
            <div className="space-y-2 text-sm">
              {/* Add Parent */}
              <div className="flex gap-2">
                <span className="w-16">Parent</span>
                <select
                  className="border rounded px-2 py-1 flex-1"
                  onChange={(e) => addParent(p.id, e.target.value)}
                >
                  <option value="">Select</option>
                  {members
                    .filter((m) => m.id !== p.id)
                    .map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name || "Unnamed"}
                      </option>
                    ))}
                </select>
              </div>

              {/* Add Spouse */}
              <div className="flex gap-2">
                <span className="w-16">Spouse</span>
                <select
                  className="border rounded px-2 py-1 flex-1"
                  onChange={(e) => addSpouse(p.id, e.target.value)}
                >
                  <option value="">Select</option>
                  {members
                    .filter((m) => m.id !== p.id)
                    .map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name || "Unnamed"}
                      </option>
                    ))}
                </select>
              </div>
            </div>
          </div>
        ))}

        <button onClick={addPerson} className="text-sm text-blue-600 mb-4">
          + Add Person
        </button>

        <div className="flex justify-end gap-2">
          <button onClick={onClose}>Cancel</button>
          <button
            className="bg-black text-white px-4 py-2 rounded"
            onClick={() =>
              onSave({
                ...initialData,
                name: familyName,
                members,
                relations,
              })
            }
          >
            Save Family
          </button>
        </div>
      </div>
    </div>
  );
};

export default AddFamilyModal;
