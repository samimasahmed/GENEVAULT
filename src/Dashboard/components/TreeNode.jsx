import { Handle, Position } from "reactflow";
import { useState } from "react";

const TreeNode = ({ data }) => {
  const { person } = data;
  const [imageError, setImageError] = useState(false);

  const getInitials = (name) => {
    if (!name) return "?";
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const bgColor =
    person.gender === "male"
      ? "from-blue-400 to-blue-600"
      : person.gender === "female"
        ? "from-pink-400 to-pink-600"
        : "from-gray-400 to-gray-600";

  const borderColor =
    person.gender === "male"
      ? "border-blue-300"
      : person.gender === "female"
        ? "border-pink-300"
        : "border-gray-300";

  // Convert photo to URL if it's a File object
  const photoUrl =
    person.photo instanceof File
      ? URL.createObjectURL(person.photo)
      : person.photo;

  return (
    <div
      className={`bg-white rounded-2xl shadow-lg border-3 ${borderColor} hover:shadow-2xl transition-all`}
    >
      {/* Parent handle - TOP */}
      <Handle
        type="target"
        position={Position.Top}
        id="top"
        className="w-3 h-3 bg-purple-400 border-2 border-white shadow"
      />

      {/* Child handle - BOTTOM */}
      <Handle
        type="source"
        position={Position.Bottom}
        id="bottom"
        className="w-3 h-3 bg-purple-400 border-2 border-white shadow"
      />

      <div className="flex flex-col items-center p-5 min-w-[160px]">
        {/* Photo or Avatar */}
        {photoUrl && !imageError ? (
          <img
            src={photoUrl}
            alt={person.name}
            className="w-20 h-20 rounded-full object-cover border-4 border-white shadow-md mb-3"
            onError={() => setImageError(true)}
          />
        ) : (
          <div
            className={`w-20 h-20 rounded-full bg-gradient-to-br ${bgColor} text-white flex items-center justify-center text-2xl font-bold mb-3 shadow-md border-4 border-white`}
          >
            {getInitials(person.name)}
          </div>
        )}

        {/* Name */}
        <div className="font-bold text-gray-800 text-center text-base leading-tight mb-1">
          {person.name || "Unnamed"}
        </div>

        {/* Gender Badge */}
        {person.gender && (
          <div
            className={`text-xs px-3 py-1 rounded-full font-medium ${
              person.gender === "male"
                ? "bg-blue-100 text-blue-700"
                : person.gender === "female"
                  ? "bg-pink-100 text-pink-700"
                  : "bg-gray-100 text-gray-700"
            }`}
          >
            {person.gender === "male"
              ? "♂ Male"
              : person.gender === "female"
                ? "♀ Female"
                : "⚬ Other"}
          </div>
        )}

        {/* Age if DOB exists */}
        {person.dob && (
          <div className="text-xs text-gray-500 mt-2">
            Age {Math.floor((new Date() - new Date(person.dob)) / 31557600000)}
          </div>
        )}
      </div>
    </div>
  );
};

export default TreeNode;
