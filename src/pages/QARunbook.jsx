import TestingRunbook from '../components/qa/TestingRunbook';
import { User } from '@/entities/User';
import { useQuery } from '@tanstack/react-query';
import { Loader2 } from 'lucide-react';

export default function QARunbookPage() {
  const { data: user, isLoading } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => User.me(),
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#e0e0e0] flex items-center justify-center">
        <Loader2 className="w-12 h-12 animate-spin text-blue-500" />
      </div>
    );
  }

  if (!user || (!user.show_qa_runbook && user.role !== 'admin')) {
    return (
      <div className="min-h-screen bg-[#e0e0e0] flex items-center justify-center p-6">
        <div className="neumorphic-card p-12 rounded-2xl text-center">
          <h1 className="text-2xl font-bold text-gray-800">Access Denied</h1>
          <p className="text-gray-600 mt-2">You do not have permission to view this page.</p>
        </div>
      </div>
    );
  }

  return <TestingRunbook />;
}