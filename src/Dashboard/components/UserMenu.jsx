const UserMenu = ({ onLogout }) => {
  return (
    <div className="flex items-center gap-3">
      <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 text-white flex items-center justify-center font-semibold">
        U
      </div>
      <button
        onClick={onLogout}
        className="px-4 py-2 bg-gray-800 text-white rounded-lg hover:bg-gray-900 transition text-sm"
      >
        Logout
      </button>
    </div>
  );
};

export default UserMenu;
