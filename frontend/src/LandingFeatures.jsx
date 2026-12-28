import { Link } from "react-router-dom";

const LandingFeatures = () => {
  return (
    <section className="px-6 py-16">
      <h3 className="text-3xl font-bold text-center mb-12 text-gray-800">
        Why Choose Chatify?
      </h3>
      <div className="grid gap-10 md:grid-cols-3">
        <div className="p-8 border border-gray-200 cursor-pointer rounded-xl shadow hover:shadow-lg transition bg-linear-to-br from-blue-50 to-white">
          <h4 className="text-xl font-semibold mb-3 text-blue-600">
            ⚡ Real-Time Messaging
          </h4>
          <p className="text-gray-600">
            Instant communication powered by Socket.IO for smooth, live chat.
          </p>
        </div>
        <div className="p-6 border border-gray-200 cursor-pointer rounded-xl shadow hover:shadow-lg transition bg-linear-to-br from-purple-50 to-white">
          <h4 className="text-xl font-semibold mb-3 text-purple-600">
            📱 Responsive Design
          </h4>
          <p className="text-gray-600">
            Optimized for mobile and desktop, ensuring a consistent experience.
          </p>
        </div>
        <div className="p-6 border border-gray-200 cursor-pointer rounded-xl shadow hover:shadow-lg transition bg-linear-to-br from-pink-50 to-white">
          <h4 className="text-xl font-semibold mb-3 text-pink-600">
            🛠 Room Management
          </h4>
          <p className="text-gray-600">
            Create and join rooms effortlessly to organize your conversations.
          </p>
        </div>
      </div>
    </section>
  );
};

export default LandingFeatures;
