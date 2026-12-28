import LandingNavbar from "../components/LandingNavbar";
import LandingHeroSection from "../components/LandingHeroSection";
import LandingFeatures from "../LandingFeatures";
import Footer from "../components/Footer";

const Home = () => {
  return (
    <div className="bg-linear-to-br from-blue-50 via-white to-purple-100">
      {/* Navbar */}
      <LandingNavbar />

      <div className="min-h-screen">
        {/* Hero Section */}
        <LandingHeroSection />

        {/* Features Section */}
        <LandingFeatures />
      </div>

      {/* Footer */}
      <Footer />
    </div>
  );
};

export default Home;
