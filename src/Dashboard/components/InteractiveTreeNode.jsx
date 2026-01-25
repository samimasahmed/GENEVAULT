import { useState } from "react";
import { Handle, Position } from "reactflow";

const InteractiveTreeNode = ({ data }) => {
  const { person, onNodeClick } = data;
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

  const photoUrl =
    person.photo instanceof File
      ? URL.createObjectURL(person.photo)
      : person.photo;

  const bgGradient =
    person.gender === "male"
      ? "from-blue-400 to-blue-600"
      : person.gender === "female"
        ? "from-pink-400 to-pink-600"
        : "from-gray-400 to-gray-600";

  return (
    <div
      onClick={() => onNodeClick && onNodeClick(person)}
      className="cursor-pointer"
    >
      <div className="bg-white rounded-xl shadow-lg border-3 border-gray-300 hover:shadow-2xl hover:scale-105 transition-all">
        {/* Connection Handles */}
        <Handle
          type="target"
          position={Position.Top}
          id="top"
          className="w-3 h-3 bg-purple-500 border-2 border-white"
        />
        <Handle
          type="source"
          position={Position.Bottom}
          id="bottom"
          className="w-3 h-3 bg-purple-500 border-2 border-white"
        />
        <Handle
          type="source"
          position={Position.Right}
          id="right"
          className="w-3 h-3 bg-green-500 border-2 border-white"
        />
        <Handle
          type="target"
          position={Position.Left}
          id="left"
          className="w-3 h-3 bg-green-500 border-2 border-white"
        />

        <div className="flex flex-col items-center p-4 min-w-[140px]">
          {/* Photo/Avatar */}
          {photoUrl && !imageError ? (
            <img
              src={photoUrl}
              alt={person.name}
              className="w-16 h-16 rounded-full object-cover border-3 border-white shadow-md mb-2"
              onError={() => setImageError(true)}
            />
          ) : (
            <div
              className={`w-16 h-16 rounded-full bg-gradient-to-br ${bgGradient} text-white flex items-center justify-center text-xl font-bold mb-2 shadow-md`}
            >
              {getInitials(person.name)}
            </div>
          )}

          {/* Name */}
          <div className="font-bold text-gray-800 text-center text-sm">
            {person.name || "Unnamed"}
          </div>

          {/* Gender Badge */}
          {person.gender && (
            <div
              className={`text-xs px-2 py-1 rounded-full mt-2 ${
                person.gender === "male"
                  ? "bg-blue-100 text-blue-700"
                  : person.gender === "female"
                    ? "bg-pink-100 text-pink-700"
                    : "bg-gray-100 text-gray-700"
              }`}
            >
              {person.gender === "male"
                ? "♂"
                : person.gender === "female"
                  ? "♀"
                  : "⚬"}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default InteractiveTreeNode;
