import { useState } from "react";
import { useAppStore } from "../../store/appStore";
import EditPersonModal from "./EditPersonModal";

const ADD_NEW = "__add_new__";

export default function RelationsPanel({ familyId }) {
  const { families, addRelationship, removeRelationship } = useAppStore();
  const family = families.find((f) => f.id === familyId);
  const members = family?.members || [];
  const relationships = family?.relationships || [];

  // Set parents form
  const [childSelect, setChildSelect] = useState("");
  const [fatherSelect, setFatherSelect] = useState("");
  const [motherSelect, setMotherSelect] = useState("");

  // Spouse form
  const [personSelect, setPersonSelect] = useState("");
  const [spouseSelect, setSpouseSelect] = useState("");

  // Add child form
  const [parent1Select, setParent1Select] = useState("");
  const [parent2Select, setParent2Select] = useState("");
  const [childForParentSelect, setChildForParentSelect] = useState("");

  // Add-new-person flow: { role: 'father'|'mother'|'spouse'|'child', childId?, personId?, parentIds? }
  const [addPersonFor, setAddPersonFor] = useState(null);

  const getPerson = (id) => members.find((m) => m.id === id);
  const getPersonName = (id) => getPerson(id)?.name || "Unknown";

  const findParentRel = (childId, gender) =>
    relationships.find(
      (r) =>
        r.type === "parent" &&
        r.to === childId &&
        getPerson(r.from)?.gender === gender,
    );

  const setFather = (childId, fatherId) => {
    const old = findParentRel(childId, "male");
    if (old) removeRelationship(familyId, old.id);
    if (fatherId) addRelationship(familyId, fatherId, childId, "parent");
  };

  const setMother = (childId, motherId) => {
    const old = findParentRel(childId, "female");
    if (old) removeRelationship(familyId, old.id);
    if (motherId) addRelationship(familyId, motherId, childId, "parent");
  };

  const handleSetParentsApply = () => {
    if (!childSelect) {
      alert("Select a child first");
      return;
    }
    if (fatherSelect && fatherSelect !== ADD_NEW) setFather(childSelect, fatherSelect);
    else if (fatherSelect === "") setFather(childSelect, null);

    if (motherSelect && motherSelect !== ADD_NEW) setMother(childSelect, motherSelect);
    else if (motherSelect === "") setMother(childSelect, null);

    setFatherSelect("");
    setMotherSelect("");
  };

  const handleFatherChange = (v) => {
    setFatherSelect(v);
    if (v === ADD_NEW) {
      if (!childSelect) {
        alert("Select a child first");
        setFatherSelect("");
        return;
      }
      setAddPersonFor({ role: "father", childId: childSelect });
      setFatherSelect("");
    }
  };

  const handleMotherChange = (v) => {
    setMotherSelect(v);
    if (v === ADD_NEW) {
      if (!childSelect) {
        alert("Select a child first");
        setMotherSelect("");
        return;
      }
      setAddPersonFor({ role: "mother", childId: childSelect });
      setMotherSelect("");
    }
  };

  const handleLinkSpouse = () => {
    if (!personSelect || !spouseSelect || spouseSelect === ADD_NEW) {
      alert("Select both people");
      return;
    }
    const exists = relationships.some(
      (r) =>
        r.type === "spouse" &&
        ((r.from === personSelect && r.to === spouseSelect) ||
          (r.from === spouseSelect && r.to === personSelect)),
    );
    if (exists) {
      alert("Already linked as spouse");
      return;
    }
    addRelationship(familyId, personSelect, spouseSelect, "spouse");
    setPersonSelect("");
    setSpouseSelect("");
  };

  const handleSpouseChange = (v) => {
    setSpouseSelect(v);
    if (v === ADD_NEW) {
      if (!personSelect) {
        alert("Select a person first");
        setSpouseSelect("");
        return;
      }
      setAddPersonFor({ role: "spouse", personId: personSelect });
      setSpouseSelect("");
    }
  };

  const handleAddChild = () => {
    const parentIds = [parent1Select, parent2Select].filter(Boolean);
    if (parentIds.length === 0) {
      alert("Select at least one parent");
      return;
    }
    if (!childForParentSelect || childForParentSelect === ADD_NEW) {
      alert("Select or add a child");
      return;
    }
    parentIds.forEach((pid) => {
      const exists = relationships.some(
        (r) => r.type === "parent" && r.from === pid && r.to === childForParentSelect,
      );
      if (!exists) addRelationship(familyId, pid, childForParentSelect, "parent");
    });
    setParent1Select("");
    setParent2Select("");
    setChildForParentSelect("");
  };

  const handleChildForParentChange = (v) => {
    setChildForParentSelect(v);
    if (v === ADD_NEW) {
      const ids = [parent1Select, parent2Select].filter(Boolean);
      if (ids.length === 0) {
        alert("Select at least one parent first");
        setChildForParentSelect("");
        return;
      }
      setAddPersonFor({ role: "child", parentIds: ids });
      setChildForParentSelect("");
    }
  };

  const handleAddPersonAdded = (newId) => {
    if (!addPersonFor) return;
    const { role, childId, personId, parentIds } = addPersonFor;
    if (role === "father" && childId) {
      setFather(childId, newId);
    } else if (role === "mother" && childId) {
      setMother(childId, newId);
    } else if (role === "spouse" && personId) {
      addRelationship(familyId, personId, newId, "spouse");
    } else if (role === "child" && parentIds?.length) {
      parentIds.forEach((pid) => addRelationship(familyId, pid, newId, "parent"));
    }
    setAddPersonFor(null);
  };

  const getAddPersonInitial = () => {
    if (!addPersonFor) return {};
    if (addPersonFor.role === "father") return { name: "", gender: "male", dob: "", height: "", bloodType: "", documents: [] };
    if (addPersonFor.role === "mother") return { name: "", gender: "female", dob: "", height: "", bloodType: "", documents: [] };
    return { name: "", gender: "", dob: "", height: "", bloodType: "", documents: [] };
  };

  return (
    <div className="max-w-2xl space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-gray-800">Relationships</h2>
        <p className="text-gray-600 mt-1">
          Set parents (both at once), link spouses, or add children. Use
          <strong> “➕ Add new”</strong> to create and link in one step.
        </p>
      </div>

      {/* 1) Set parents — child + father + mother (each: None / existing / Add new) */}
      <section className="bg-white rounded-xl shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">
          Set parents for a child
        </h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Child
            </label>
            <select
              className="w-full border border-gray-300 rounded-lg px-4 py-2"
              value={childSelect}
              onChange={(e) => setChildSelect(e.target.value)}
            >
              <option value="">Select child</option>
              {members.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Father
              </label>
              <select
                className="w-full border border-gray-300 rounded-lg px-4 py-2"
                value={fatherSelect}
                onChange={(e) => handleFatherChange(e.target.value)}
              >
                <option value="">— None —</option>
                {members
                  .filter((m) => m.gender === "male" || !m.gender)
                  .map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name}
                    </option>
                  ))}
                <option value={ADD_NEW}>➕ Add new person</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Mother
              </label>
              <select
                className="w-full border border-gray-300 rounded-lg px-4 py-2"
                value={motherSelect}
                onChange={(e) => handleMotherChange(e.target.value)}
              >
                <option value="">— None —</option>
                {members
                  .filter((m) => m.gender === "female" || !m.gender)
                  .map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name}
                    </option>
                  ))}
                <option value={ADD_NEW}>➕ Add new person</option>
              </select>
            </div>
          </div>
          <button
            onClick={handleSetParentsApply}
            disabled={!childSelect}
            className="w-full bg-blue-600 text-white py-2.5 rounded-lg hover:bg-blue-700 disabled:bg-gray-300 font-medium"
          >
            Apply parents
          </button>
        </div>
      </section>

      {/* 2) Link spouse */}
      <section className="bg-white rounded-xl shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">
          Link as spouse
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Person
            </label>
            <select
              className="w-full border border-gray-300 rounded-lg px-4 py-2"
              value={personSelect}
              onChange={(e) => setPersonSelect(e.target.value)}
            >
              <option value="">Select</option>
              {members.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Spouse
            </label>
            <select
              className="w-full border border-gray-300 rounded-lg px-4 py-2"
              value={spouseSelect}
              onChange={(e) => handleSpouseChange(e.target.value)}
            >
              <option value="">Select</option>
              {members
                .filter((m) => m.id !== personSelect)
                .map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              <option value={ADD_NEW}>➕ Add new person</option>
            </select>
          </div>
          <div className="flex items-end">
            <button
              onClick={handleLinkSpouse}
              disabled={!personSelect || !spouseSelect}
              className="w-full bg-emerald-600 text-white py-2.5 rounded-lg hover:bg-emerald-700 disabled:bg-gray-300 font-medium"
            >
              Link
            </button>
          </div>
        </div>
      </section>

      {/* 3) Add child */}
      <section className="bg-white rounded-xl shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">
          Add child to parent(s)
        </h3>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Parent 1
              </label>
              <select
                className="w-full border border-gray-300 rounded-lg px-4 py-2"
                value={parent1Select}
                onChange={(e) => setParent1Select(e.target.value)}
              >
                <option value="">Select</option>
                {members.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Parent 2 (optional)
              </label>
              <select
                className="w-full border border-gray-300 rounded-lg px-4 py-2"
                value={parent2Select}
                onChange={(e) => setParent2Select(e.target.value)}
              >
                <option value="">— None —</option>
                {members
                  .filter((m) => m.id !== parent1Select)
                  .map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name}
                    </option>
                  ))}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Child
            </label>
            <select
              className="w-full border border-gray-300 rounded-lg px-4 py-2"
              value={childForParentSelect}
              onChange={(e) => handleChildForParentChange(e.target.value)}
            >
              <option value="">Select</option>
              {members
                .filter(
                  (m) =>
                    m.id !== parent1Select &&
                    m.id !== parent2Select,
                )
                .map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              <option value={ADD_NEW}>➕ Add new person</option>
            </select>
          </div>
          <button
            onClick={handleAddChild}
            disabled={!parent1Select || !childForParentSelect}
            className="w-full bg-violet-600 text-white py-2.5 rounded-lg hover:bg-violet-700 disabled:bg-gray-300 font-medium"
          >
            Add as child
          </button>
        </div>
      </section>

      {/* List + remove */}
      <section className="bg-white rounded-xl shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">
          All relationships ({relationships.length})
        </h3>
        {relationships.length === 0 ? (
          <p className="text-gray-500 text-sm">None yet. Use the forms above.</p>
        ) : (
          <ul className="space-y-2">
            {relationships.map((r) => (
              <li
                key={r.id}
                className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0"
              >
                <span className="text-gray-800">
                  {getPersonName(r.from)}
                  <span className="mx-2 text-gray-400">→</span>
                  <span
                    className={
                      r.type === "parent"
                        ? "text-blue-600"
                        : "text-emerald-600"
                    }
                  >
                    {r.type === "parent" ? "parent of" : "spouse of"}
                  </span>
                  <span className="mx-2 text-gray-400">→</span>
                  {getPersonName(r.to)}
                </span>
                <button
                  onClick={() => removeRelationship(familyId, r.id)}
                  className="text-red-500 hover:text-red-700 text-sm"
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {addPersonFor && (
        <EditPersonModal
          familyId={familyId}
          person={getAddPersonInitial()}
          isNew={true}
          onClose={() => setAddPersonFor(null)}
          onAdded={handleAddPersonAdded}
        />
      )}
    </div>
  );
}
