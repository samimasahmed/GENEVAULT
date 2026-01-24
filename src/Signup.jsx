import { useState } from "react";

const Signup = ({ goLogin, goHome }) => {

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: ""
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log("Signup:", formData);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md bg-white border border-gray-200 rounded-xl shadow-sm p-8"
      >
        <p
  onClick={goHome}
  className="text-sm text-gray-500 hover:underline cursor-pointer mb-4"
>
  Back to Home
</p>

        <h1 className="text-2xl font-semibold text-gray-900 text-center">
          Create Account
        </h1>
        <p className="text-sm text-gray-500 text-center mt-1">
          Start securing your health data today
        </p>

        <div className="mt-6">
          <label className="text-sm font-medium text-gray-700">Full Name</label>
          <input
            type="text"
            name="name"
            placeholder="Enter your name"
            className="mt-1 w-full h-11 rounded-lg border border-gray-300 px-4 text-gray-900 outline-none focus:ring-2 focus:ring-gray-900/10"
            value={formData.name}
            onChange={handleChange}
            required
          />
        </div>

        <div className="mt-4">
          <label className="text-sm font-medium text-gray-700">Email</label>
          <input
            type="email"
            name="email"
            placeholder="email@example.com"
            className="mt-1 w-full h-11 rounded-lg border border-gray-300 px-4 text-gray-900 outline-none focus:ring-2 focus:ring-gray-900/10"
            value={formData.email}
            onChange={handleChange}
            required
          />
        </div>

        <div className="mt-4">
          <label className="text-sm font-medium text-gray-700">Password</label>
          <input
            type="password"
            name="password"
            placeholder="••••••••"
            className="mt-1 w-full h-11 rounded-lg border border-gray-300 px-4 text-gray-900 outline-none focus:ring-2 focus:ring-gray-900/10"
            value={formData.password}
            onChange={handleChange}
            required
          />
        </div>

        <button
          type="submit"
          className="mt-6 w-full h-11 rounded-lg bg-gray-900 text-white font-medium hover:bg-gray-800 transition"
        >
          Create Account
        </button>

        <p className="text-sm text-gray-600 text-center mt-4">
          Already have an account?
          <span
            onClick={goLogin}
            className="ml-1 text-gray-900 font-medium cursor-pointer hover:underline"
          >
            Sign In
          </span>
        </p>
      </form>
    </div>
  );
};

export default Signup;
