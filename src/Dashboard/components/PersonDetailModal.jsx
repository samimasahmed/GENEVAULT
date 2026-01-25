import { useAppStore } from "../../store/appStore";

export default function PersonDetailModal({ familyId, person, onClose }) {
  const {
    getParents,
    getChildren,
    getSpouse,
    getSiblings,
    addRelationship,
    removeRelationship,
    families,
  } = useAppStore();

  const family = families.find((f) => f.id === familyId);
  const members = family?.members || [];
  const relationships = family?.relationships || [];

  const parents = getParents(familyId, person.id);
  const children = getChildren(familyId, person.id);
  const spouse = getSpouse(familyId, person.id);
  const siblings = getSiblings(familyId, person.id);

  const availableMembers = members.filter(
    (m) =>
      m.id !== person.id &&
      !parents.find((p) => p.id === m.id) &&
      !children.find((c) => c.id === m.id) &&
      (!spouse || spouse.id !== m.id),
  );

  const handleAddParent = () => {
    const parentId = prompt(
      `Available members:\n${availableMembers.map((m, i) => `${i + 1}. ${m.name}`).join("\n")}\n\nEnter the number of who you want to add as parent:`,
    );

    const index = parseInt(parentId) - 1;
    if (index >= 0 && index < availableMembers.length) {
      addRelationship(
        familyId,
        availableMembers[index].id,
        person.id,
        "parent",
      );
    }
  };

  const handleAddSpouse = () => {
    const spouseId = prompt(
      `Available members:\n${availableMembers.map((m, i) => `${i + 1}. ${m.name}`).join("\n")}\n\nEnter the number of who you want to add as spouse:`,
    );

    const index = parseInt(spouseId) - 1;
    if (index >= 0 && index < availableMembers.length) {
      addRelationship(
        familyId,
        person.id,
        availableMembers[index].id,
        "spouse",
      );
    }
  };

  const handleAddChild = () => {
    const childId = prompt(
      `Available members:\n${availableMembers.map((m, i) => `${i + 1}. ${m.name}`).join("\n")}\n\nEnter the number of who you want to add as child:`,
    );

    const index = parseInt(childId) - 1;
    if (index >= 0 && index < availableMembers.length) {
      addRelationship(
        familyId,
        person.id,
        availableMembers[index].id,
        "parent",
      );
    }
  };

  const handleRemoveRelationship = (relId) => {
    if (window.confirm("Remove this relationship?")) {
      removeRelationship(familyId, relId);
    }
  };

  const getRelationshipId = (fromId, toId, type) => {
    return relationships.find(
      (r) =>
        r.type === type &&
        ((r.from === fromId && r.to === toId) ||
          (r.from === toId && r.to === fromId)),
    )?.id;
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl w-[600px] max-h-[80vh] overflow-y-auto shadow-2xl">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white p-6 rounded-t-xl">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold">{person.name}</h2>
            <button
              onClick={onClose}
              className="text-white hover:bg-white/20 rounded-full w-8 h-8 flex items-center justify-center text-2xl"
            >
              ×
            </button>
          </div>
          {person.gender && (
            <div className="text-sm mt-2 opacity-90 capitalize">
              {person.gender}
            </div>
          )}
        </div>

        <div className="p-6 space-y-6">
          {/* Parents Section */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-lg font-semibold text-gray-800">Parents</h3>
              <button
                onClick={handleAddParent}
                className="text-sm text-blue-600 hover:text-blue-800"
              >
                + Add Parent
              </button>
            </div>

            {parents.length === 0 ? (
              <p className="text-gray-500 text-sm">No parents added</p>
            ) : (
              <div className="space-y-2">
                {parents.map((parent) => (
                  <div
                    key={parent.id}
                    className="flex items-center justify-between bg-blue-50 p-3 rounded-lg"
                  >
                    <span className="font-medium">{parent.name}</span>
                    <button
                      onClick={() =>
                        handleRemoveRelationship(
                          getRelationshipId(parent.id, person.id, "parent"),
                        )
                      }
                      className="text-red-500 hover:text-red-700 text-sm"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Spouse Section */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-lg font-semibold text-gray-800">Spouse</h3>
              {!spouse && (
                <button
                  onClick={handleAddSpouse}
                  className="text-sm text-green-600 hover:text-green-800"
                >
                  + Add Spouse
                </button>
              )}
            </div>

            {!spouse ? (
              <p className="text-gray-500 text-sm">No spouse added</p>
            ) : (
              <div className="flex items-center justify-between bg-green-50 p-3 rounded-lg">
                <span className="font-medium">{spouse.name}</span>
                <button
                  onClick={() =>
                    handleRemoveRelationship(
                      getRelationshipId(person.id, spouse.id, "spouse"),
                    )
                  }
                  className="text-red-500 hover:text-red-700 text-sm"
                >
                  Remove
                </button>
              </div>
            )}
          </div>

          {/* Children Section */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-lg font-semibold text-gray-800">Children</h3>
              <button
                onClick={handleAddChild}
                className="text-sm text-purple-600 hover:text-purple-800"
              >
                + Add Child
              </button>
            </div>

            {children.length === 0 ? (
              <p className="text-gray-500 text-sm">No children added</p>
            ) : (
              <div className="space-y-2">
                {children.map((child) => (
                  <div
                    key={child.id}
                    className="flex items-center justify-between bg-purple-50 p-3 rounded-lg"
                  >
                    <span className="font-medium">{child.name}</span>
                    <button
                      onClick={() =>
                        handleRemoveRelationship(
                          getRelationshipId(person.id, child.id, "parent"),
                        )
                      }
                      className="text-red-500 hover:text-red-700 text-sm"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Siblings Section (Auto-detected) */}
          {siblings.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold text-gray-800 mb-3">
                Siblings (Auto-detected)
              </h3>
              <div className="space-y-2">
                {siblings.map((sibling) => (
                  <div
                    key={sibling.id}
                    className="bg-gray-50 p-3 rounded-lg font-medium"
                  >
                    {sibling.name}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
