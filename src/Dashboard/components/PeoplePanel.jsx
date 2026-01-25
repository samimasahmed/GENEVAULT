// src/Dashboard/components/PeoplePanel.jsx
import { useState } from "react";
import { useAppStore } from "../../store/appStore";
import EditPersonModal from "./EditPersonModal";

export default function PeoplePanel({ familyId }) {
  const { families, deleteMember } = useAppStore();
  const family = families.find((f) => f.id === familyId);
  const members = family?.members || [];

  const [editingPerson, setEditingPerson] = useState(null);

  const createEmptyPerson = () => ({
    name: "",
    dob: "",
    gender: "",
    height: "",
    bloodType: "",
    photo: null,
    documents: [],
  });

  const handleDelete = (memberId) => {
    if (window.confirm("Delete this person and all their relationships?")) {
      deleteMember(familyId, memberId);
    }
  };

  const getInitials = (name) => {
    if (!name) return "?";
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <div className="max-w-7xl">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Family Members</h2>
          <p className="text-gray-600 mt-1">
            Manage people in your family tree
          </p>
        </div>
        <button
          onClick={() => setEditingPerson(createEmptyPerson())}
          className="bg-blue-600 text-white px-5 py-2.5 rounded-lg hover:bg-blue-700 font-medium flex items-center gap-2"
        >
          <span className="text-lg">+</span> Add Person
        </button>
      </div>

      {/* Empty state */}
      {members.length === 0 && (
        <div className="bg-white rounded-xl shadow-md p-12 text-center">
          <div className="text-6xl mb-4">👥</div>
          <h3 className="text-lg font-semibold text-gray-800 mb-2">
            No family members yet
          </h3>
          <p className="text-gray-600 mb-6">
            Start building your family tree by adding your first family member
          </p>
          <button
            onClick={() => setEditingPerson(createEmptyPerson())}
            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 font-medium"
          >
            Add First Person
          </button>
        </div>
      )}

      {/* People grid */}
      {members.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {members.map((person) => {
            const photoUrl =
              person.photo instanceof File
                ? URL.createObjectURL(person.photo)
                : person.photo;

            const age =
              person.dob &&
              Math.floor((new Date() - new Date(person.dob)) / 31557600000);

            const bgGradient =
              person.gender === "male"
                ? "from-blue-400 to-blue-600"
                : person.gender === "female"
                  ? "from-pink-400 to-pink-600"
                  : "from-gray-400 to-gray-600";

            return (
              <div
                key={person.id}
                className="bg-white rounded-xl shadow-md hover:shadow-xl transition-shadow relative overflow-hidden"
              >
                {/* Delete button */}
                <button
                  onClick={() => handleDelete(person.id)}
                  className="absolute top-3 right-3 z-10 w-8 h-8 bg-white rounded-full shadow-md flex items-center justify-center text-gray-400 hover:text-red-600 hover:bg-red-50 transition"
                >
                  ×
                </button>

                <div className="p-6 text-center">
                  {/* Avatar/Photo */}
                  {photoUrl ? (
                    <img
                      src={photoUrl}
                      alt={person.name}
                      className="w-24 h-24 rounded-full object-cover mx-auto mb-4 border-4 border-white shadow-lg"
                    />
                  ) : (
                    <div
                      className={`w-24 h-24 rounded-full bg-gradient-to-br ${bgGradient} text-white flex items-center justify-center mx-auto mb-4 text-3xl font-bold shadow-lg`}
                    >
                      {getInitials(person.name)}
                    </div>
                  )}

                  {/* Name */}
                  <h3 className="font-bold text-lg text-gray-800 mb-1">
                    {person.name || "Unnamed"}
                  </h3>

                  {/* Gender badge */}
                  {person.gender && (
                    <div
                      className={`inline-block px-3 py-1 rounded-full text-xs font-medium mb-2 ${
                        person.gender === "male"
                          ? "bg-blue-100 text-blue-700"
                          : person.gender === "female"
                            ? "bg-pink-100 text-pink-700"
                            : "bg-gray-100 text-gray-700"
                      }`}
                    >
                      {person.gender === "male"
                        ? "♂ Male"
                        : person.gender === "female"
                          ? "♀ Female"
                          : "⚬ Other"}
                    </div>
                  )}

                  {/* Age */}
                  {age && (
                    <p className="text-sm text-gray-600 mb-3">
                      Age: {age} years
                    </p>
                  )}

                  {/* Additional info */}
                  <div className="text-xs text-gray-500 space-y-1 mb-4">
                    {person.bloodType && (
                      <div>Blood Type: {person.bloodType}</div>
                    )}
                    {person.height && <div>Height: {person.height} cm</div>}
                  </div>

                  {/* Edit button */}
                  <button
                    onClick={() => setEditingPerson(person)}
                    className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 font-medium transition"
                  >
                    Edit Details
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Edit modal */}
      {editingPerson && (
        <EditPersonModal
          familyId={familyId}
          person={editingPerson}
          onClose={() => setEditingPerson(null)}
          isNew={!editingPerson.id}
        />
      )}
    </div>
  );
}
