import { useState } from "react";
import { useAppStore } from "../../store/appStore";

const AddFamilyModal = ({ onClose }) => {
  const { addFamily } = useAppStore();
  const [familyName, setFamilyName] = useState("");
  const [members, setMembers] = useState([]);

  const createEmptyMember = () => ({
    id: crypto.randomUUID(),
    name: "",
    dob: "",
    gender: "",
    height: "",
    bloodType: "",
    photo: null,
    documents: [],
    fatherId: null,
    motherId: null,
    spouseId: null,
  });

  const addMember = () => {
    setMembers((prev) => [...prev, createEmptyMember()]);
  };

  const updateMember = (id, field, value) => {
    setMembers((prev) =>
      prev.map((m) => (m.id === id ? { ...m, [field]: value } : m)),
    );
  };

  const removeMember = (id) => {
    setMembers((prev) => prev.filter((m) => m.id !== id));
  };

  const handleSave = () => {
    if (!familyName.trim()) {
      alert("Please enter a family name");
      return;
    }

    addFamily({
      name: familyName,
      members: members,
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl w-[600px] max-h-[85vh] overflow-y-auto shadow-2xl">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between">
          <h2 className="text-xl font-semibold">Create New Family</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-2xl leading-none"
          >
            ×
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Family Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Family Name *
            </label>
            <input
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="e.g., Smith Family"
              value={familyName}
              onChange={(e) => setFamilyName(e.target.value)}
            />
          </div>

          {/* Members Section */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <label className="block text-sm font-medium text-gray-700">
                Family Members
              </label>
              <button
                onClick={addMember}
                className="text-sm text-blue-600 hover:text-blue-800"
              >
                + Add Member
              </button>
            </div>

            {members.length === 0 && (
              <p className="text-sm text-gray-500 text-center py-8 border-2 border-dashed rounded-lg">
                No members added yet. Click "Add Member" to start.
              </p>
            )}

            {members.map((m, index) => (
              <div
                key={m.id}
                className="border border-gray-200 rounded-lg p-4 mb-3 bg-gray-50 relative"
              >
                <button
                  onClick={() => removeMember(m.id)}
                  className="absolute top-2 right-2 text-gray-400 hover:text-red-600 text-xl"
                >
                  ×
                </button>

                <div className="text-sm font-medium text-gray-700 mb-3">
                  Member {index + 1}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <input
                    className="border border-gray-300 px-3 py-2 rounded-lg col-span-2"
                    placeholder="Full Name"
                    value={m.name}
                    onChange={(e) => updateMember(m.id, "name", e.target.value)}
                  />

                  <input
                    type="date"
                    className="border border-gray-300 px-3 py-2 rounded-lg"
                    value={m.dob}
                    onChange={(e) => updateMember(m.id, "dob", e.target.value)}
                  />

                  <select
                    className="border border-gray-300 px-3 py-2 rounded-lg"
                    value={m.gender}
                    onChange={(e) =>
                      updateMember(m.id, "gender", e.target.value)
                    }
                  >
                    <option value="">Gender</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 bg-gray-50 border-t px-6 py-4 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-5 py-2 border border-gray-300 rounded-lg hover:bg-gray-100"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="px-5 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Create Family
          </button>
        </div>
      </div>
    </div>
  );
};

export default AddFamilyModal;
