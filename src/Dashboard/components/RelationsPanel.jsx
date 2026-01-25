import { useState } from "react";
import { useAppStore } from "../../store/appStore";

export default function RelationsPanel({ familyId }) {
  const { families, addRelationship, removeRelationship } = useAppStore();
  const family = families.find((f) => f.id === familyId);
  const members = family?.members || [];
  const relationships = family?.relationships || [];

  const [person1, setPerson1] = useState("");
  const [person2, setPerson2] = useState("");
  const [relationType, setRelationType] = useState("");

  const getRelationshipLabel = (type) => {
    const labels = {
      parent: "Parent of",
      spouse: "Married to",
    };
    return labels[type] || type;
  };

  const handleAddRelationship = () => {
    if (!person1 || !person2 || !relationType) {
      alert("Please fill all fields");
      return;
    }

    if (person1 === person2) {
      alert("Cannot create relationship with self");
      return;
    }

    // Check if relationship already exists
    const exists = relationships.some(
      (r) =>
        (r.from === person1 && r.to === person2 && r.type === relationType) ||
        (r.from === person2 && r.to === person1 && r.type === relationType),
    );

    if (exists) {
      alert("This relationship already exists");
      return;
    }

    addRelationship(familyId, {
      from: person1,
      to: person2,
      type: relationType,
    });

    // Reset form
    setPerson1("");
    setPerson2("");
    setRelationType("");
  };

  const getPersonName = (id) => {
    const person = members.find((m) => m.id === id);
    return person?.name || "Unknown";
  };

  return (
    <div className="max-w-6xl">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800">
          Family Relationships
        </h2>
        <p className="text-gray-600 mt-1">
          Define parent-child and spouse relationships
        </p>
      </div>

      {/* Add Relationship Form */}
      <div className="bg-white rounded-xl shadow-md p-6 mb-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">
          Add New Relationship
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Person 1
            </label>
            <select
              className="w-full border border-gray-300 rounded-lg px-4 py-2"
              value={person1}
              onChange={(e) => setPerson1(e.target.value)}
            >
              <option value="">Select person</option>
              {members.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Relationship
            </label>
            <select
              className="w-full border border-gray-300 rounded-lg px-4 py-2"
              value={relationType}
              onChange={(e) => setRelationType(e.target.value)}
            >
              <option value="">Select type</option>
              <option value="parent">is Parent of</option>
              <option value="spouse">is Married to</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Person 2
            </label>
            <select
              className="w-full border border-gray-300 rounded-lg px-4 py-2"
              value={person2}
              onChange={(e) => setPerson2(e.target.value)}
            >
              <option value="">Select person</option>
              {members
                .filter((m) => m.id !== person1)
                .map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
            </select>
          </div>

          <div className="flex items-end">
            <button
              onClick={handleAddRelationship}
              className="w-full bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 font-medium"
            >
              Add
            </button>
          </div>
        </div>

        <div className="mt-4 p-3 bg-blue-50 rounded-lg text-sm text-blue-800">
          <strong>💡 Tips:</strong> Add parent relationships to build the tree.
          Siblings are automatically detected (same parents).
        </div>
      </div>

      {/* Relationships List */}
      <div className="bg-white rounded-xl shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">
          All Relationships ({relationships.length})
        </h3>

        {relationships.length === 0 && (
          <div className="text-center py-12 text-gray-500">
            <div className="text-5xl mb-3">🔗</div>
            <p>No relationships defined yet</p>
          </div>
        )}

        <div className="space-y-2">
          {relationships.map((rel) => (
            <div
              key={rel.id}
              className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50"
            >
              <div className="flex items-center gap-4">
                <span className="font-medium text-gray-800">
                  {getPersonName(rel.from)}
                </span>
                <span
                  className={`px-3 py-1 rounded-full text-sm ${
                    rel.type === "parent"
                      ? "bg-blue-100 text-blue-700"
                      : "bg-green-100 text-green-700"
                  }`}
                >
                  {getRelationshipLabel(rel.type)}
                </span>
                <span className="font-medium text-gray-800">
                  {getPersonName(rel.to)}
                </span>
              </div>

              <button
                onClick={() => removeRelationship(familyId, rel.id)}
                className="text-red-500 hover:text-red-700 px-3 py-1 rounded hover:bg-red-50"
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
