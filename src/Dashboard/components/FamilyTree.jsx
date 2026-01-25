import { useCallback, useMemo, useState } from "react";
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  MarkerType,
  Handle,
  Position,
} from "reactflow";
import "reactflow/dist/style.css";

// Custom Node Component with dynamic handles
const FamilyMemberNode = ({ data }) => {
  const {
    person,
    onEdit,
    parentsCount = 2,
    childrenCount = 0,
    hasSpouse,
  } = data;
  const [imageError, setImageError] = useState(false);

  const getInitials = (name) => {
    if (!name) return "?";
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const bgColor =
    person.gender === "male"
      ? "from-blue-400 to-blue-600"
      : person.gender === "female"
        ? "from-pink-400 to-pink-600"
        : "from-gray-400 to-gray-600";

  const photoUrl =
    person.photo instanceof File
      ? URL.createObjectURL(person.photo)
      : person.photo;

  return (
    <div className="bg-white rounded-2xl shadow-lg border-3 border-gray-300 hover:shadow-2xl transition-all">
      {/* Parent Handles - 2 on top for mother and father */}
      <Handle
        type="target"
        position={Position.Top}
        id="parent-left"
        style={{ left: "30%", background: "#ec4899" }}
        className="w-3 h-3 border-2 border-white"
      />
      <Handle
        type="target"
        position={Position.Top}
        id="parent-right"
        style={{ left: "70%", background: "#3b82f6" }}
        className="w-3 h-3 border-2 border-white"
      />

      {/* Spouse Handle - Left side */}
      <Handle
        type="source"
        position={Position.Left}
        id="spouse-left"
        style={{ top: "50%", background: "#10b981" }}
        className="w-3 h-3 border-2 border-white"
      />

      {/* Spouse Handle - Right side */}
      <Handle
        type="source"
        position={Position.Right}
        id="spouse-right"
        style={{ top: "50%", background: "#10b981" }}
        className="w-3 h-3 border-2 border-white"
      />

      {/* Children Handles - Variable count on bottom */}
      {[...Array(Math.max(childrenCount, 3))].map((_, i) => (
        <Handle
          key={i}
          type="source"
          position={Position.Bottom}
          id={`child-${i}`}
          style={{
            left: `${20 + (60 / Math.max(childrenCount, 2)) * i}%`,
            background: "#8b5cf6",
          }}
          className="w-3 h-3 border-2 border-white"
        />
      ))}

      <div
        className="flex flex-col items-center p-5 min-w-[160px] cursor-pointer"
        onClick={() => onEdit && onEdit(person)}
      >
        {photoUrl && !imageError ? (
          <img
            src={photoUrl}
            alt={person.name}
            className="w-20 h-20 rounded-full object-cover border-4 border-white shadow-md mb-3"
            onError={() => setImageError(true)}
          />
        ) : (
          <div
            className={`w-20 h-20 rounded-full bg-gradient-to-br ${bgColor} text-white flex items-center justify-center text-2xl font-bold mb-3 shadow-md border-4 border-white`}
          >
            {getInitials(person.name)}
          </div>
        )}

        <div className="font-bold text-gray-800 text-center text-base leading-tight mb-1">
          {person.name || "Unnamed"}
        </div>

        {person.gender && (
          <div
            className={`text-xs px-3 py-1 rounded-full font-medium ${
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

        {person.dob && (
          <div className="text-xs text-gray-500 mt-2">
            Age {Math.floor((new Date() - new Date(person.dob)) / 31557600000)}
          </div>
        )}
      </div>
    </div>
  );
};

const nodeTypes = {
  familyMember: FamilyMemberNode,
};

// Edit Person Modal
const EditPersonModal = ({ person, onSave, onClose, isNew }) => {
  const [data, setData] = useState({ ...person });
  const [photoPreview, setPhotoPreview] = useState(person.photo);

  const update = (field, value) => {
    setData((prev) => ({ ...prev, [field]: value }));
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      update("photo", file);
      setPhotoPreview(URL.createObjectURL(file));
    }
  };

  const handleSave = () => {
    if (!data.name?.trim()) {
      alert("Please enter a name");
      return;
    }
    onSave(data);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl w-[500px] max-h-[90vh] overflow-y-auto shadow-2xl">
        <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between">
          <h2 className="text-xl font-semibold">
            {isNew ? "Add New Person" : "Edit Person"}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-2xl"
          >
            ×
          </button>
        </div>

        <div className="p-6 space-y-4">
          {/* Photo Upload */}
          <div className="flex flex-col items-center">
            {photoPreview ? (
              <img
                src={photoPreview}
                alt="Preview"
                className="w-24 h-24 rounded-full object-cover mb-2"
              />
            ) : (
              <div className="w-24 h-24 rounded-full bg-gray-200 flex items-center justify-center text-3xl mb-2">
                📷
              </div>
            )}
            <input
              type="file"
              accept="image/*"
              onChange={handlePhotoChange}
              className="text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Full Name *
            </label>
            <input
              className="w-full border border-gray-300 rounded-lg px-4 py-2"
              placeholder="Enter full name"
              value={data.name || ""}
              onChange={(e) => update("name", e.target.value)}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Date of Birth
              </label>
              <input
                type="date"
                className="w-full border border-gray-300 rounded-lg px-4 py-2"
                value={data.dob || ""}
                onChange={(e) => update("dob", e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Gender
              </label>
              <select
                className="w-full border border-gray-300 rounded-lg px-4 py-2"
                value={data.gender || ""}
                onChange={(e) => update("gender", e.target.value)}
              >
                <option value="">Select</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Height (cm)
              </label>
              <input
                type="number"
                className="w-full border border-gray-300 rounded-lg px-4 py-2"
                value={data.height || ""}
                onChange={(e) => update("height", e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Blood Type
              </label>
              <select
                className="w-full border border-gray-300 rounded-lg px-4 py-2"
                value={data.bloodType || ""}
                onChange={(e) => update("bloodType", e.target.value)}
              >
                <option value="">Select</option>
                <option value="A+">A+</option>
                <option value="A-">A-</option>
                <option value="B+">B+</option>
                <option value="B-">B-</option>
                <option value="AB+">AB+</option>
                <option value="AB-">AB-</option>
                <option value="O+">O+</option>
                <option value="O-">O-</option>
              </select>
            </div>
          </div>
        </div>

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
            {isNew ? "Add Person" : "Save Changes"}
          </button>
        </div>
      </div>
    </div>
  );
};

// Relationship Manager Modal
const RelationshipModal = ({
  person,
  members,
  relationships,
  onAddRelation,
  onClose,
}) => {
  const [relationType, setRelationType] = useState("");
  const [targetPerson, setTargetPerson] = useState("");

  const getExistingRelations = () => {
    const parents = relationships
      .filter((r) => r.type === "parent" && r.to === person.id)
      .map((r) => r.from);
    const children = relationships
      .filter((r) => r.type === "parent" && r.from === person.id)
      .map((r) => r.to);
    const spouse = relationships.find(
      (r) =>
        r.type === "spouse" && (r.from === person.id || r.to === person.id),
    );
    const spouseId = spouse
      ? spouse.from === person.id
        ? spouse.to
        : spouse.from
      : null;

    return { parents, children, spouseId };
  };

  const { parents, children, spouseId } = getExistingRelations();

  const availableForRelation = members.filter((m) => {
    if (m.id === person.id) return false;

    if (relationType === "parent") {
      return !parents.includes(m.id) && parents.length < 2;
    } else if (relationType === "spouse") {
      return !spouseId;
    } else if (relationType === "child") {
      return !children.includes(m.id);
    }
    return true;
  });

  const handleAdd = () => {
    if (!relationType || !targetPerson) {
      alert("Please select both relationship type and person");
      return;
    }

    if (relationType === "parent") {
      onAddRelation({ from: targetPerson, to: person.id, type: "parent" });
    } else if (relationType === "child") {
      onAddRelation({ from: person.id, to: targetPerson, type: "parent" });
    } else if (relationType === "spouse") {
      onAddRelation({ from: person.id, to: targetPerson, type: "spouse" });
    }

    setRelationType("");
    setTargetPerson("");
  };

  const currentRelations = [
    ...parents.map((id) => ({
      id,
      type: "parent",
      name: members.find((m) => m.id === id)?.name,
    })),
    ...children.map((id) => ({
      id,
      type: "child",
      name: members.find((m) => m.id === id)?.name,
    })),
    ...(spouseId
      ? [
          {
            id: spouseId,
            type: "spouse",
            name: members.find((m) => m.id === spouseId)?.name,
          },
        ]
      : []),
  ];

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl w-[600px] max-h-[80vh] overflow-y-auto shadow-2xl">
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
        </div>

        <div className="p-6 space-y-6">
          {/* Add New Relationship */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <h3 className="font-semibold mb-3">Add Relationship</h3>
            <div className="grid grid-cols-3 gap-3">
              <select
                className="border border-gray-300 rounded-lg px-3 py-2"
                value={relationType}
                onChange={(e) => {
                  setRelationType(e.target.value);
                  setTargetPerson("");
                }}
              >
                <option value="">Select Type</option>
                <option value="parent" disabled={parents.length >= 2}>
                  Add Parent
                </option>
                <option value="spouse" disabled={!!spouseId}>
                  Add Spouse
                </option>
                <option value="child">Add Child</option>
              </select>

              <select
                className="border border-gray-300 rounded-lg px-3 py-2"
                value={targetPerson}
                onChange={(e) => setTargetPerson(e.target.value)}
                disabled={!relationType}
              >
                <option value="">Select Person</option>
                {availableForRelation.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>

              <button
                onClick={handleAdd}
                disabled={!relationType || !targetPerson}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:bg-gray-300"
              >
                Add
              </button>
            </div>
          </div>

          {/* Current Relationships */}
          <div>
            <h3 className="font-semibold mb-3">Current Relationships</h3>
            {currentRelations.length === 0 ? (
              <p className="text-gray-500 text-sm">No relationships yet</p>
            ) : (
              <div className="space-y-2">
                {currentRelations.map((rel, idx) => (
                  <div
                    key={idx}
                    className={`p-3 rounded-lg ${
                      rel.type === "parent"
                        ? "bg-blue-50"
                        : rel.type === "child"
                          ? "bg-purple-50"
                          : "bg-green-50"
                    }`}
                  >
                    <span className="font-medium">{rel.name}</span>
                    <span className="text-sm text-gray-600 ml-2">
                      (
                      {rel.type === "parent"
                        ? "Parent"
                        : rel.type === "child"
                          ? "Child"
                          : "Spouse"}
                      )
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// Main Family Tree Component
export default function InteractiveFamilyTree() {
  const [members, setMembers] = useState([]);
  const [relationships, setRelationships] = useState([]);
  const [editingPerson, setEditingPerson] = useState(null);
  const [relationshipPerson, setRelationshipPerson] = useState(null);

  // Calculate layout
  const calculateLayout = useCallback(() => {
    if (members.length === 0) return { nodes: [], edges: [] };

    const nodes = [];
    const edges = [];
    const generations = new Map();
    const processed = new Set();

    // Find root members (no parents)
    const roots = members.filter(
      (m) => !relationships.some((r) => r.type === "parent" && r.to === m.id),
    );

    // Assign generations
    const assignGeneration = (person, level) => {
      if (processed.has(person.id)) return;
      processed.add(person.id);

      if (!generations.has(level)) generations.set(level, []);
      generations.get(level).push(person);

      // Find children
      const children = relationships
        .filter((r) => r.type === "parent" && r.from === person.id)
        .map((r) => members.find((m) => m.id === r.to))
        .filter(Boolean);

      children.forEach((child) => {
        if (!processed.has(child.id)) assignGeneration(child, level + 1);
      });

      // Process spouse at same level
      const spouseRel = relationships.find(
        (r) =>
          r.type === "spouse" && (r.from === person.id || r.to === person.id),
      );
      if (spouseRel) {
        const spouseId =
          spouseRel.from === person.id ? spouseRel.to : spouseRel.from;
        const spouse = members.find((m) => m.id === spouseId);
        if (spouse && !processed.has(spouse.id)) {
          assignGeneration(spouse, level);
        }
      }
    };

    roots.forEach((root) => assignGeneration(root, 0));
    members.forEach((m) => {
      if (!processed.has(m.id)) assignGeneration(m, 0);
    });

    // Layout
    const HORIZONTAL_SPACING = 250;
    const VERTICAL_SPACING = 200;
    const SPOUSE_OFFSET = 200;

    generations.forEach((genMembers, level) => {
      const positioned = new Set();
      let xOffset = 0;

      genMembers.forEach((person) => {
        if (positioned.has(person.id)) return;

        const spouseRel = relationships.find(
          (r) =>
            r.type === "spouse" && (r.from === person.id || r.to === person.id),
        );
        const spouseId = spouseRel
          ? spouseRel.from === person.id
            ? spouseRel.to
            : spouseRel.from
          : null;
        const spouse = spouseId ? members.find((m) => m.id === spouseId) : null;

        const childrenCount = relationships.filter(
          (r) => r.type === "parent" && r.from === person.id,
        ).length;

        if (spouse && genMembers.includes(spouse)) {
          // Position couple
          nodes.push({
            id: person.id,
            type: "familyMember",
            position: { x: xOffset, y: level * VERTICAL_SPACING },
            data: {
              person,
              onEdit: setEditingPerson,
              childrenCount,
              hasSpouse: true,
            },
          });

          nodes.push({
            id: spouse.id,
            type: "familyMember",
            position: {
              x: xOffset + SPOUSE_OFFSET,
              y: level * VERTICAL_SPACING,
            },
            data: {
              person: spouse,
              onEdit: setEditingPerson,
              childrenCount: relationships.filter(
                (r) => r.type === "parent" && r.from === spouse.id,
              ).length,
              hasSpouse: true,
            },
          });

          // Spouse edge
          edges.push({
            id: `spouse-${person.id}-${spouse.id}`,
            source: person.id,
            target: spouse.id,
            sourceHandle: "spouse-right",
            targetHandle: "spouse-left",
            type: "straight",
            style: {
              stroke: "#10b981",
              strokeWidth: 3,
              strokeDasharray: "5,5",
            },
          });

          positioned.add(person.id);
          positioned.add(spouse.id);
          xOffset += SPOUSE_OFFSET + HORIZONTAL_SPACING;
        } else if (!positioned.has(person.id)) {
          nodes.push({
            id: person.id,
            type: "familyMember",
            position: { x: xOffset, y: level * VERTICAL_SPACING },
            data: {
              person,
              onEdit: setEditingPerson,
              childrenCount,
              hasSpouse: false,
            },
          });
          positioned.add(person.id);
          xOffset += HORIZONTAL_SPACING;
        }
      });
    });

    // Create parent-child edges
    relationships.forEach((rel, idx) => {
      if (rel.type === "parent") {
        const parent = members.find((m) => m.id === rel.from);
        const child = members.find((m) => m.id === rel.to);

        if (parent && child) {
          const childIndex = relationships
            .filter((r) => r.type === "parent" && r.from === rel.from)
            .findIndex((r) => r.to === rel.to);

          edges.push({
            id: `parent-${rel.from}-${rel.to}`,
            source: rel.from,
            target: rel.to,
            sourceHandle: `child-${childIndex}`,
            targetHandle:
              parent.gender === "male" ? "parent-right" : "parent-left",
            type: "smoothstep",
            style: {
              stroke: parent.gender === "male" ? "#3b82f6" : "#ec4899",
              strokeWidth: 2.5,
            },
            markerEnd: {
              type: MarkerType.ArrowClosed,
              color: parent.gender === "male" ? "#3b82f6" : "#ec4899",
            },
          });
        }
      }
    });

    return { nodes, edges };
  }, [members, relationships]);

  const { nodes: layoutNodes, edges: layoutEdges } = useMemo(
    () => calculateLayout(),
    [calculateLayout],
  );

  const [nodes, setNodes, onNodesChange] = useNodesState(layoutNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(layoutEdges);

  // Update nodes when layout changes
  useMemo(() => {
    setNodes(layoutNodes);
    setEdges(layoutEdges);
  }, [layoutNodes, layoutEdges, setNodes, setEdges]);

  const addPerson = (personData) => {
    const newPerson = {
      ...personData,
      id: crypto.randomUUID(),
    };
    setMembers((prev) => [...prev, newPerson]);
    setEditingPerson(null);
  };

  const updatePerson = (personData) => {
    setMembers((prev) =>
      prev.map((m) => (m.id === personData.id ? personData : m)),
    );
    setEditingPerson(null);
  };

  const addRelationship = (relation) => {
    const newRelation = {
      ...relation,
      id: crypto.randomUUID(),
    };
    setRelationships((prev) => [...prev, newRelation]);
  };

  return (
    <div className="w-full h-screen flex flex-col bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b shadow-sm p-4 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Interactive Family Tree
          </h1>
          <p className="text-sm text-gray-600">
            Click nodes to edit or add relationships
          </p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() =>
              setEditingPerson({ name: "", gender: "", dob: "", photo: null })
            }
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center gap-2"
          >
            <span>➕</span> Add Person
          </button>
          <button
            onClick={() => setRelationshipPerson(members[0])}
            disabled={members.length < 2}
            className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 disabled:bg-gray-300 flex items-center gap-2"
          >
            <span>🔗</span> Manage Relations
          </button>
        </div>
      </div>

      {/* Legend */}
      <div className="bg-gradient-to-r from-blue-50 to-purple-50 p-3 border-b">
        <div className="flex gap-6 text-sm justify-center">
          <div className="flex items-center gap-2">
            <div className="w-12 h-0.5 bg-blue-500"></div>
            <span className="text-gray-700 font-medium">Father → Child</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-12 h-0.5 bg-pink-500"></div>
            <span className="text-gray-700 font-medium">Mother → Child</span>
          </div>
          <div className="flex items-center gap-2">
            <div
              className="w-12 h-0.5 bg-green-500"
              style={{
                backgroundImage:
                  "repeating-linear-gradient(to right, #10b981 0, #10b981 4px, transparent 4px, transparent 8px)",
              }}
            ></div>
            <span className="text-gray-700 font-medium">Spouse ↔ Spouse</span>
          </div>
        </div>
      </div>

      {/* Tree Canvas */}
      <div className="flex-1">
        {members.length === 0 ? (
          <div className="w-full h-full flex items-center justify-center">
            <div className="text-center">
              <div className="text-6xl mb-4">🌳</div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2">
                No Family Members Yet
              </h3>
              <p className="text-gray-600 mb-4">
                Click "Add Person" to start building your family tree
              </p>
            </div>
          </div>
        ) : (
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            nodeTypes={nodeTypes}
            fitView
            fitViewOptions={{ padding: 0.2 }}
            nodesDraggable={true}
            nodesConnectable={false}
            onNodeDoubleClick={(_, node) =>
              setRelationshipPerson(node.data.person)
            }
          >
            <Background
              color="#e5e7eb"
              gap={20}
              size={1}
              style={{ backgroundColor: "#fafafa" }}
            />
            <Controls />
            <MiniMap
              nodeColor={(node) => {
                const person = node.data.person;
                if (person.gender === "male") return "#3b82f6";
                if (person.gender === "female") return "#ec4899";
                return "#6b7280";
              }}
              maskColor="rgb(240, 240, 240, 0.8)"
            />
          </ReactFlow>
        )}
      </div>

      {/* Modals */}
      {editingPerson && (
        <EditPersonModal
          person={editingPerson}
          onSave={editingPerson.id ? updatePerson : addPerson}
          onClose={() => setEditingPerson(null)}
          isNew={!editingPerson.id}
        />
      )}

      {relationshipPerson && (
        <RelationshipModal
          person={relationshipPerson}
          members={members}
          relationships={relationships}
          onAddRelation={addRelationship}
          onClose={() => setRelationshipPerson(null)}
        />
      )}
    </div>
  );
}
