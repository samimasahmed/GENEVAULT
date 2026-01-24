const FamilyTree = ({ family }) => {
  if (!family?.people?.length) {
    return <p>No members added yet</p>;
  }

  return (
    <div>
      <h2 className="text-xl font-semibold mb-6">{family.name}</h2>

      <div className="flex gap-6 flex-wrap">
        {family.people.map(p => (
          <div
            key={p.id}
            className="w-32 h-32 bg-white rounded-full flex items-center justify-center shadow"
          >
            {p.name}
          </div>
        ))}
      </div>
    </div>
  );
};

export default FamilyTree;
