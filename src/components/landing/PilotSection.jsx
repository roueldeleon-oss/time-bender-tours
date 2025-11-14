
import { MapPin, Users, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function PilotSection({ onCTAClick }) {
  return (
    <section className="py-20 bg-[#e0e0e0] px-6">
      <div className="max-w-4xl mx-auto text-center">
        <div className="neumorphic-card p-12 rounded-3xl mb-12">
          <div className="neumorphic-icon-container w-20 h-20 rounded-full mx-auto mb-8 flex items-center justify-center">
            <MapPin className="w-10 h-10 text-red-500" />
          </div>
          
          <h2 className="text-4xl md:text-5xl font-bold text-gray-800 mb-6">
            Pilot City
          </h2>
          
          <div className="neumorphic-feature-card p-8 rounded-2xl mb-8 inline-block">
            <h3 className="text-2xl font-semibold text-gray-800 mb-4">Atlanta, Georgia</h3>
            <p className="text-gray-600 text-lg">
              Launching first to showcase a city rich in history, music, sports, and culture.
            </p>
          </div>
        </div>

        <div className="neumorphic-card p-12 rounded-3xl">
          <div className="flex items-center justify-center gap-3 mb-8">
            <Star className="w-8 h-8 text-yellow-500" />
            <h2 className="text-3xl md:text-4xl font-bold text-gray-800">
              Be a Founding Explorer
            </h2>
            <Star className="w-8 h-8 text-yellow-500" />
          </div>
          
          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto leading-relaxed">
            Join the Atlanta pilot and help shape Time Bender Tours before we roll out to more cities.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-6 justify-center">
            <Button 
              onClick={() => onCTAClick('atlanta_pilot')}
              className="neumorphic-button bg-gradient-to-r from-blue-500 to-green-500 text-white px-10 py-4 rounded-2xl text-lg font-semibold hover:from-blue-600 hover:to-green-600 transition-all duration-300 flex items-center gap-3"
            >
              <Users className="w-5 h-5" />
              Join Atlanta Pilot
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
