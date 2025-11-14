import { useState, useEffect } from 'react';
import { User } from '@/entities/User';
import { Switch } from '@/components/ui/switch';
import { Loader2 } from 'lucide-react';

export default function UserManagement() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchUsers = async () => {
            try {
                const userList = await User.list();
                setUsers(userList);
            } catch (error) {
                console.error("Failed to fetch users:", error);
            }
            setLoading(false);
        };
        fetchUsers();
    }, []);

    const handleToggleQAAccess = async (user, newStatus) => {
        try {
            await User.update(user.id, { show_qa_runbook: newStatus });
            setUsers(users.map(u => u.id === user.id ? { ...u, show_qa_runbook: newStatus } : u));
        } catch (error) {
            console.error("Failed to update user:", error);
        }
    };

    if (loading) {
        return <div className="flex justify-center items-center h-64"><Loader2 className="w-8 h-8 animate-spin text-blue-500" /></div>;
    }

    return (
        <div className="neumorphic-card p-6 rounded-2xl">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">User Management</h2>
            <div className="space-y-4">
                {users.map(user => (
                    <div key={user.id} className="neumorphic-feature-card p-4 rounded-xl flex justify-between items-center">
                        <div>
                            <p className="font-semibold text-gray-800">{user.full_name}</p>
                            <p className="text-sm text-gray-600">{user.email}</p>
                            <p className="text-xs text-gray-500 mt-1">Role: <span className="font-medium">{user.role}</span></p>
                        </div>
                        <div className="flex items-center gap-4">
                            <label className="text-sm font-medium">QA Runbook Access</label>
                            <Switch
                                checked={user.show_qa_runbook || false}
                                onCheckedChange={(checked) => handleToggleQAAccess(user, checked)}
                            />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}