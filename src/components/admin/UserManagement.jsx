import { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Loader2, UserPlus, Pencil, Trash2, X, Check, Search } from 'lucide-react';

export default function UserManagement() {
    const [inviteEmail, setInviteEmail] = useState('');
    const [inviteRole, setInviteRole] = useState('user');
    const [editingUserId, setEditingUserId] = useState(null);
    const [editRole, setEditRole] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const [deleteConfirmId, setDeleteConfirmId] = useState(null);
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

    const updateRoleMutation = useMutation({
        mutationFn: async ({ userId, role }) => {
            await base44.entities.User.update(userId, { role });
        },
        onSuccess: () => {
            setEditingUserId(null);
            queryClient.invalidateQueries({ queryKey: ['allUsers'] });
        },
        onError: (error) => {
            alert(`Failed to update role: ${error.message}`);
        }
    });

    const deleteUserMutation = useMutation({
        mutationFn: async (userId) => {
            await base44.entities.User.delete(userId);
        },
        onSuccess: () => {
            setDeleteConfirmId(null);
            queryClient.invalidateQueries({ queryKey: ['allUsers'] });
        },
        onError: (error) => {
            alert(`Failed to delete user: ${error.message}`);
        }
    });

    const filteredUsers = users.filter(u => {
        if (!searchQuery) return true;
        const q = searchQuery.toLowerCase();
        return (u.full_name || '').toLowerCase().includes(q) || (u.email || '').toLowerCase().includes(q);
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
                    Invite New User
                </h3>
                <div className="flex flex-col sm:flex-row gap-3">
                    <Input
                        placeholder="email@example.com"
                        type="email"
                        value={inviteEmail}
                        onChange={(e) => setInviteEmail(e.target.value)}
                        className="flex-1"
                    />
                    <select
                        value={inviteRole}
                        onChange={(e) => setInviteRole(e.target.value)}
                        className="neumorphic-input p-2 border-none rounded-xl"
                    >
                        <option value="user">User</option>
                        <option value="admin">Admin</option>
                    </select>
                    <Button
                        onClick={() => inviteUserMutation.mutate()}
                        disabled={!inviteEmail || inviteUserMutation.isPending}
                        className="neumorphic-button bg-blue-500 text-white"
                    >
                        {inviteUserMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <UserPlus className="w-4 h-4" />}
                        <span className="ml-2">{inviteUserMutation.isPending ? 'Inviting...' : 'Invite'}</span>
                    </Button>
                </div>
                <p className="text-xs text-gray-600 mt-2">
                    The user will receive an email invitation to join the app.
                </p>
            </div>

            {/* Search & User List */}
            <div className="mb-4">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <Input
                        placeholder="Search users by name or email..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10"
                    />
                </div>
            </div>

            <div className="space-y-3">
                <h3 className="font-semibold text-gray-800">All Users ({filteredUsers.length})</h3>
                {filteredUsers.map(u => (
                    <div key={u.id} className="neumorphic-feature-card p-4 rounded-xl flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
                        <div className="flex-1 min-w-0">
                            <p className="font-semibold text-gray-800 truncate">{u.full_name || 'No name'}</p>
                            <p className="text-sm text-gray-600 truncate">{u.email}</p>
                        </div>

                        <div className="flex items-center gap-2 flex-shrink-0">
                            {editingUserId === u.id ? (
                                <>
                                    <select
                                        value={editRole}
                                        onChange={(e) => setEditRole(e.target.value)}
                                        className="neumorphic-input p-1.5 text-sm border-none rounded-lg"
                                    >
                                        <option value="user">User</option>
                                        <option value="admin">Admin</option>
                                    </select>
                                    <Button
                                        size="icon"
                                        className="neumorphic-button bg-green-500 text-white h-8 w-8"
                                        disabled={updateRoleMutation.isPending}
                                        onClick={() => updateRoleMutation.mutate({ userId: u.id, role: editRole })}
                                    >
                                        {updateRoleMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                                    </Button>
                                    <Button
                                        size="icon"
                                        className="neumorphic-button-secondary h-8 w-8"
                                        onClick={() => setEditingUserId(null)}
                                    >
                                        <X className="w-4 h-4" />
                                    </Button>
                                </>
                            ) : deleteConfirmId === u.id ? (
                                <>
                                    <span className="text-sm text-red-600 font-medium">Delete?</span>
                                    <Button
                                        size="icon"
                                        className="bg-red-500 text-white h-8 w-8 rounded-lg"
                                        disabled={deleteUserMutation.isPending}
                                        onClick={() => deleteUserMutation.mutate(u.id)}
                                    >
                                        {deleteUserMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                                    </Button>
                                    <Button
                                        size="icon"
                                        className="neumorphic-button-secondary h-8 w-8"
                                        onClick={() => setDeleteConfirmId(null)}
                                    >
                                        <X className="w-4 h-4" />
                                    </Button>
                                </>
                            ) : (
                                <>
                                    <Badge className={u.role === 'admin' ? 'bg-red-500 text-white' : 'bg-gray-500 text-white'}>
                                        {u.role}
                                    </Badge>
                                    <Button
                                        size="icon"
                                        className="neumorphic-button-secondary h-8 w-8"
                                        onClick={() => { setEditingUserId(u.id); setEditRole(u.role || 'user'); }}
                                        title="Edit role"
                                    >
                                        <Pencil className="w-4 h-4" />
                                    </Button>
                                    <Button
                                        size="icon"
                                        className="neumorphic-button-secondary h-8 w-8 text-red-500"
                                        onClick={() => setDeleteConfirmId(u.id)}
                                        title="Delete user"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </Button>
                                </>
                            )}
                        </div>
                    </div>
                ))}
                {filteredUsers.length === 0 && (
                    <p className="text-gray-500 text-center py-8">No users found.</p>
                )}
            </div>
        </div>
    );
}