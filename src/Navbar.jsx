const Navbar = ({ goLogin }) => {
  return (
    <nav className="w-full bg-white border-b border-gray-200">
      <div className="w-full px-10 py-4 flex items-center justify-between">

        
        <div className="text-3xl font-semibold text-gray-900">
          SecureHealth
        </div>

        <div className="hidden md:flex items-center gap-8 text-sm text-gray-600">
          <a href="lol" className="hover:text-gray-900">How it works</a>
          <a href="lol" className="hover:text-gray-900">Features</a>
          <a href="lol" className="hover:text-gray-900">Privacy</a>
          <a href="lol" className="hover:text-gray-900">Contact</a>
        </div>

        <button
          onClick={goLogin}
          className="h-10 px-5 rounded-lg bg-gray-900 text-white text-sm font-medium hover:bg-gray-800 transition"
        >
          Login
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
