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
import { motion, AnimatePresence } from "framer-motion";
import { useAppStore } from "../../store/appStore";
import PersonDetailModal from "./PersonDetailModal";

const FamilyMemberNode = ({ data }) => {
  const { person, onClick } = data;
  const [imageError, setImageError] = useState(false);

  const getInitials = (name) => {
    if (!name) return "?";
    return name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);
  };

  const bgGradient =
    person.gender === "male"
      ? "linear-gradient(135deg, #3b82f6, #6366f1)"
      : person.gender === "female"
        ? "linear-gradient(135deg, #ec4899, #f472b6)"
        : "linear-gradient(135deg, #64748b, #94a3b8)";

  const photoUrl = person.photo instanceof File ? URL.createObjectURL(person.photo) : person.photo;

  // Invisible handles attached to the circular boundary
  const handleStyle = () => ({ opacity: 0, width: "1px", height: "1px", border: "none", background: "transparent" });

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        cursor: "pointer",
        position: "relative",
        width: "120px", // Fixed width for consistent text wrapping
      }}
      onClick={() => onClick && onClick(person)}
    >
      {/* The Circular Node */}
      <div
        style={{
          width: "80px",
          height: "80px",
          borderRadius: "50%",
          background: "var(--rf-node-bg)",
          border: `1px solid ${person.gender === "male" ? "#3b82f6" : person.gender === "female" ? "#ec4899" : "var(--border-primary)"}`,
          boxShadow: "var(--shadow-md)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          position: "relative",
          zIndex: 2,
          transition: "transform 0.2s, box-shadow 0.2s",
        }}
        onMouseEnter={(e) => { e.currentTarget.style.transform = "scale(1.05)"; e.currentTarget.style.boxShadow = "var(--shadow-lg)"; }}
        onMouseLeave={(e) => { e.currentTarget.style.transform = "scale(1)"; e.currentTarget.style.boxShadow = "var(--shadow-md)"; }}
      >
        <Handle type="target" position={Position.Top} id="parent-left" style={{ ...handleStyle(), left: "30%", top: "0px" }} />
        <Handle type="target" position={Position.Top} id="parent-right" style={{ ...handleStyle(), left: "70%", top: "0px" }} />
        <Handle type="source" position={Position.Right} id="spouse-right" style={{ ...handleStyle(), right: "0px", top: "50%" }} />
        <Handle type="target" position={Position.Left} id="spouse-left" style={{ ...handleStyle(), left: "0px", top: "50%" }} />
        {[...Array(5)].map((_, i) => (
          <Handle key={i} type="source" position={Position.Bottom} id={`child-${i}`} style={{ ...handleStyle(), left: `${15 + (70 / 4) * i}%`, bottom: "0px" }} />
        ))}

        {photoUrl && !imageError ? (
          <img
            src={photoUrl}
            alt={person.name}
            style={{ width: "100%", height: "100%", borderRadius: "50%", objectFit: "cover" }}
            onError={() => setImageError(true)}
          />
        ) : (
          <div style={{ width: "100%", height: "100%", borderRadius: "50%", background: bgGradient, color: "#ffffff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.5rem", fontWeight: 800 }}>
            {getInitials(person.name)}
          </div>
        )}
      </div>

      {/* Details positioned below the circle */}
      <div style={{ marginTop: "0.5rem", textAlign: "center", zIndex: 1 }}>
        <div style={{ fontWeight: 700, color: "var(--text-primary)", fontSize: "0.85rem", lineHeight: 1.2, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
          {person.name || "Unnamed"}
        </div>
      </div>
    </div>
  );
};

