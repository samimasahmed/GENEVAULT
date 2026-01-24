import { useState } from "react";

const AddFamilyModal = ({ onClose, onSave }) => {
  const [familyName, setFamilyName] = useState("");
  const [members, setMembers] = useState([]);

  const addMember = () => {
    setMembers([
      ...members,
      {
        id: Date.now(),
        name: "",
        age: "",
        height: "",
        dob: ""
      }
    ]);
  };

  const updateMember = (id, field, value) => {
    setMembers(
      members.map((m) =>
        m.id === id ? { ...m, [field]: value } : m
      )
    );
  };

  const handleSave = () => {
    if (!familyName.trim()) {
      alert("Family name is required");
      return;
    }

    onSave({
      name: familyName,
      members
    });
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white w-[520px] max-h-[80vh] overflow-y-auto rounded-xl p-6">

        <h2 className="text-lg font-semibold mb-4">
          Add New Family
        </h2>

        {/* Family Name */}
        <input
          placeholder="Family Name"
          value={familyName}
          onChange={(e) => setFamilyName(e.target.value)}
          className="w-full border rounded px-3 py-2 mb-4"
        />

        {/* Members */}
        {members.map((m, i) => (
          <div key={m.id} className="border rounded p-3 mb-3">
            <div className="font-medium mb-2">
              Member {i + 1}
            </div>

            <input
              placeholder="Name"
              value={m.name}
              onChange={(e) =>
                updateMember(m.id, "name", e.target.value)
              }
              className="w-full border rounded px-2 py-1 mb-2"
            />

            <div className="flex gap-2">
              <input
                placeholder="Age"
                value={m.age}
                onChange={(e) =>
                  updateMember(m.id, "age", e.target.value)
                }
                className="w-1/3 border rounded px-2 py-1"
              />

              <input
                placeholder="Height"
                value={m.height}
                onChange={(e) =>
                  updateMember(m.id, "height", e.target.value)
                }
                className="w-1/3 border rounded px-2 py-1"
              />

              <input
                type="date"
                value={m.dob}
                onChange={(e) =>
                  updateMember(m.id, "dob", e.target.value)
                }
                className="w-1/3 border rounded px-2 py-1"
              />
            </div>
          </div>
        ))}

        <button
          onClick={addMember}
          className="text-sm text-blue-600 mt-2"
        >
          + Add Member
        </button>

        {/* Actions */}
        <div className="flex justify-end gap-3 mt-6">
          <button onClick={onClose} className="text-gray-600">
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="bg-black text-white px-4 py-2 rounded"
          >
            Save Family
          </button>
        </div>

      </div>
    </div>
  );
};

export default AddFamilyModal;
