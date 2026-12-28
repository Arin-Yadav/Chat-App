import { Link } from "react-router-dom";

const LandingHeroSection = () => {
  return (
    <section className="flex flex-col items-center justify-center text-center px-6 pt-28">
      <h2 className="text-5xl md:text-6xl font-extrabold text-gray-800 mb-6 leading-tight">
        Connect. <span className="text-green-600">Chat.</span> Collaborate.
      </h2>
      <p className="text-lg md:text-xl text-gray-600 mb-8 max-w-2xl">
        A modern, real-time chat application built for seamless communication
        across teams and communities. Simple, fast, and responsive.
      </p>
      <Link
        to="/register"
        className="px-8 py-3 bg-purple-500 text-white rounded-full hover:scale-105 transform transition duration-300">
        Get Started
      </Link>
    </section>
  );
};

export default LandingHeroSection;
