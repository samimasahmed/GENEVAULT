const TreeNode = ({ person, members, visited }) => {
  if (!person) return null;

  // If already visited in THIS path → stop
  if (visited.has(person.id)) return null;

  // Create a new visited set for this branch
  const nextVisited = new Set(visited);
  nextVisited.add(person.id);

  const parents = person.relations
    .filter((r) => r.type === "father" || r.type === "mother")
    .map((r) => members[r.of])
    .filter(Boolean);

  const children = Object.values(members).filter((m) =>
    m.relations.some(
      (r) => (r.type === "father" || r.type === "mother") && r.of === person.id,
    ),
  );

  return (
    <div className="flex flex-col items-center gap-4">
      {/* Parents */}
      {parents.length > 0 && (
        <div className="flex gap-6">
          {parents.map((p) => (
            <TreeNode
              key={p.id}
              person={p}
              members={members}
              visited={nextVisited}
            />
          ))}
        </div>
      )}

      {/* Person */}
      <div className="flex flex-col items-center">
        <div className="w-20 h-20 rounded-full bg-black text-white flex items-center justify-center text-xl">
          {person.name?.[0] || "?"}
        </div>
        <div className="text-sm mt-1">{person.name}</div>
      </div>

      {/* Children */}
      {children.length > 0 && (
        <div className="flex gap-6">
          {children.map((c) => (
            <TreeNode
              key={c.id}
              person={c}
              members={members}
              visited={nextVisited}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default TreeNode;