const nodeTypes = { familyMember: FamilyMemberNode };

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

    const childToParents = new Map();
    const parentToChildren = new Map();
    const spouseMap = new Map();

    relationships.forEach((rel) => {
      if (rel.type === "parent") {
        if (!childToParents.has(rel.to)) childToParents.set(rel.to, []);
        childToParents.get(rel.to).push(rel.from);
        if (!parentToChildren.has(rel.from)) parentToChildren.set(rel.from, []);
        parentToChildren.get(rel.from).push(rel.to);
      } else if (rel.type === "spouse") {
        spouseMap.set(rel.from, rel.to);
        spouseMap.set(rel.to, rel.from);
      }
    });

    const roots = members.filter((m) => !childToParents.has(m.id));
    const personLevel = new Map();
    const generations = [];

    const assignLevel = (personId, level) => {
      if (personLevel.has(personId)) {
        if (level <= personLevel.get(personId)) return;
      }
      personLevel.set(personId, level);
      const spouseId = spouseMap.get(personId);
      if (spouseId && !personLevel.has(spouseId)) personLevel.set(spouseId, level);
      const children = parentToChildren.get(personId) || [];
      children.forEach((childId) => assignLevel(childId, level + 1));
    };

    roots.forEach((root) => assignLevel(root.id, 0));
    members.forEach((m) => { if (!personLevel.has(m.id)) assignLevel(m.id, 0); });

    const visited = new Set();
    members.forEach((person) => {
      if (visited.has(person.id)) return;
      const level = personLevel.get(person.id);
      if (!generations[level]) generations[level] = [];
      const spouseId = spouseMap.get(person.id);
      const spouse = spouseId ? members.find((m) => m.id === spouseId) : null;

      if (spouse && !visited.has(spouse.id)) {
        if (person.gender === "male") generations[level].push({ person, spouse });
        else generations[level].push({ person: spouse, spouse: person });
        visited.add(person.id); visited.add(spouse.id);
      } else if (!visited.has(person.id)) {
        generations[level].push({ person, spouse: null });
        visited.add(person.id);
      }
    });

    generations.forEach((genUnits, genLevel) => {
      const y = genLevel * (NODE_HEIGHT + VERTICAL_GAP);
      let totalWidth = 0;
      genUnits.forEach((unit) => {
        totalWidth += unit.spouse ? NODE_WIDTH * 2 + COUPLE_GAP + HORIZONTAL_GAP : NODE_WIDTH + HORIZONTAL_GAP;
      });
      totalWidth -= HORIZONTAL_GAP;
      let currentX = -totalWidth / 2;

      genUnits.forEach((unit) => {
        const { person, spouse } = unit;
        if (spouse) {
          nodes.push({ id: person.id, type: "familyMember", position: { x: currentX, y }, data: { person, onClick: setSelectedPerson } });
          nodes.push({ id: spouse.id, type: "familyMember", position: { x: currentX + NODE_WIDTH + COUPLE_GAP, y }, data: { person: spouse, onClick: setSelectedPerson } });
          edges.push({ id: `spouse-${person.id}-${spouse.id}`, source: person.id, target: spouse.id, sourceHandle: "spouse-right", targetHandle: "spouse-left", type: "straight", style: { stroke: "#10b981", strokeWidth: 3, strokeDasharray: "5,5" } });
          currentX += NODE_WIDTH * 2 + COUPLE_GAP + HORIZONTAL_GAP;
        } else {
          nodes.push({ id: person.id, type: "familyMember", position: { x: currentX, y }, data: { person, onClick: setSelectedPerson } });
          currentX += NODE_WIDTH + HORIZONTAL_GAP;
        }
      });
    });

    relationships.forEach((rel) => {
      if (rel.type === "parent") {
        const parent = members.find((m) => m.id === rel.from);
        const child = members.find((m) => m.id === rel.to);
        if (parent && child) {
          const siblings = parentToChildren.get(rel.from) || [];
          const childIndex = siblings.indexOf(rel.to);
          edges.push({
            id: `parent-${rel.from}-${rel.to}`,
            source: rel.from, target: rel.to,
            sourceHandle: `child-${Math.min(childIndex, 4)}`,
            targetHandle: parent.gender === "male" ? "parent-right" : "parent-left",
            type: "smoothstep",
            style: { stroke: parent.gender === "male" ? "#3b82f6" : "#ec4899", strokeWidth: 2.5 },
            markerEnd: { type: MarkerType.ArrowClosed, color: parent.gender === "male" ? "#3b82f6" : "#ec4899" },
          });
        }
      }
    });

    return { nodes, edges };
  }, [members, relationships]);

  const { nodes: layoutNodes, edges: layoutEdges } = useMemo(() => calculateLayout(), [calculateLayout]);
  const [nodes, setNodes, onNodesChange] = useNodesState(layoutNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(layoutEdges);

  useEffect(() => { setNodes(layoutNodes); setEdges(layoutEdges); }, [layoutNodes, layoutEdges, setNodes, setEdges]);

  if (members.length === 0) {
    return (
      <div className="theme-transition" style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "var(--card-bg)", borderRadius: "16px", border: "1px solid var(--border-primary)" }}>
        <div style={{ textAlign: "center", padding: "3rem" }}>
          <div style={{ fontSize: "3.5rem", marginBottom: "1rem" }}></div>
          <h3 style={{ fontSize: "1.25rem", fontWeight: 700, color: "var(--text-primary)", marginBottom: "0.5rem" }}>No Family Members Yet</h3>
          <p style={{ color: "var(--text-secondary)" }}>Go to the "People" tab to add family members first</p>
        </div>
      </div>
    );
  }

  return (
    <div className="theme-transition" style={{ width: "100%", height: "100%", background: "var(--card-bg)", borderRadius: "16px", border: "1px solid var(--border-primary)", overflow: "hidden", display: "flex", flexDirection: "column" }}>
      <div style={{ padding: "1rem 1.25rem", borderBottom: "1px solid var(--border-primary)", background: "var(--bg-tertiary)" }}>
        <h3 style={{ fontWeight: 700, color: "var(--text-primary)", fontSize: "1rem", marginBottom: "0.5rem" }}>
          Family Tree — Click any person to view details
        </h3>
        <div style={{ display: "flex", gap: "1.5rem", fontSize: "0.8rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <div style={{ width: "24px", height: "2px", background: "#3b82f6" }} />
            <span style={{ color: "var(--text-secondary)", fontWeight: 500 }}>Father → Child</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <div style={{ width: "24px", height: "2px", background: "#ec4899" }} />
            <span style={{ color: "var(--text-secondary)", fontWeight: 500 }}>Mother → Child</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <div style={{ width: "24px", height: "2px", backgroundImage: "repeating-linear-gradient(to right, #10b981 0, #10b981 4px, transparent 4px, transparent 8px)", backgroundSize: "8px 2px" }} />
            <span style={{ color: "var(--text-secondary)", fontWeight: 500 }}>Spouse</span>
          </div>
        </div>
      </div>

      <div style={{ flex: 1 }}>
        <ReactFlow
          nodes={nodes} edges={edges}
          onNodesChange={onNodesChange} onEdgesChange={onEdgesChange}
          nodeTypes={nodeTypes}
          fitView fitViewOptions={{ padding: 0.4, minZoom: 0.4, maxZoom: 1.2 }}
          nodesDraggable={true} nodesConnectable={false} elementsSelectable={true}
          minZoom={0.2} maxZoom={2}
          defaultViewport={{ x: 0, y: 0, zoom: 0.8 }}
        >
          <Background color="var(--rf-grid)" gap={20} size={1} style={{ backgroundColor: "var(--rf-bg)" }} />
          <Controls showInteractive={false} />
          <MiniMap
            nodeColor={(node) => {
              const p = node.data.person;
              if (p.gender === "male") return "#3b82f6";
              if (p.gender === "female") return "#ec4899";
              return "#6b7280";
            }}
            maskColor="rgba(0, 0, 0, 0.15)"
            position="bottom-right"
            style={{ background: "var(--card-bg)", borderRadius: "8px", border: "1px solid var(--border-primary)" }}
          />
        </ReactFlow>
      </div>

      <AnimatePresence>
        {selectedPerson && (
          <PersonDetailModal familyId={familyId} person={selectedPerson} onClose={() => setSelectedPerson(null)} />
        )}
      </AnimatePresence>
    </div>
  );
}
