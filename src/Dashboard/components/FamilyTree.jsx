import { useCallback, useMemo, useState, useEffect } from "react";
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
import { useAppStore } from "../../store/appStore";

const FamilyMemberNode = ({ data }) => {
  const { person, onClick } = data;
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

      <Handle
        type="source"
        position={Position.Right}
        id="spouse-right"
        style={{ top: "50%", background: "#10b981" }}
        className="w-3 h-3 border-2 border-white"
      />
      <Handle
        type="target"
        position={Position.Left}
        id="spouse-left"
        style={{ top: "50%", background: "#10b981" }}
        className="w-3 h-3 border-2 border-white"
      />

      {[...Array(5)].map((_, i) => (
        <Handle
          key={i}
          type="source"
          position={Position.Bottom}
          id={`child-${i}`}
          style={{
            left: `${15 + (70 / 4) * i}%`,
            background: "#8b5cf6",
          }}
          className="w-3 h-3 border-2 border-white"
        />
      ))}

      <div
        className="flex flex-col items-center p-5 min-w-[160px] cursor-pointer"
        onClick={() => onClick && onClick(person)}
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
              ? "♂"
              : person.gender === "female"
                ? "♀"
                : "⚬"}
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

const PersonDetailModal = ({ familyId, person, onClose }) => {
  const {
    families,
    addRelationship,
    removeRelationship,
    getParents,
    getChildren,
    getSpouse,
    getSiblings,
  } = useAppStore();

  const family = families.find((f) => f.id === familyId);
  const members = family?.members || [];
  const relationships = family?.relationships || [];

  const [relationType, setRelationType] = useState("");
  const [targetPerson, setTargetPerson] = useState("");

  const parents = getParents(familyId, person.id);
  const children = getChildren(familyId, person.id);
  const spouse = getSpouse(familyId, person.id);
  const siblings = getSiblings(familyId, person.id);

  const availableForRelation = members.filter((m) => {
    if (m.id === person.id) return false;
    if (relationType === "parent") {
      return !parents.find((p) => p.id === m.id) && parents.length < 2;
    } else if (relationType === "spouse") {
      return !spouse;
    } else if (relationType === "child") {
      return !children.find((c) => c.id === m.id);
    }
    return true;
  });

  const handleAdd = () => {
    if (!relationType || !targetPerson) {
      alert("Please select both relationship type and person");
      return;
    }

    if (relationType === "parent") {
      addRelationship(familyId, targetPerson, person.id, "parent");
    } else if (relationType === "child") {
      addRelationship(familyId, person.id, targetPerson, "parent");
    } else if (relationType === "spouse") {
      addRelationship(familyId, person.id, targetPerson, "spouse");
    }

    setRelationType("");
    setTargetPerson("");
  };

  const getRelationshipId = (fromId, toId, type) => {
    return relationships.find(
      (r) =>
        r.type === type &&
        ((r.from === fromId && r.to === toId) ||
          (r.from === toId && r.to === fromId)),
    )?.id;
  };

  const age =
    person.dob && Math.floor((new Date() - new Date(person.dob)) / 31557600000);

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl w-[700px] max-h-[85vh] overflow-y-auto shadow-2xl">
        <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white p-6 rounded-t-xl">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold">{person.name}</h2>
              {person.gender && (
                <div className="text-sm mt-1 opacity-90 capitalize">
                  {person.gender}
                </div>
              )}
            </div>
            <button
              onClick={onClose}
              className="text-white hover:bg-white/20 rounded-full w-8 h-8 flex items-center justify-center text-2xl"
            >
              ×
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          <div className="bg-gray-50 p-4 rounded-lg">
            <h3 className="font-semibold text-lg mb-3 text-gray-800">
              Personal Details
            </h3>
            <div className="grid grid-cols-2 gap-4 text-sm">
              {age && (
                <div>
                  <span className="text-gray-600">Age:</span>
                  <span className="ml-2 font-medium">{age} years</span>
                </div>
              )}
              {person.dob && (
                <div>
                  <span className="text-gray-600">Date of Birth:</span>
                  <span className="ml-2 font-medium">
                    {new Date(person.dob).toLocaleDateString()}
                  </span>
                </div>
              )}
              {person.height && (
                <div>
                  <span className="text-gray-600">Height:</span>
                  <span className="ml-2 font-medium">{person.height} cm</span>
                </div>
              )}
              {person.bloodType && (
                <div>
                  <span className="text-gray-600">Blood Type:</span>
                  <span className="ml-2 font-medium">{person.bloodType}</span>
                </div>
              )}
            </div>
          </div>

          <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
            <h3 className="font-semibold mb-3 text-gray-800">
              ➕ Add New Relationship
            </h3>
            <div className="grid grid-cols-3 gap-3">
              <select
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm"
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
                <option value="spouse" disabled={!!spouse}>
                  Add Spouse
                </option>
                <option value="child">Add Child</option>
              </select>

              <select
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm"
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
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:bg-gray-300 text-sm font-medium"
              >
                Add
              </button>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <h3 className="font-semibold text-gray-800 mb-2">Parents</h3>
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
                          removeRelationship(
                            familyId,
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

            <div>
              <h3 className="font-semibold text-gray-800 mb-2">Spouse</h3>
              {!spouse ? (
                <p className="text-gray-500 text-sm">No spouse added</p>
              ) : (
                <div className="flex items-center justify-between bg-green-50 p-3 rounded-lg">
                  <span className="font-medium">{spouse.name}</span>
                  <button
                    onClick={() =>
                      removeRelationship(
                        familyId,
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

            <div>
              <h3 className="font-semibold text-gray-800 mb-2">Children</h3>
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
                          removeRelationship(
                            familyId,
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

            {siblings.length > 0 && (
              <div>
                <h3 className="font-semibold text-gray-800 mb-2">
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
    </div>
  );
};

export default function FamilyTree({ familyId }) {
  const { families } = useAppStore();
  const family = families.find((f) => f.id === familyId);
  const members = family?.members || [];
  const relationships = family?.relationships || [];

  const [selectedPerson, setSelectedPerson] = useState(null);

  const calculateLayout = useCallback(() => {
    if (members.length === 0) return { nodes: [], edges: [] };

    const nodes = [];
    const edges = [];

    const NODE_WIDTH = 180;
    const NODE_HEIGHT = 150;
    const HORIZONTAL_GAP = 120;
    const VERTICAL_GAP = 180;
    const COUPLE_GAP = 40;

    // Build relationship maps
    const childToParents = new Map();
    const parentToChildren = new Map();
    const spouseMap = new Map();

    relationships.forEach((rel) => {
      if (rel.type === "parent") {
        if (!childToParents.has(rel.to)) {
          childToParents.set(rel.to, []);
        }
        childToParents.get(rel.to).push(rel.from);

        if (!parentToChildren.has(rel.from)) {
          parentToChildren.set(rel.from, []);
        }
        parentToChildren.get(rel.from).push(rel.to);
      } else if (rel.type === "spouse") {
        spouseMap.set(rel.from, rel.to);
        spouseMap.set(rel.to, rel.from);
      }
    });

    // Find root generation (people with NO parents)
    const roots = members.filter((m) => !childToParents.has(m.id));

    // Assign generations with proper depth tracking
    const personLevel = new Map();
    const generations = [];

    const assignLevel = (personId, level) => {
      if (personLevel.has(personId)) {
        // If already assigned, ensure it's at correct depth (deeper wins)
        const currentLevel = personLevel.get(personId);
        if (level <= currentLevel) return;
      }

      personLevel.set(personId, level);

      // Also assign spouse to same level
      const spouseId = spouseMap.get(personId);
      if (spouseId && !personLevel.has(spouseId)) {
        personLevel.set(spouseId, level);
      }

      // Assign all children to next level
      const children = parentToChildren.get(personId) || [];
      children.forEach((childId) => {
        assignLevel(childId, level + 1);
      });
    };

    // Start from roots
    roots.forEach((root) => assignLevel(root.id, 0));

    // Handle disconnected members
    members.forEach((m) => {
      if (!personLevel.has(m.id)) {
        assignLevel(m.id, 0);
      }
    });

    // Group by generations with spouse pairing
    const visited = new Set();
    members.forEach((person) => {
      if (visited.has(person.id)) return;

      const level = personLevel.get(person.id);
      if (!generations[level]) generations[level] = [];

      const spouseId = spouseMap.get(person.id);
      const spouse = spouseId ? members.find((m) => m.id === spouseId) : null;

      if (spouse && !visited.has(spouse.id)) {
        // Add as couple (put male first for consistency)
        if (person.gender === "male") {
          generations[level].push({ person, spouse });
        } else {
          generations[level].push({ person: spouse, spouse: person });
        }
        visited.add(person.id);
        visited.add(spouse.id);
      } else if (!visited.has(person.id)) {
        generations[level].push({ person, spouse: null });
        visited.add(person.id);
      }
    });

    // Position nodes by generation
    generations.forEach((genUnits, genLevel) => {
      const y = genLevel * (NODE_HEIGHT + VERTICAL_GAP);

      // Calculate total width
      let totalWidth = 0;
      genUnits.forEach((unit) => {
        if (unit.spouse) {
          totalWidth += NODE_WIDTH * 2 + COUPLE_GAP + HORIZONTAL_GAP;
        } else {
          totalWidth += NODE_WIDTH + HORIZONTAL_GAP;
        }
      });
      totalWidth -= HORIZONTAL_GAP;

      let currentX = -totalWidth / 2;

      genUnits.forEach((unit) => {
        const { person, spouse } = unit;

        if (spouse) {
          // Position couple side by side
          nodes.push({
            id: person.id,
            type: "familyMember",
            position: { x: currentX, y },
            data: { person, onClick: setSelectedPerson },
          });

          nodes.push({
            id: spouse.id,
            type: "familyMember",
            position: { x: currentX + NODE_WIDTH + COUPLE_GAP, y },
            data: { person: spouse, onClick: setSelectedPerson },
          });

          // Spouse connection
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

          currentX += NODE_WIDTH * 2 + COUPLE_GAP + HORIZONTAL_GAP;
        } else {
          // Single person
          nodes.push({
            id: person.id,
            type: "familyMember",
            position: { x: currentX, y },
            data: { person, onClick: setSelectedPerson },
          });

          currentX += NODE_WIDTH + HORIZONTAL_GAP;
        }
      });
    });

    // Create parent-child edges (parents ALWAYS above children)
    relationships.forEach((rel) => {
      if (rel.type === "parent") {
        const parent = members.find((m) => m.id === rel.from);
        const child = members.find((m) => m.id === rel.to);

        if (parent && child) {
          const siblings = parentToChildren.get(rel.from) || [];
          const childIndex = siblings.indexOf(rel.to);

          edges.push({
            id: `parent-${rel.from}-${rel.to}`,
            source: rel.from,
            target: rel.to,
            sourceHandle: `child-${Math.min(childIndex, 4)}`,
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

  useEffect(() => {
    setNodes(layoutNodes);
    setEdges(layoutEdges);
  }, [layoutNodes, layoutEdges, setNodes, setEdges]);

  if (members.length === 0) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-white rounded-xl shadow-lg">
        <div className="text-center p-12">
          <div className="text-6xl mb-4">🌳</div>
          <h3 className="text-xl font-semibold text-gray-800 mb-2">
            No Family Members Yet
          </h3>
          <p className="text-gray-600">
            Go to the "People" tab to add family members first
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full bg-white rounded-xl shadow-lg overflow-hidden flex flex-col">
      <div className="bg-gradient-to-r from-blue-50 to-purple-50 p-4 border-b">
        <h3 className="font-semibold text-gray-800 text-lg mb-3">
          Family Tree - Click any person to view details and manage
          relationships
        </h3>
        <div className="flex gap-6 text-sm">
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
              className="w-12 h-0.5"
              style={{
                backgroundImage:
                  "repeating-linear-gradient(to right, #10b981 0, #10b981 4px, transparent 4px, transparent 8px)",
                backgroundSize: "8px 2px",
              }}
            ></div>
            <span className="text-gray-700 font-medium">Spouse</span>
          </div>
        </div>
      </div>

      <div className="flex-1">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          nodeTypes={nodeTypes}
          fitView
          fitViewOptions={{ padding: 0.4, minZoom: 0.4, maxZoom: 1.2 }}
          nodesDraggable={true}
          nodesConnectable={false}
          elementsSelectable={true}
          minZoom={0.2}
          maxZoom={2}
          defaultViewport={{ x: 0, y: 0, zoom: 0.8 }}
        >
          <Background
            color="#e5e7eb"
            gap={20}
            size={1}
            style={{ backgroundColor: "#fafafa" }}
          />
          <Controls showInteractive={false} />
          <MiniMap
            nodeColor={(node) => {
              const person = node.data.person;
              if (person.gender === "male") return "#3b82f6";
              if (person.gender === "female") return "#ec4899";
              return "#6b7280";
            }}
            maskColor="rgb(240, 240, 240, 0.8)"
            position="bottom-right"
          />
        </ReactFlow>
      </div>

      {selectedPerson && (
        <PersonDetailModal
          familyId={familyId}
          person={selectedPerson}
          onClose={() => setSelectedPerson(null)}
        />
      )}
    </div>
  );
}
