import { Badge } from '@/components/ui/badge';

export default function RoadmapSection() {
  const releases = [
    {
      title: "Release 1 (Pilot)",
      status: "current",
      features: ["Camera AR filters", "AI photo analysis", "AI-driven content", "Infospots"],
      color: "bg-blue-500"
    },
    {
      title: "Release 2",
      status: "next",
      features: ["Interactive map", "Choose your default home view"],
      color: "bg-green-500"
    },
    {
      title: "Release 3",
      status: "future",
      features: ["Custom tours", "Reviews/comments"],
      color: "bg-purple-500"
    },
    {
      title: "Future",
      status: "future",
      features: ["Favorites & Popular", "Most-Requested POIs (community voting)"],
      color: "bg-orange-500"
    }
  ];

  return (
    <section className="py-20 bg-[#e0e0e0] px-6">
      <div className="max-w-6xl mx-auto">
        <div className="neumorphic-card p-12 rounded-3xl">
          <h2 className="text-4xl md:text-5xl font-bold text-center text-gray-800 mb-4">
            Roadmap
          </h2>
          <p className="text-center text-gray-600 mb-12 text-lg">Public development timeline</p>
          
          <div className="grid md:grid-cols-2 gap-8">
            {releases.map((release, index) => (
              <div key={index} className="neumorphic-feature-card p-8 rounded-2xl">
                <div className="flex items-center gap-3 mb-6">
                  <div className={`w-4 h-4 rounded-full ${release.color} ${release.status === 'current' ? 'animate-pulse' : ''}`}></div>
                  <h3 className="text-xl font-semibold text-gray-800">{release.title}</h3>
                  {release.status === 'current' && (
                    <Badge className="bg-blue-100 text-blue-700 text-xs px-2 py-1 rounded-full">
                      Current
                    </Badge>
                  )}
                </div>
                <ul className="space-y-2">
                  {release.features.map((feature, featureIndex) => (
                    <li key={featureIndex} className="text-gray-600 flex items-center gap-2">
                      <div className="w-2 h-2 bg-gray-400 rounded-full flex-shrink-0"></div>
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}