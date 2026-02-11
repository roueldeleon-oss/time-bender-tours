import { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Loader2, UserPlus, Pencil, Trash2, X, Check, Search, FlaskConical, UserCog } from 'lucide-react';

export default function UserManagement() {
    const [inviteEmail, setInviteEmail] = useState('');
    const [inviteRole, setInviteRole] = useState('user');
    const [inviteAsTester, setInviteAsTester] = useState(false);
    const [editingUserId, setEditingUserId] = useState(null);
    const [editRole, setEditRole] = useState('');
    const [editUserType, setEditUserType] = useState('regular');
    const [searchQuery, setSearchQuery] = useState('');
    const [deleteConfirmId, setDeleteConfirmId] = useState(null);
    const [inviteStatus, setInviteStatus] = useState(null);
    const [inviteLoading, setInviteLoading] = useState(false);
    
    // Manual user creation
    const [showManualAdd, setShowManualAdd] = useState(false);
    const [manualEmail, setManualEmail] = useState('');
    const [manualName, setManualName] = useState('');
    const [manualRole, setManualRole] = useState('user');
    const [manualUserType, setManualUserType] = useState('regular');
    const [manualAddLoading, setManualAddLoading] = useState(false);
    const [manualAddStatus, setManualAddStatus] = useState(null);
    
    const queryClient = useQueryClient();

    const { data: users = [], isLoading } = useQuery({
        queryKey: ['allUsers'],
        queryFn: () => base44.entities.User.list(),
        initialData: []
    });

    const handleInvite = async () => {
        if (!inviteEmail) return;
        setInviteLoading(true);
        setInviteStatus(null);
        
        try {
            await base44.users.inviteUser(inviteEmail, inviteRole);
            
            // If tester checkbox is checked, also update the user_type after invite
            if (inviteAsTester) {
                setInviteStatus({ type: 'success', message: `Invited ${inviteEmail} as ${inviteRole}. After they join, manually set them as a tester using the "Make Tester" button.` });
            } else {
                setInviteStatus({ type: 'success', message: `Invited ${inviteEmail} as ${inviteRole}. They will receive an email invitation.` });
            }
            
            setInviteEmail('');
            setInviteAsTester(false);
            queryClient.invalidateQueries({ queryKey: ['allUsers'] });
        } catch (error) {
            setInviteStatus({ type: 'error', message: `Failed to invite: ${error.message}` });
        } finally {
            setInviteLoading(false);
        }
    };

    const handleManualAdd = async () => {
        if (!manualEmail || !manualName) {
            setManualAddStatus({ type: 'error', message: 'Email and name are required.' });
            return;
        }
        
        setManualAddLoading(true);
        setManualAddStatus(null);
        
        try {
            // Create user record directly in the User entity
            const newUser = await base44.entities.User.create({
                email: manualEmail,
                full_name: manualName,
                role: manualRole,
                user_type: manualUserType
            });
            
            setManualAddStatus({ type: 'success', message: `Successfully added ${manualName} (${manualEmail})` });
            setManualEmail('');
            setManualName('');
            setManualRole('user');
            setManualUserType('regular');
            setShowManualAdd(false);
            queryClient.invalidateQueries({ queryKey: ['allUsers'] });
        } catch (error) {
            setManualAddStatus({ type: 'error', message: `Failed to add user: ${error.message}` });
        } finally {
            setManualAddLoading(false);
        }
    };

    const updateUserMutation = useMutation({
        mutationFn: async ({ userId, updates }) => {
            await base44.entities.User.update(userId, updates);
        },
        onSuccess: () => {
            setEditingUserId(null);
            queryClient.invalidateQueries({ queryKey: ['allUsers'] });
        },
        onError: (error) => {
            alert(`Failed to update user: ${error.message}`);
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

    const toggleTester = async (user) => {
        const newType = user.user_type === 'tester' ? 'regular' : 'tester';
        await base44.entities.User.update(user.id, { user_type: newType });
        queryClient.invalidateQueries({ queryKey: ['allUsers'] });
    };

    const filteredUsers = users.filter(u => {
        if (!searchQuery) return true;
        const q = searchQuery.toLowerCase();
        return (u.full_name || '').toLowerCase().includes(q) || (u.email || '').toLowerCase().includes(q);
    });

    const getRoleBadgeClass = (user) => {
        if (user.role === 'admin') return 'bg-red-500 text-white';
        if (user.user_type === 'tester') return 'bg-blue-500 text-white';
        return 'bg-gray-500 text-white';
    };

    const getRoleLabel = (user) => {
        if (user.role === 'admin') return 'admin';
        if (user.user_type === 'tester') return 'tester';
        return 'user';
    };

    if (isLoading) {
        return <div className="flex justify-center items-center h-64"><Loader2 className="w-8 h-8 animate-spin text-blue-500" /></div>;
    }

    return (
        <div className="neumorphic-card p-6 rounded-2xl">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">User Management</h2>
            
            {/* Add User Tabs */}
            <div className="neumorphic-feature-card p-4 rounded-xl mb-6">
                <div className="flex gap-2 mb-4 border-b border-gray-300 pb-2">
                    <button
                        onClick={() => setShowManualAdd(false)}
                        className={`px-4 py-2 rounded-t-lg font-semibold text-sm ${!showManualAdd ? 'bg-blue-100 text-blue-700' : 'text-gray-600'}`}
                    >
                        <UserPlus className="w-4 h-4 inline mr-2" />
                        Invite User (Email)
                    </button>
                    <button
                        onClick={() => setShowManualAdd(true)}
                        className={`px-4 py-2 rounded-t-lg font-semibold text-sm ${showManualAdd ? 'bg-green-100 text-green-700' : 'text-gray-600'}`}
                    >
                        <UserCog className="w-4 h-4 inline mr-2" />
                        Add User Manually
                    </button>
                </div>

                {!showManualAdd ? (
                    /* Invite by Email */
                    <div>
                        <h3 className="font-semibold text-gray-800 mb-4">Invite New User</h3>
                <div className="flex flex-col sm:flex-row gap-3">
                    <Input
                        placeholder="email@example.com"
                        type="email"
                        value={inviteEmail}
                        onChange={(e) => setInviteEmail(e.target.value)}
                        className="flex-1"
                        onKeyDown={(e) => { if (e.key === 'Enter' && inviteEmail) handleInvite(); }}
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
                        type="button"
                        onClick={handleInvite}
                        disabled={!inviteEmail || inviteLoading}
                        className="neumorphic-button bg-blue-500 text-white"
                    >
                        {inviteLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <UserPlus className="w-4 h-4" />}
                        <span className="ml-2">{inviteLoading ? 'Inviting...' : 'Invite'}</span>
                    </Button>
                </div>
                <label className="flex items-center gap-2 mt-3 cursor-pointer">
                    <input
                        type="checkbox"
                        checked={inviteAsTester}
                        onChange={(e) => setInviteAsTester(e.target.checked)}
                        className="rounded"
                    />
                    <FlaskConical className="w-4 h-4 text-blue-500" />
                    <span className="text-sm text-gray-700">Invite as Tester (QA access, all tours & add-ons unlocked)</span>
                </label>
                {inviteStatus && (
                    <div className={`mt-3 p-3 rounded-lg text-sm ${inviteStatus.type === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                        {inviteStatus.message}
                    </div>
                )}
                        <p className="text-xs text-gray-500 mt-2">
                            The user will receive an email invitation to join the app. After they join, use the "Make Tester" button to grant tester access.
                        </p>
                    </div>
                ) : (
                    /* Manual Add */
                    <div>
                        <h3 className="font-semibold text-gray-800 mb-4">Add User Manually</h3>
                        <div className="space-y-3">
                            <Input
                                placeholder="Email address"
                                type="email"
                                value={manualEmail}
                                onChange={(e) => setManualEmail(e.target.value)}
                            />
                            <Input
                                placeholder="Full name"
                                type="text"
                                value={manualName}
                                onChange={(e) => setManualName(e.target.value)}
                            />
                            <div className="flex gap-3">
                                <select
                                    value={manualRole}
                                    onChange={(e) => setManualRole(e.target.value)}
                                    className="neumorphic-input p-2 border-none rounded-xl flex-1"
                                >
                                    <option value="user">User</option>
                                    <option value="admin">Admin</option>
                                </select>
                                <select
                                    value={manualUserType}
                                    onChange={(e) => setManualUserType(e.target.value)}
                                    className="neumorphic-input p-2 border-none rounded-xl flex-1"
                                >
                                    <option value="regular">Regular</option>
                                    <option value="tester">Tester</option>
                                </select>
                            </div>
                            <Button
                                type="button"
                                onClick={handleManualAdd}
                                disabled={!manualEmail || !manualName || manualAddLoading}
                                className="neumorphic-button bg-green-500 text-white w-full"
                            >
                                {manualAddLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <UserCog className="w-4 h-4" />}
                                <span className="ml-2">{manualAddLoading ? 'Adding...' : 'Add User'}</span>
                            </Button>
                        </div>
                        {manualAddStatus && (
                            <div className={`mt-3 p-3 rounded-lg text-sm ${manualAddStatus.type === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                {manualAddStatus.message}
                            </div>
                        )}
                        <p className="text-xs text-gray-500 mt-2">
                            Manually add a user without sending an email invitation. The user will be created immediately with the selected role and type.
                        </p>
                    </div>
                )}
            </div>

            {/* Search */}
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

            {/* User List */}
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
                                    <select
                                        value={editUserType}
                                        onChange={(e) => setEditUserType(e.target.value)}
                                        className="neumorphic-input p-1.5 text-sm border-none rounded-lg"
                                    >
                                        <option value="regular">Regular</option>
                                        <option value="tester">Tester</option>
                                    </select>
                                    <Button
                                        size="icon"
                                        className="neumorphic-button bg-green-500 text-white h-8 w-8"
                                        disabled={updateUserMutation.isPending}
                                        onClick={() => updateUserMutation.mutate({ userId: u.id, updates: { role: editRole, user_type: editUserType } })}
                                    >
                                        {updateUserMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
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
                                    <Badge className={getRoleBadgeClass(u)}>
                                        {getRoleLabel(u)}
                                    </Badge>
                                    {u.role !== 'admin' && (
                                        <Button
                                            size="sm"
                                            className={`h-8 rounded-lg text-xs ${u.user_type === 'tester' ? 'bg-blue-100 text-blue-700' : 'neumorphic-button-secondary'}`}
                                            onClick={() => toggleTester(u)}
                                            title={u.user_type === 'tester' ? 'Remove tester access' : 'Grant tester access'}
                                        >
                                            <FlaskConical className="w-3 h-3 mr-1" />
                                            {u.user_type === 'tester' ? 'Tester ✓' : 'Make Tester'}
                                        </Button>
                                    )}
                                    <Button
                                        size="icon"
                                        className="neumorphic-button-secondary h-8 w-8"
                                        onClick={() => { setEditingUserId(u.id); setEditRole(u.role || 'user'); setEditUserType(u.user_type || 'regular'); }}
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