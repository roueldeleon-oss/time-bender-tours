
import { ArrowLeft, Accessibility, Contrast, Volume2, Route, Mic } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Button } from '@/components/ui/button';

const AccessibilityFeature = ({ icon: Icon, title, children }) => (
  <div className="neumorphic-feature-card p-8 rounded-2xl">
    <div className="flex items-start gap-4">
      <div className="neumorphic-icon-container w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0">
        <Icon className="w-6 h-6 text-blue-500" />
      </div>
      <div>
        <h3 className="text-2xl font-semibold text-gray-800 mb-3">{title}</h3>
        <div className="text-gray-600 leading-relaxed space-y-2">{children}</div>
      </div>
    </div>
  </div>
);

export default function AccessibilityPage() {
  return (
    <div className="py-12 px-6 bg-[#e0e0e0]">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center gap-4 mb-10">
          <Link to={createPageUrl('Home')}>
            <Button className="neumorphic-button-secondary bg-[#e0e0e0] text-gray-700 rounded-xl px-4 py-2">
              <ArrowLeft className="w-4 h-4" />
            </Button>
          </Link>
          <div className="flex items-center gap-3">
            <Accessibility className="w-8 h-8 text-blue-500" />
            <h1 className="text-4xl font-bold text-gray-800">Accessibility Commitment</h1>
          </div>
        </div>
        
        <div className="neumorphic-card p-8 rounded-3xl mb-8">
            <p className="text-lg text-center text-gray-700 leading-relaxed">
                Time Bender Tours is designed to be an immersive experience for everyone. We believe that exploring your city should be accessible to all, regardless of ability. We are continuously working to improve our features to ensure an inclusive adventure for every user.
            </p>
        </div>

        <div className="space-y-8">
          <AccessibilityFeature icon={Contrast} title="High Contrast & Clear UI">
            <p>Our interface is built with clear typography and provides options for high-contrast modes to ensure readability for users with low vision. The neumorphic design uses distinct shadows to help differentiate interactive elements.</p>
          </AccessibilityFeature>

          <AccessibilityFeature icon={Volume2} title="Screen Reader Compatibility">
            <p>The app is developed with semantic HTML and ARIA (Accessible Rich Internet Applications) labels, making it fully compatible with screen readers like VoiceOver (iOS) and TalkBack (Android). All images have descriptive text, and buttons are clearly labeled.</p>
          </AccessibilityFeature>

          <AccessibilityFeature icon={Route} title="Step-Free Navigation">
            <p>When creating custom tours, you can enable a "Step-Free" filter. This ensures that the generated routes prioritize sidewalks, ramps, and elevators, avoiding stairs to accommodate wheelchair users and people with mobility impairments.</p>
          </AccessibilityFeature>

          <AccessibilityFeature icon={Mic} title="Voice Control (On Roadmap)">
            <p>We are actively developing voice command features that will allow you to navigate the app, start tours, and capture Infospots hands-free. This will provide a more seamless experience for users with motor impairments.</p>
          </AccessibilityFeature>
        </div>
      </div>
    </div>
  );
}
