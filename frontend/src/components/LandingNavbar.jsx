import { Link } from "react-router-dom";

const LandingNavbar = () => {
  return (
    <div className="flex items-center justify-between h-16 px-6 py-4 bg-green-500 w-full fixed top-0 z-50">
      <h1 className="text-2xl font-bold text-white">Chatify</h1>
      {/* <Link
        to="/login"
        className="bg-orange-600 hover:bg-blue-700 text-white px-5 py-2 rounded font-medium">
        Login
      </Link> */}
    </div>
  );
};

export default LandingNavbar;
