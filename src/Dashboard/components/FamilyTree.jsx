import { useCallback, useMemo, useEffect } from "react";
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  MarkerType,
} from "reactflow";
import "reactflow/dist/style.css";
import { useAppStore } from "../../store/appStore";
import TreeNode from "./TreeNode";

const nodeTypes = {
  person: TreeNode,
};

// Calculate generational layout
const calculateTreeLayout = (members) => {
  const nodes = [];
  const edges = [];

  // Group by generation
  const generations = new Map();
  const processed = new Set();

  // Find root members (no parents)
  const roots = members.filter((m) => !m.fatherId && !m.motherId);

  // Assign generation levels
  const assignGeneration = (person, level) => {
    if (processed.has(person.id)) return;
    processed.add(person.id);

    if (!generations.has(level)) {
      generations.set(level, []);
    }
    generations.get(level).push(person);

    // Find children
    const children = members.filter(
      (m) => m.fatherId === person.id || m.motherId === person.id,
    );

    children.forEach((child) => {
      if (!processed.has(child.id)) {
        assignGeneration(child, level + 1);
      }
    });

    // Also process spouse at same level
    if (person.spouseId && !processed.has(person.spouseId)) {
      const spouse = members.find((m) => m.id === person.spouseId);
      if (spouse) {
        assignGeneration(spouse, level);
      }
    }
  };

  // Start with roots
  roots.forEach((root) => assignGeneration(root, 0));

  // Process any remaining members (disconnected)
  members.forEach((person) => {
    if (!processed.has(person.id)) {
      assignGeneration(person, 0);
    }
  });

  // Layout each generation
  const HORIZONTAL_SPACING = 200;
  const VERTICAL_SPACING = 180;
  const SPOUSE_OFFSET = 150;

  generations.forEach((genMembers, level) => {
    // Group spouses together
    const positioned = new Set();
    let xOffset = 0;

    genMembers.forEach((person) => {
      if (positioned.has(person.id)) return;

      const spouse = person.spouseId
        ? members.find((m) => m.id === person.spouseId)
        : null;

      if (spouse && genMembers.includes(spouse)) {
        // Position couple together
        const x1 = xOffset;
        const x2 = xOffset + SPOUSE_OFFSET;
        const y = level * VERTICAL_SPACING;

        nodes.push({
          id: person.id,
          type: "person",
          position: { x: x1, y },
          data: { person },
        });

        nodes.push({
          id: spouse.id,
          type: "person",
          position: { x: x2, y },
          data: { person: spouse },
        });

        // Spouse edge (green dashed line)
        edges.push({
          id: `spouse-${person.id}-${spouse.id}`,
          source: person.id,
          target: spouse.id,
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
        // Position single person
        nodes.push({
          id: person.id,
          type: "person",
          position: { x: xOffset, y: level * VERTICAL_SPACING },
          data: { person },
        });

        positioned.add(person.id);
        xOffset += HORIZONTAL_SPACING;
      }
    });
  });

  // Create parent-child edges
  members.forEach((person) => {
    // Father connection (blue)
    if (person.fatherId) {
      edges.push({
        id: `father-${person.fatherId}-${person.id}`,
        source: person.fatherId,
        target: person.id,
        sourceHandle: "bottom",
        targetHandle: "top",
        type: "smoothstep",
        animated: false,
        style: {
          stroke: "#3b82f6",
          strokeWidth: 2.5,
        },
        markerEnd: {
          type: MarkerType.ArrowClosed,
          color: "#3b82f6",
        },
        label: "Father",
        labelStyle: { fontSize: 10, fill: "#3b82f6" },
      });
    }

    // Mother connection (pink)
    if (person.motherId) {
      edges.push({
        id: `mother-${person.motherId}-${person.id}`,
        source: person.motherId,
        target: person.id,
        sourceHandle: "bottom",
        targetHandle: "top",
        type: "smoothstep",
        animated: false,
        style: {
          stroke: "#ec4899",
          strokeWidth: 2.5,
        },
        markerEnd: {
          type: MarkerType.ArrowClosed,
          color: "#ec4899",
        },
        label: "Mother",
        labelStyle: { fontSize: 10, fill: "#ec4899" },
      });
    }
  });

  return { nodes, edges };
};

export default function FamilyTree({ familyId }) {
  const { families, updateMember } = useAppStore();
  const family = families.find((f) => f.id === familyId);
  const members = family?.members || [];

  const { nodes: layoutedNodes, edges: layoutedEdges } = useMemo(() => {
    if (members.length === 0) return { nodes: [], edges: [] };
    return calculateTreeLayout(members);
  }, [members]);

  const [nodes, setNodes, onNodesChange] = useNodesState(layoutedNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(layoutedEdges);

  useEffect(() => {
    setNodes(layoutedNodes);
    setEdges(layoutedEdges);
  }, [layoutedNodes, layoutedEdges, setNodes, setEdges]);

  if (members.length === 0) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-white rounded-xl shadow-lg">
        <div className="text-center p-12">
          <div className="text-6xl mb-4">🌳</div>
          <h3 className="text-xl font-semibold text-gray-800 mb-2">
            No Family Members Yet
          </h3>
          <p className="text-gray-600">
            Add family members in the "People" tab to build your family tree
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full bg-white rounded-xl shadow-lg overflow-hidden">
      {/* Header with Legend */}
      <div className="bg-gradient-to-r from-blue-50 to-purple-50 p-4 border-b">
        <h3 className="font-semibold text-gray-800 text-lg mb-3">
          Family Tree Visualization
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
        <p className="text-xs text-gray-600 mt-2">
          💡 Siblings are automatically detected (same parents). Drag nodes to
          rearrange.
        </p>
      </div>

      {/* ReactFlow Canvas */}
      <div className="h-[calc(100%-110px)]">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          nodeTypes={nodeTypes}
          fitView
          fitViewOptions={{ padding: 0.2 }}
          attributionPosition="bottom-right"
          nodesDraggable={true}
          nodesConnectable={false}
          elementsSelectable={true}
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
      </div>
    </div>
  );
}
