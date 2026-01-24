import { useState } from "react";


const Login = ({ goSignup, goHome, onSuccess }) => {

  const [formData, setFormData] = useState({
    email: "",
    password: ""
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

const handleSubmit = (e) => {
  e.preventDefault();

  // TEMP: assume login is successful
  onSuccess();   // 🚀 GO TO DASHBOARD
};


  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md bg-white border border-gray-200 rounded-xl shadow-sm p-8"
      >
        <button
  type="button"
  onClick={goHome}
  className="text-sm text-gray-500 hover:text-gray-900 mb-4 flex items-center gap-1"
>
  Back to Home
</button>

        <h1 className="text-2xl font-semibold text-gray-900 text-center">
          Welcome Back
        </h1>

        <p className="text-sm text-gray-500 text-center mt-1">
          Sign in to access your health vault
        </p>

        <div className="mt-6">
          <label className="text-sm font-medium text-gray-700">Email</label>
          <input
            type="email"
            name="email"
            placeholder="you@example.com"
            className="mt-1 w-full h-11 rounded-lg border border-gray-300 px-4"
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
            className="mt-1 w-full h-11 rounded-lg border border-gray-300 px-4"
            value={formData.password}
            onChange={handleChange}
            required
          />
        </div>

        <button
          type="submit"
          className="mt-6 w-full h-11 rounded-lg bg-gray-900 text-white font-medium"
        >
          Sign In
        </button>

        <p className="text-sm text-gray-600 text-center mt-4">
          Don’t have an account?
          <span
            onClick={goSignup}
            className="ml-1 text-gray-900 font-medium cursor-pointer"
          >
            Create Account
          </span>
        </p>
      </form>
    </div>
  );
};

export default Login;
