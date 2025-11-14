
import { Badge } from '@/components/ui/badge';
import { CheckCircle, AlertTriangle } from 'lucide-react';

export default function SecurityAuditCard({ icon: Icon, title, status, recommendations, children }) {
  const statusConfig = {
    compliant: {
      color: 'bg-green-100 text-green-700',
      icon: <CheckCircle className="w-4 h-4" />,
      text: 'Compliant'
    },
    attention: {
      color: 'bg-yellow-100 text-yellow-700',
      icon: <AlertTriangle className="w-4 h-4" />,
      text: 'Needs Attention'
    }
  };

  const currentStatus = statusConfig[status];

  return (
    <div className="neumorphic-card relative p-8 rounded-2xl">
      <Badge className={`${currentStatus.color} absolute top-6 right-6 px-3 py-1 rounded-full text-xs font-medium flex items-center gap-1`}>
        {currentStatus.icon}
        <span>{currentStatus.text}</span>
      </Badge>
      
      <div className="flex items-center gap-4 mb-4 pr-32">
        <div className="neumorphic-icon-container w-12 h-12 rounded-full flex items-center justify-center">
          <Icon className="w-6 h-6 text-blue-500" />
        </div>
        <h3 className="text-xl font-semibold text-gray-800">{title}</h3>
      </div>
      
      <div className="text-gray-600 leading-relaxed mb-6 space-y-2">{children}</div>

      <div className="neumorphic-feature-card p-4 rounded-xl">
        <h4 className="font-semibold text-gray-800 mb-3">Recommendations & Status:</h4>
        <ul className="space-y-2 text-sm">
          {recommendations.map((rec, index) => (
            <li key={index} className="flex items-start gap-2 text-gray-700">
              <CheckCircle className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
              <span>{rec}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
