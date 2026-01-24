export function buildFamilyTree(members) {
  const map = {};
  members.forEach((m) => {
    map[m.id] = { ...m, children: [] };
  });

  members.forEach((m) => {
    m.parents?.forEach((parentId) => {
      if (map[parentId]) {
        map[parentId].children.push(map[m.id]);
      }
    });
  });

  // roots = people with no parents
  return Object.values(map).filter((m) => !m.parents || m.parents.length === 0);
}
