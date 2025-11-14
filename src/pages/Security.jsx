import SecurityCard from '../components/security/SecurityCard';
import { Lock, Database, ShieldCheck, Users, Code, Globe } from 'lucide-react';

export default function SecurityPage() {
  return (
    <div className="py-20 px-6 bg-[#e0e0e0]">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <div className="neumorphic-card inline-block p-8 rounded-full mb-8">
             <ShieldCheck className="w-20 h-20 text-blue-500" />
          </div>
          <h1 className="text-5xl md:text-6xl font-bold text-gray-800 mb-4">
            Security & Compliance
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Your application's data and users are protected by the robust, built-in security features of the base44 platform.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <SecurityCard icon={Lock} title="Secure Auth Flows">
            <p>User authentication is managed entirely by base44, using industry-standard secure protocols (OAuth 2.0). You don't need to build or maintain login pages, password storage, or session management.</p>
            <p>This eliminates common vulnerabilities associated with custom authentication systems.</p>
          </SecurityCard>

          <SecurityCard icon={Database} title="Data Storage & Encryption">
            <p>All application data is stored in a secure, managed database. Data is encrypted both in transit (using TLS) and at rest.</p>
            <p>The platform handles database provisioning, scaling, and security patching, so you can focus on your app's features.</p>
          </SecurityCard>

          <SecurityCard icon={Users} title="Access Controls">
            <p>base44 has built-in role-based access control (Admin, User). You can easily control who sees what data by filtering records based on the current user's role or ID.</p>
            <p>This ensures that users can only access the data they are permitted to see, a critical component for multi-user applications.</p>
          </SecurityCard>

          <SecurityCard icon={ShieldCheck} title="Compliance Requirements">
            <p>The platform provides the foundation for building compliant applications (e.g., GDPR, CCPA). Since user data is centralized, handling data access, export, and deletion requests is straightforward through the platform's data management tools.</p>
             <p>You can easily add privacy policies and terms of service to your app.</p>
          </SecurityCard>

          <SecurityCard icon={Code} title="Code & Application Security">
            <p>Your app's code runs in a sandboxed environment. The use of modern frameworks like React helps prevent common web vulnerabilities like Cross-Site Scripting (XSS).</p>
            <p>The platform manages infrastructure security, protecting against threats like DDoS attacks and unauthorized network access.</p>
          </SecurityCard>
          
          <SecurityCard icon={Globe} title="Handling Edge Cases">
            <p>The base44 platform is built to handle high traffic and demanding workloads. It automatically scales to meet user demand.</p>
            <p>The frontend framework and UI components are designed to be responsive and cross-browser compatible, ensuring a consistent experience for all users.</p>
          </SecurityCard>
        </div>
      </div>
    </div>
  );
}