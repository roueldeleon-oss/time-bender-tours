import { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Loader2, UserPlus } from 'lucide-react';

export default function UserManagement() {
    const [inviteEmail, setInviteEmail] = useState('');
    const [inviteRole, setInviteRole] = useState('tester');
    const queryClient = useQueryClient();

    const { data: users = [], isLoading } = useQuery({
        queryKey: ['allUsers'],
        queryFn: () => base44.entities.User.list(),
        initialData: []
    });

    const inviteUserMutation = useMutation({
        mutationFn: async () => {
            await base44.users.inviteUser(inviteEmail, inviteRole);
        },
        onSuccess: () => {
            alert(`Invited ${inviteEmail} as ${inviteRole}. They will receive an email to join.`);
            setInviteEmail('');
            queryClient.invalidateQueries({ queryKey: ['allUsers'] });
        },
        onError: (error) => {
            alert(`Failed to invite user: ${error.message}`);
        }
    });

    if (isLoading) {
        return <div className="flex justify-center items-center h-64"><Loader2 className="w-8 h-8 animate-spin text-blue-500" /></div>;
    }

    return (
        <div className="neumorphic-card p-6 rounded-2xl">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">User Management</h2>
            
            {/* Invite User Section */}
            <div className="neumorphic-feature-card p-4 rounded-xl mb-6">
                <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                    <UserPlus className="w-5 h-5" />
                    Invite User (Tester or Admin)
                </h3>
                <div className="flex gap-3">
                    <Input
                        placeholder="email@example.com"
                        value={inviteEmail}
                        onChange={(e) => setInviteEmail(e.target.value)}
                        className="flex-1"
                    />
                    <select
                        value={inviteRole}
                        onChange={(e) => setInviteRole(e.target.value)}
                        className="neumorphic-input p-2 border-none"
                    >
                        <option value="tester">Tester</option>
                        <option value="admin">Admin</option>
                        <option value="user">User</option>
                    </select>
                    <Button
                        onClick={() => inviteUserMutation.mutate()}
                        disabled={!inviteEmail || inviteUserMutation.isPending}
                        className="neumorphic-button bg-blue-500 text-white"
                    >
                        {inviteUserMutation.isPending ? 'Inviting...' : 'Invite'}
                    </Button>
                </div>
                <p className="text-xs text-gray-600 mt-2">
                    Testers can access QA Runbooks and submit test results. Admins have full access.
                </p>
            </div>

            {/* User List */}
            <div className="space-y-4">
                <h3 className="font-semibold text-gray-800">All Users ({users.length})</h3>
                {users.map(user => (
                    <div key={user.id} className="neumorphic-feature-card p-4 rounded-xl flex justify-between items-center">
                        <div>
                            <p className="font-semibold text-gray-800">{user.full_name}</p>
                            <p className="text-sm text-gray-600">{user.email}</p>
                        </div>
                        <Badge className={
                            user.role === 'admin' ? 'bg-red-500' : 
                            user.role === 'tester' ? 'bg-blue-500' : 
                            'bg-gray-500'
                        }>
                            {user.role}
                        </Badge>
                    </div>
                ))}
            </div>
        </div>
    );
}