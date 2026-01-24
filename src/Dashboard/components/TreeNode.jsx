import TreeNode from "./TreeNode";

const FamilyTree = ({ family }) => {
  if (!family || !Array.isArray(family.members)) {
    return <div className="text-gray-500">No members added yet</div>;
  }

  const parents = family.members.filter(
    (m) => m.relation === "father" || m.relation === "mother"
  );

  const children = family.members.filter(
    (m) => m.relation === "son" || m.relation === "daughter"
  );

  return (
    <div className="flex flex-col items-center gap-10 mt-10">

      {/* Parents */}
      <div className="flex gap-10">
        {parents.map((person) => (
          <TreeNode key={person.id} person={person} />
        ))}
      </div>

      {/* Connector */}
      <div className="w-px h-10 bg-gray-400" />

      {/* Children */}
      <div className="flex gap-10">
        {children.map((person) => (
          <TreeNode key={person.id} person={person} />
        ))}
      </div>

    </div>
  );
};

export default FamilyTree;
