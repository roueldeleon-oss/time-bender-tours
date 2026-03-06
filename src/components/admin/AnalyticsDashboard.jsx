import { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Loader2, BarChart3, Users, TrendingUp, Activity } from 'lucide-react';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { format } from 'date-fns';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import EventFunnelAnalysis from './EventFunnelAnalysis';
import CohortAnalysis from './CohortAnalysis';
import FeatureUsageAnalysis from './FeatureUsageAnalysis';
import UserPathAnalysis from './UserPathAnalysis';
import NPSFeedbackWidget from './NPSFeedbackWidget';
import DataDictionary from './DataDictionary';
import FrictionInsights from './FrictionInsights';
import EventTrackingGuide from './EventTrackingGuide';

export default function AnalyticsDashboard() {
    const [timeframe, setTimeframe] = useState('7'); // days

    const { data: events = [], isLoading } = useQuery({
        queryKey: ['auditEvents'],
        queryFn: () => base44.entities.AuditEvent.list('-created_date', 1000),
        initialData: []
    });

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

    if (isLoading) {
        return <div className="flex justify-center items-center h-64"><Loader2 className="w-8 h-8 animate-spin text-blue-500" /></div>;
    }

    const eventsPerDay = filteredEvents.reduce((acc, event) => {
        const day = format(new Date(event.created_date), 'yyyy-MM-dd');
        if (!acc[day]) acc[day] = 0;
        acc[day]++;
        return acc;
    }, {});

    const dailyActiveUsers = filteredEvents.reduce((acc, event) => {
        const day = format(new Date(event.created_date), 'yyyy-MM-dd');
        if (!acc[day]) acc[day] = new Set();
        acc[day].add(event.user_email);
        return acc;
    }, {});

    const trendData = Object.keys(eventsPerDay).sort().map(date => ({
        date,
        events: eventsPerDay[date],
        activeUsers: dailyActiveUsers[date]?.size || 0
    }));

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-gray-800">Product Analytics Dashboard</h2>
                <Select onValueChange={setTimeframe} defaultValue={timeframe}>
                    <SelectTrigger className="w-[180px] neumorphic-input">
                        <SelectValue placeholder="Timeframe" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="1">Last 24 hours</SelectItem>
                        <SelectItem value="7">Last 7 days</SelectItem>
                        <SelectItem value="30">Last 30 days</SelectItem>
                        <SelectItem value="90">Last 90 days</SelectItem>
                    </SelectContent>
                </Select>
            </div>

            <div className="grid md:grid-cols-4 gap-4">
                <Card className="neumorphic-feature-card">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">Total Events</CardTitle>
                        <Activity className="w-4 h-4 text-indigo-600" />
                    </CardHeader>
                    <CardContent>
                        <p className="text-3xl font-bold">{filteredEvents.length}</p>
                        <p className="text-xs text-gray-600 mt-1">Tracked actions</p>
                    </CardContent>
                </Card>
                <Card className="neumorphic-feature-card">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">Active Users</CardTitle>
                        <Users className="w-4 h-4 text-green-600" />
                    </CardHeader>
                    <CardContent>
                        <p className="text-3xl font-bold">{totalUsers}</p>
                        <p className="text-xs text-gray-600 mt-1">Unique users</p>
                    </CardContent>
                </Card>
                <Card className="neumorphic-feature-card">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">Top Event</CardTitle>
                        <TrendingUp className="w-4 h-4 text-yellow-600" />
                    </CardHeader>
                    <CardContent>
                        <p className="text-xl font-bold">{topEventsData[0]?.[0] || 'N/A'}</p>
                        <p className="text-xs text-gray-600 mt-1">{topEventsData[0]?.[1] || 0} times</p>
                    </CardContent>
                </Card>
                <Card className="neumorphic-feature-card">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">Avg Events/User</CardTitle>
                        <BarChart3 className="w-4 h-4 text-purple-600" />
                    </CardHeader>
                    <CardContent>
                        <p className="text-3xl font-bold">{totalUsers > 0 ? (filteredEvents.length / totalUsers).toFixed(1) : 0}</p>
                        <p className="text-xs text-gray-600 mt-1">Per user</p>
                    </CardContent>
                </Card>
            </div>
            
            <Card className="neumorphic-card p-4">
                <CardHeader><CardTitle>Activity Trends</CardTitle></CardHeader>
                <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                        <LineChart data={trendData}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="date" />
                            <YAxis yAxisId="left" />
                            <YAxis yAxisId="right" orientation="right" />
                            <Tooltip />
                            <Legend />
                            <Line yAxisId="left" type="monotone" dataKey="events" stroke="#6366f1" strokeWidth={2} name="Events" />
                            <Line yAxisId="right" type="monotone" dataKey="activeUsers" stroke="#10b981" strokeWidth={2} name="Active Users" />
                        </LineChart>
                    </ResponsiveContainer>
                </CardContent>
            </Card>

            <Tabs defaultValue="friction" className="w-full">
                <TabsList className="grid w-full grid-cols-8">
                    <TabsTrigger value="friction">Friction & AI</TabsTrigger>
                    <TabsTrigger value="funnel">Funnels</TabsTrigger>
                    <TabsTrigger value="cohorts">Cohorts</TabsTrigger>
                    <TabsTrigger value="features">Features</TabsTrigger>
                    <TabsTrigger value="paths">Paths</TabsTrigger>
                    <TabsTrigger value="feedback">Feedback</TabsTrigger>
                    <TabsTrigger value="dictionary">Data</TabsTrigger>
                    <TabsTrigger value="tracking">Tracking Guide</TabsTrigger>
                </TabsList>

                <TabsContent value="friction">
                    <FrictionInsights events={filteredEvents} timeframe={timeframe} />
                </TabsContent>

                <TabsContent value="funnel">
                    <EventFunnelAnalysis events={filteredEvents} />
                </TabsContent>

                <TabsContent value="cohorts">
                    <CohortAnalysis events={filteredEvents} />
                </TabsContent>

                <TabsContent value="features">
                    <FeatureUsageAnalysis events={filteredEvents} />
                </TabsContent>

                <TabsContent value="paths">
                    <UserPathAnalysis events={filteredEvents} />
                </TabsContent>

                <TabsContent value="feedback">
                    <NPSFeedbackWidget />
                </TabsContent>

                <TabsContent value="dictionary">
                    <DataDictionary events={filteredEvents} />
                </TabsContent>

                <TabsContent value="tracking">
                    <EventTrackingGuide />
                </TabsContent>
            </Tabs>

            <Card className="neumorphic-card p-4">
                <CardHeader><CardTitle>Recent Events</CardTitle></CardHeader>
                <CardContent>
                    <div className="space-y-2 max-h-96 overflow-y-auto">
                        {filteredEvents.slice(0, 20).map(event => (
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