import Navbar from "./Navbar";

const Home = ({ goLogin }) => {
  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      
      <Navbar goLogin={goLogin} />

      <section className="max-w-7xl mx-auto px-6 py-20 text-center">
        <h1 className="text-4xl font-semibold">
          Your Secure Health & Genetic Vault
        </h1>

        <p className="mt-4 text-gray-600 max-w-2xl mx-auto">
          Securely store medical history, understand inherited health risks,
          and make informed decisions for you and your family.
        </p>

        <button
          onClick={goLogin}
          className="mt-8 h-11 px-8 rounded-lg bg-gray-900 text-white font-medium hover:bg-gray-800 transition"
        >
          Get Started
        </button>
      </section>
    </div>
  );
};

export default Home;
