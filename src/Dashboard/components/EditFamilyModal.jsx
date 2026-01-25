import { useState } from "react";
import { useAppStore } from "../../store/appStore";

const EditFamilyModal = ({ family, onClose }) => {
  const { updateFamily } = useAppStore();
  const [familyName, setFamilyName] = useState(family.name);

  const handleSave = () => {
    if (!familyName.trim()) {
      alert("Please enter a family name");
      return;
    }

    updateFamily(family.id, { name: familyName });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl w-[450px] shadow-2xl">
        <div className="border-b px-6 py-4 flex items-center justify-between">
          <h2 className="text-xl font-semibold">Edit Family</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-2xl leading-none"
          >
            ×
          </button>
        </div>

        <div className="p-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Family Name
          </label>
          <input
            className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Enter family name"
            value={familyName}
            onChange={(e) => setFamilyName(e.target.value)}
            autoFocus
          />
        </div>

        <div className="bg-gray-50 border-t px-6 py-4 flex justify-end gap-3">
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
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
};

export default EditFamilyModal;
