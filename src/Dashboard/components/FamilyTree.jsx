import Tree from "react-d3-tree";
import { buildFamilyTree } from "./buildFamilyTree";

export default function FamilyTree({ family }) {
  if (!family.members || family.members.length === 0) {
    return <div className="text-gray-500">No members added</div>;
  }

  const treeData = buildFamilyTree(family.members);

  return (
    <div style={{ width: "100%", height: "100%" }}>
      <Tree
        data={treeData}
        orientation="vertical"
        translate={{ x: 400, y: 100 }}
        nodeSize={{ x: 200, y: 180 }}
        separation={{ siblings: 1.5, nonSiblings: 2 }}
        renderCustomNodeElement={({ nodeDatum }) => (
          <g>
            <circle r={30} fill="black" />
            <text fill="white" textAnchor="middle" dy="5">
              {nodeDatum.name[0]}
            </text>
            <text fill="black" textAnchor="middle" y={55}>
              {nodeDatum.name}
            </text>
          </g>
        )}
      />
    </div>
  );
}
