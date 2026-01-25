import { useState } from "react";
import { useFamilyStore } from "../store/familyStore";
import EditPeopleModal from "./EditPeopleModal";

export default function PeoplePanel() {
  const { people, addPerson, updatePerson, removePerson } = useFamilyStore();

  const [editing, setEditing] = useState(null);

  const createEmptyPerson = () => ({
    id: crypto.randomUUID(),
    name: "",
    dob: "",
    gender: "",
    photo: null,
    documents: [],
    fatherId: null,
    motherId: null,
    spouseId: null,
  });

  return (
    <div>
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold">Family Members</h2>

        <button
          onClick={() => setEditing(createEmptyPerson())}
          className="bg-black text-white px-4 py-2 rounded"
        >
          + Add Person
        </button>
      </div>

      {/* Empty state */}
      {people.length === 0 && (
        <div className="text-gray-500">No family members yet.</div>
      )}

      {/* People grid */}
      <div className="grid grid-cols-4 gap-4">
        {people.map((p) => (
          <div
            key={p.id}
            className="bg-white rounded-xl shadow p-4 text-center relative"
          >
            {/* Delete */}
            <button
              onClick={() => removePerson(p.id)}
              className="absolute top-2 right-2 text-gray-400 hover:text-black"
            >
              ×
            </button>

            {/* Avatar */}
            <div className="w-16 h-16 rounded-full bg-black text-white flex items-center justify-center mx-auto mb-2 text-lg">
              {p.name?.[0]?.toUpperCase() || "?"}
            </div>

            <div className="font-medium">{p.name || "Unnamed"}</div>

            <button
              onClick={() => setEditing(p)}
              className="text-sm text-blue-600 mt-2 w-full"
            >
              Edit
            </button>
          </div>
        ))}
      </div>

      {/* Edit modal */}
      {editing && (
        <EditPeopleModal
          person={editing}
          onClose={() => setEditing(null)}
          onSave={(data) => {
            const exists = people.find((p) => p.id === data.id);
            if (exists) {
              updatePerson(data.id, data);
            } else {
              addPerson(data);
            }
            setEditing(null);
          }}
        />
      )}
    </div>
  );
}
