import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { FileText } from 'lucide-react';

export default function PrivacyPolicyModal() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button className="neumorphic-button-secondary bg-[#e0e0e0] text-gray-700 px-6 py-3 rounded-xl font-medium hover:text-gray-800 transition-all duration-300 flex items-center gap-2">
          <FileText className="w-4 h-4" />
          View Privacy Policy Template
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold">Privacy Policy Template</DialogTitle>
        </DialogHeader>
        <div className="space-y-6 text-gray-700 leading-relaxed">
          <section>
            <h3 className="text-lg font-semibold mb-2">Data Collection</h3>
            <p>Time Bender Tours collects the following types of information:</p>
            <ul className="list-disc ml-6 space-y-1">
              <li>Account information (name, email) provided during registration</li>
              <li>Location data when using AR camera features</li>
              <li>Photos and content you choose to share with the community</li>
              <li>Usage analytics to improve app performance</li>
            </ul>
          </section>

          <section>
            <h3 className="text-lg font-semibold mb-2">Data Usage</h3>
            <p>We use your data to:</p>
            <ul className="list-disc ml-6 space-y-1">
              <li>Provide personalized tour recommendations</li>
              <li>Enable AR features and location-based content</li>
              <li>Facilitate community interactions</li>
              <li>Improve our services and develop new features</li>
            </ul>
          </section>

          <section>
            <h3 className="text-lg font-semibold mb-2">Data Protection</h3>
            <p>Your data is protected through:</p>
            <ul className="list-disc ml-6 space-y-1">
              <li>End-to-end encryption for sensitive information</li>
              <li>Secure cloud storage with regular backups</li>
              <li>Access controls limiting who can view your data</li>
              <li>Regular security audits and updates</li>
            </ul>
          </section>

          <section>
            <h3 className="text-lg font-semibold mb-2">Your Rights</h3>
            <ul className="list-disc ml-6 space-y-1">
              <li>Access: Request a copy of your personal data</li>
              <li>Correction: Update inaccurate information</li>
              <li>Deletion: Request removal of your data</li>
              <li>Portability: Export your data in a machine-readable format</li>
              <li>Opt-out: Withdraw consent for data processing</li>
            </ul>
          </section>
        </div>
      </DialogContent>
    </Dialog>
  );
}