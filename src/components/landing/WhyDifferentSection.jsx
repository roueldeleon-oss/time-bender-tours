
import { Clock, Filter, Route, Shield } from 'lucide-react';

export default function WhyDifferentSection() {
  const features = [
    {
      icon: Clock,
      title: "Time-travel lens",
      description: "View locations across eras—historical snapshots, what's here now, and what's coming next.",
      color: "text-blue-500"
    },
    {
      icon: Filter,
      title: "Make it yours",
      description: "Filter by Historical, Sports, Unusual/Funny, Restaurants & Bars, Events/Conventions to match your mood.",
      color: "text-green-500"
    },
    {
      icon: Route,
      title: "Tours in minutes",
      description: "Mix walking, biking, driving, or transit; see leg times and total time.",
      color: "text-purple-500"
    },
    {
      icon: Shield,
      title: "Community built, safely moderated",
      description: "Post photos, comment, connect; AI + human moderation keeps it welcoming.",
      color: "text-orange-500"
    }
  ];

  return (
    <section className="py-20 bg-[#e0e0e0]">
      <div className="max-w-6xl mx-auto px-6">
        <div className="neumorphic-card p-8 md:p-12 rounded-3xl">
          <h2 className="text-4xl md:text-5xl font-bold text-center text-gray-800 mb-12">
            Why It's Different
          </h2>
          
          <div className="flex justify-center">
            <div className="grid md:grid-cols-2 gap-8 w-full max-w-4xl">
              {features.map((feature, index) => (
                <div key={index} className="neumorphic-feature-card p-8 rounded-2xl text-center">
                  <div className="neumorphic-icon-container w-16 h-16 rounded-full mx-auto mb-6 flex items-center justify-center">
                    <feature.icon className={`w-8 h-8 ${feature.color}`} />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-800 mb-3">{feature.title}</h3>
                  <p className="text-gray-600 leading-relaxed">{feature.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
