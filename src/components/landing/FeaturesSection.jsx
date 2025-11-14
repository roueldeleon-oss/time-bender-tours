import { Camera, Map, Search, Route, MessageSquare, Star } from 'lucide-react';

export default function FeaturesSection() {
  const features = [
    {
      icon: Camera,
      title: "AR-style camera + AI photo analysis",
      description: "Recognizes places and returns relevant content instantly"
    },
    {
      icon: Map,
      title: "Interactive 2D/3D map",
      description: "Highlighted POIs with tap-through details"
    },
    {
      icon: Search,
      title: "Search & filters",
      description: "Browse by Historical, Sports, Unusual/Funny, Restaurants & Bars, Events/Conventions"
    },
    {
      icon: Route,
      title: "Custom tours",
      description: "Multi-mode routing with accurate timing estimates"
    },
    {
      icon: MessageSquare,
      title: "Social feed",
      description: "Share photos and comments with the community"
    },
    {
      icon: Star,
      title: "Favorites & Popular POIs",
      description: "Community-driven content discovery (on roadmap)"
    }
  ];

  return (
    <section className="py-20 bg-[#e0e0e0] px-6">
      <div className="max-w-6xl mx-auto">
        <div className="neumorphic-card p-12 rounded-3xl">
          <h2 className="text-4xl md:text-5xl font-bold text-center text-gray-800 mb-12">
            Core Features
          </h2>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => (
              <div key={index} className="neumorphic-feature-card p-6 rounded-xl">
                <div className="neumorphic-icon-container w-12 h-12 rounded-full mb-4 flex items-center justify-center">
                  <feature.icon className="w-6 h-6 text-blue-500" />
                </div>
                <h3 className="text-lg font-semibold text-gray-800 mb-3">{feature.title}</h3>
                <p className="text-gray-600 text-sm leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}