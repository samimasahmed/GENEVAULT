import { useFamilyStore } from "../store/familyStore";

export default function ProfileDrawer() {
  const { selectedPerson, updatePerson, selectPerson } = useFamilyStore();

  if (!selectedPerson) return null;

  const age =
    selectedPerson.dob &&
    Math.floor((Date.now() - new Date(selectedPerson.dob)) / 31557600000);

  return (
    <div className="fixed right-0 top-0 h-full w-80 bg-white shadow-xl p-4 z-50">
      <button onClick={() => selectPerson(null)}>Close</button>

      <input
        className="border w-full p-2 mt-4"
        placeholder="Name"
        value={selectedPerson.name}
        onChange={(e) =>
          updatePerson(selectedPerson.id, { name: e.target.value })
        }
      />

      <input
        type="date"
        className="border w-full p-2 mt-2"
        value={selectedPerson.dob}
        onChange={(e) =>
          updatePerson(selectedPerson.id, { dob: e.target.value })
        }
      />

      <p className="mt-2">Age: {age || "-"}</p>

      <input
        className="border w-full p-2 mt-2"
        placeholder="Height"
        value={selectedPerson.height}
        onChange={(e) =>
          updatePerson(selectedPerson.id, { height: e.target.value })
        }
      />

      <input
        type="file"
        className="mt-2"
        onChange={(e) =>
          updatePerson(selectedPerson.id, {
            photo: URL.createObjectURL(e.target.files[0]),
          })
        }
      />

      <input
        type="file"
        multiple
        className="mt-2"
        onChange={(e) =>
          updatePerson(selectedPerson.id, {
            documents: [...e.target.files],
          })
        }
      />
    </div>
  );
}
