import { useFamilyStore } from "../store/familyStore";

export default function ProfileDrawer() {
  const { selected, updatePerson } = useFamilyStore();

  if (!selected) return null;

  return (
    <div className="absolute right-0 top-0 w-72 h-full bg-white border-l p-4">
      <input
        value={selected.name || ""}
        onChange={(e) => updatePerson(selected.id, { name: e.target.value })}
        className="border w-full mb-2 px-2 py-1"
        placeholder="Name"
      />

      <input
        type="date"
        value={selected.dob || ""}
        onChange={(e) => updatePerson(selected.id, { dob: e.target.value })}
        className="border w-full mb-2 px-2 py-1"
      />

      <input
        placeholder="Height"
        value={selected.height || ""}
        onChange={(e) => updatePerson(selected.id, { height: e.target.value })}
        className="border w-full mb-2 px-2 py-1"
      />

      <input
        type="file"
        onChange={(e) =>
          updatePerson(selected.id, { photo: e.target.files[0] })
        }
      />
    </div>
  );
}
