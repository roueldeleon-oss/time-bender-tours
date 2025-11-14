import { Camera, Zap, Map } from 'lucide-react';

export default function HowItWorksSection() {
  const steps = [
    {
      number: "1",
      icon: Camera,
      title: "Open the camera",
      description: "Auto or Manual mode, pick a preset (e.g., Historical).",
      color: "from-blue-400 to-blue-600"
    },
    {
      number: "2",
      icon: Zap,
      title: "Capture",
      description: "AI analyzes the scene and drops tappable Infospots with stories, images, and links.",
      color: "from-green-400 to-green-600"
    },
    {
      number: "3",
      icon: Map,
      title: "Save & map",
      description: "Add POIs to your favorites or build a custom tour with travel modes and time estimates.",
      color: "from-purple-400 to-purple-600"
    }
  ];

  return (
    <section className="py-20 bg-[#e0e0e0] px-6">
      <div className="max-w-6xl mx-auto">
        <div className="neumorphic-card p-12 rounded-3xl">
          <h2 className="text-4xl md:text-5xl font-bold text-center text-gray-800 mb-12">
            How It Works
          </h2>
          
          <div className="grid md:grid-cols-3 gap-8">
            {steps.map((step, index) => (
              <div key={index} className="neumorphic-feature-card p-8 rounded-2xl text-center relative">
                {/* Step Number */}
                <div className={`neumorphic-step-number w-12 h-12 rounded-full mx-auto mb-6 flex items-center justify-center bg-gradient-to-br ${step.color} text-white font-bold text-lg`}>
                  {step.number}
                </div>
                
                {/* Icon */}
                <div className="neumorphic-icon-container w-16 h-16 rounded-full mx-auto mb-6 flex items-center justify-center">
                  <step.icon className="w-8 h-8 text-gray-700" />
                </div>
                
                {/* Content */}
                <h3 className="text-xl font-semibold text-gray-800 mb-4">{step.title}</h3>
                <p className="text-gray-600 leading-relaxed">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}