import React from 'react';
import { ArrowLeft, Shield, Phone, Mail, Clock, AlertTriangle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Button } from '@/components/ui/button';

export default function IncidentResponsePage() {
  return (
    <div className="py-12 px-6 bg-[#e0e0e0]">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center gap-4 mb-8">
          <Link to={createPageUrl('Security')}>
            <Button className="neumorphic-button-secondary bg-[#e0e0e0] text-gray-700 rounded-xl px-4 py-2">
              <ArrowLeft className="w-4 h-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-4xl font-bold text-gray-800">Security Incident Response Plan</h1>
            <p className="text-gray-600 mt-2">Internal documentation for security incident handling</p>
          </div>
        </div>

        <div className="space-y-8">

          {/* Contact Information */}
          <div className="neumorphic-card p-8 rounded-2xl">
            <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-3">
              <Phone className="w-6 h-6 text-red-500" />
              Emergency Contacts
            </h2>
            <div className="grid md:grid-cols-2 gap-6">
              <div className="neumorphic-feature-card p-6 rounded-xl">
                <h3 className="font-semibold text-gray-800 mb-4">Primary Security Contact</h3>
                <div className="space-y-2 text-gray-700">
                  <p><strong>Role:</strong> Technical Lead</p>
                  <p><strong>Email:</strong> security@timebendertours.com</p>
                  <p><strong>Phone:</strong> [To be configured]</p>
                  <p><strong>Response Time:</strong> Within 2 hours</p>
                </div>
              </div>
              <div className="neumorphic-feature-card p-6 rounded-xl">
                <h3 className="font-semibold text-gray-800 mb-4">Platform Support</h3>
                <div className="space-y-2 text-gray-700">
                  <p><strong>Provider:</strong> base44 Platform</p>
                  <p><strong>Support:</strong> Via platform dashboard</p>
                  <p><strong>Emergency:</strong> Platform escalation system</p>
                  <p><strong>Response Time:</strong> 24/7 monitoring</p>
                </div>
              </div>
            </div>
          </div>

          {/* Incident Classification */}
          <div className="neumorphic-card p-8 rounded-2xl">
            <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-3">
              <AlertTriangle className="w-6 h-6 text-yellow-500" />
              Incident Severity Levels
            </h2>
            <div className="space-y-4">
              <div className="neumorphic-feature-card p-6 rounded-xl border-l-4 border-red-500">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                  <h3 className="font-bold text-red-700">CRITICAL (P0)</h3>
                </div>
                <p className="text-gray-700 mb-2"><strong>Examples:</strong> Data breach, unauthorized access to user data, complete service outage</p>
                <p className="text-gray-700"><strong>Response Time:</strong> Immediate (within 1 hour)</p>
                <p className="text-gray-700"><strong>Notification:</strong> All stakeholders, users if data affected</p>
              </div>

              <div className="neumorphic-feature-card p-6 rounded-xl border-l-4 border-orange-500">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-3 h-3 bg-orange-500 rounded-full"></div>
                  <h3 className="font-bold text-orange-700">HIGH (P1)</h3>
                </div>
                <p className="text-gray-700 mb-2"><strong>Examples:</strong> Major feature unavailable, significant performance degradation, potential vulnerability</p>
                <p className="text-gray-700"><strong>Response Time:</strong> Within 4 hours</p>
                <p className="text-gray-700"><strong>Notification:</strong> Technical team, management</p>
              </div>

              <div className="neumorphic-feature-card p-6 rounded-xl border-l-4 border-yellow-500">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                  <h3 className="font-bold text-yellow-700">MEDIUM (P2)</h3>
                </div>
                <p className="text-gray-700 mb-2"><strong>Examples:</strong> Minor feature issues, suspicious activity patterns, non-critical vulnerabilities</p>
                <p className="text-gray-700"><strong>Response Time:</strong> Within 24 hours</p>
                <p className="text-gray-700"><strong>Notification:</strong> Technical team</p>
              </div>

              <div className="neumorphic-feature-card p-6 rounded-xl border-l-4 border-green-500">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                  <h3 className="font-bold text-green-700">LOW (P3)</h3>
                </div>
                <p className="text-gray-700 mb-2"><strong>Examples:</strong> UI bugs, minor performance issues, documentation updates</p>
                <p className="text-gray-700"><strong>Response Time:</strong> Within 72 hours</p>
                <p className="text-gray-700"><strong>Notification:</strong> Development team</p>
              </div>
            </div>
          </div>

          {/* Response Procedures */}
          <div className="neumorphic-card p-8 rounded-2xl">
            <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-3">
              <Clock className="w-6 h-6 text-blue-500" />
              Response Procedures
            </h2>
            
            <div className="space-y-6"> {/* Corrected 'class' to 'className' */}
              <div className="neumorphic-feature-card p-6 rounded-xl">
                <h3 className="font-semibold text-gray-800 mb-4">Immediate Response (0-1 hour)</h3>
                <ol className="list-decimal ml-6 space-y-2 text-gray-700">
                  <li><strong>Assess and contain:</strong> Determine scope and immediately contain the incident</li>
                  <li><strong>Notify team:</strong> Alert primary security contact and technical lead</li>
                  <li><strong>Document:</strong> Begin incident log with timeline and actions taken</li>
                  <li><strong>Platform escalation:</strong> Engage base44 platform support if infrastructure-related</li>
                </ol>
              </div>

              <div className="neumorphic-feature-card p-6 rounded-xl">
                <h3 className="font-semibold text-gray-800 mb-4">Investigation Phase (1-24 hours)</h3>
                <ol className="list-decimal ml-6 space-y-2 text-gray-700">
                  <li><strong>Root cause analysis:</strong> Determine how the incident occurred</li>
                  <li><strong>Impact assessment:</strong> Identify affected users and data</li>
                  <li><strong>Evidence collection:</strong> Gather logs and forensic information</li>
                  <li><strong>Communication plan:</strong> Prepare user communications if needed</li>
                </ol>
              </div>

              <div className="neumorphic-feature-card p-6 rounded-xl">
                <h3 className="font-semibold text-gray-800 mb-4">Resolution & Recovery (24-72 hours)</h3>
                <ol className="list-decimal ml-6 space-y-2 text-gray-700">
                  <li><strong>Implement fix:</strong> Deploy solution and verify effectiveness</li>
                  <li><strong>User notification:</strong> Inform affected users with clear, honest communication</li>
                  <li><strong>Regulatory compliance:</strong> File required breach notifications if applicable</li>
                  <li><strong>Service restoration:</strong> Fully restore affected services</li>
                </ol>
              </div>

              <div className="neumorphic-feature-card p-6 rounded-xl">
                <h3 className="font-semibold text-gray-800 mb-4">Post-Incident (1 week)</h3>
                <ol className="list-decimal ml-6 space-y-2 text-gray-700">
                  <li><strong>Lessons learned:</strong> Conduct post-mortem meeting</li>
                  <li><strong>Process improvement:</strong> Update procedures based on findings</li>
                  <li><strong>Preventive measures:</strong> Implement additional safeguards</li>
                  <li><strong>Documentation:</strong> Complete incident report and archive</li>
                </ol>
              </div>
            </div>
          </div>

          {/* User Communication */}
          <div className="neumorphic-card p-8 rounded-2xl">
            <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-3">
              <Mail className="w-6 h-6 text-green-500" />
              User Communication Guidelines
            </h2>
            
            <div className="neumorphic-feature-card p-6 rounded-xl">
              <h3 className="font-semibold text-gray-800 mb-4">When to Notify Users</h3>
              <ul className="list-disc ml-6 space-y-2 text-gray-700">
                <li>Personal data potentially accessed or breached</li>
                <li>Service outage affecting core functionality (&gt;2 hours)</li>
                <li>Security vulnerability that requires user action</li>
                <li>Changes to privacy policy or terms of service</li>
              </ul>
              
              <h3 className="font-semibold text-gray-800 mb-4 mt-6">Communication Principles</h3>
              <ul className="list-disc ml-6 space-y-2 text-gray-700">
                <li><strong>Transparency:</strong> Be honest about what happened and impact</li>
                <li><strong>Timeliness:</strong> Notify users as soon as impact is understood</li>
                <li><strong>Clarity:</strong> Use plain language, avoid technical jargon</li>
                <li><strong>Action-oriented:</strong> Tell users exactly what they should do</li>
                <li><strong>Follow-up:</strong> Provide updates as situation develops</li>
              </ul>
            </div>
          </div>

          {/* Legal & Compliance */}
          <div className="neumorphic-card p-8 rounded-2xl">
            <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-3">
              <Shield className="w-6 h-6 text-purple-500" />
              Legal & Regulatory Requirements
            </h2>
            
            <div className="grid md:grid-cols-2 gap-6">
              <div className="neumorphic-feature-card p-6 rounded-xl">
                <h3 className="font-semibold text-gray-800 mb-4">GDPR (EU Users)</h3>
                <ul className="list-disc ml-6 space-y-2 text-gray-700 text-sm">
                  <li>Notify supervisory authority within 72 hours</li>
                  <li>Notify affected users "without undue delay"</li>
                  <li>Document the incident and response</li>
                  <li>Assess need for Data Protection Impact Assessment</li>
                </ul>
              </div>
              
              <div className="neumorphic-feature-card p-6 rounded-xl">
                <h3 className="font-semibold text-gray-800 mb-4">CCPA (California Users)</h3>
                <ul className="list-disc ml-6 space-y-2 text-gray-700 text-sm">
                  <li>Notify California Attorney General if required</li>
                  <li>Provide free credit monitoring if applicable</li>
                  <li>Maintain incident documentation</li>
                  <li>Review privacy policy compliance</li>
                </ul>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}