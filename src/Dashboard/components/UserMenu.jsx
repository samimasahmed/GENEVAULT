const UserMenu = ({ onLogout }) => {
  return (
    <button
      onClick={onLogout}
      className="px-4 py-2 bg-black text-white rounded-md"
    >
      Logout
    </button>
  );
};

export default UserMenu;
