import { useState, useEffect } from 'react';
import { AuditEvent } from '@/entities/AuditEvent';
import { Loader2 } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { format } from 'date-fns';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export default function AnalyticsDashboard() {
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [timeframe, setTimeframe] = useState('7'); // days

    useEffect(() => {
        const fetchEvents = async () => {
            setLoading(true);
            try {
                // NOTE: In a real app with many events, you'd filter by date in the query.
                // For now, we fetch all and filter client-side.
                const allEvents = await AuditEvent.list('-created_date', 500);
                setEvents(allEvents);
            } catch (error) {
                console.error("Failed to fetch audit events:", error);
            }
            setLoading(false);
        };
        fetchEvents();
    }, []);

    const filteredEvents = events.filter(event => {
        const eventDate = new Date(event.created_date);
        const cutoffDate = new Date();
        cutoffDate.setDate(cutoffDate.getDate() - parseInt(timeframe));
        return eventDate > cutoffDate;
    });

    const eventsByDay = filteredEvents.reduce((acc, event) => {
        const day = format(new Date(event.created_date), 'yyyy-MM-dd');
        if (!acc[day]) acc[day] = { name: day, count: 0 };
        acc[day].count++;
        return acc;
    }, {});
    const chartData = Object.values(eventsByDay).sort((a, b) => a.name.localeCompare(b.name));

    const topEvents = filteredEvents.reduce((acc, event) => {
        acc[event.event_name] = (acc[event.event_name] || 0) + 1;
        return acc;
    }, {});
    const topEventsData = Object.entries(topEvents).sort((a, b) => b[1] - a[1]).slice(0, 5);
    
    const totalUsers = new Set(filteredEvents.map(e => e.user_email)).size;

    if (loading) {
        return <div className="flex justify-center items-center h-64"><Loader2 className="w-8 h-8 animate-spin text-blue-500" /></div>;
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-gray-800">Usage Analytics</h2>
                <Select onValueChange={setTimeframe} defaultValue={timeframe}>
                    <SelectTrigger className="w-[180px] neumorphic-input">
                        <SelectValue placeholder="Timeframe" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="1">Last 24 hours</SelectItem>
                        <SelectItem value="7">Last 7 days</SelectItem>
                        <SelectItem value="30">Last 30 days</SelectItem>
                    </SelectContent>
                </Select>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
                <Card className="neumorphic-feature-card"><CardHeader><CardTitle>Total Events</CardTitle></CardHeader><CardContent><p className="text-3xl font-bold">{filteredEvents.length}</p></CardContent></Card>
                <Card className="neumorphic-feature-card"><CardHeader><CardTitle>Active Users</CardTitle></CardHeader><CardContent><p className="text-3xl font-bold">{totalUsers}</p></CardContent></Card>
                 <Card className="neumorphic-feature-card"><CardHeader><CardTitle>Top Event</CardTitle></CardHeader><CardContent><p className="text-3xl font-bold">{topEventsData[0]?.[0] || 'N/A'}</p></CardContent></Card>
            </div>
            
            <Card className="neumorphic-card p-4">
                <CardHeader><CardTitle>Events per Day</CardTitle></CardHeader>
                <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={chartData}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="name" />
                            <YAxis />
                            <Tooltip />
                            <Legend />
                            <Bar dataKey="count" fill="#38B6FF" />
                        </BarChart>
                    </ResponsiveContainer>
                </CardContent>
            </Card>

             <Card className="neumorphic-card p-4">
                <CardHeader><CardTitle>Recent Events</CardTitle></CardHeader>
                <CardContent>
                    <div className="space-y-2">
                        {filteredEvents.slice(0, 10).map(event => (
                            <div key={event.id} className="text-sm p-2 neumorphic-feature-card rounded-lg">
                                <strong>{event.event_name}</strong> by {event.user_email} at {format(new Date(event.created_date), 'Pp')}
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}