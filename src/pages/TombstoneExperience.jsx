import { useState, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, ArrowRight, Play, Pause, Volume2, MapPin, Camera, Utensils } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { base44 } from '@/api/base44Client';

export default function TombstoneExperiencePage() {
    const [currentStopIndex, setCurrentStopIndex] = useState(0);
    const [isPlaying, setIsPlaying] = useState(false);
    const [user, setUser] = useState(null);
    const [hasFoodPack, setHasFoodPack] = useState(false);
    const [stops, setStops] = useState([]);
    const [pois, setPois] = useState([]);
    const synth = useRef(null);
    const location = useLocation();

    const loop = new URLSearchParams(location.search).get('loop') || 'eastside';
    const tourStops = stops.filter(s => (s.data?.loop || s.loop)?.toLowerCase().includes(loop)).sort((a,b) => (a.data?.order || a.order) - (b.data?.order || b.order)).map(s => s.data || s);
    const currentStop = tourStops[currentStopIndex];
    console.log('Current stop:', currentStop);
    console.log('Current stop image URL:', currentStop?.then_image_url);
    const nearbyPois = currentStop ? pois.filter(p => (p.data?.near_stop_id || p.near_stop_id) === currentStop.stop_id).map(p => p.data || p) : [];

    useEffect(() => {
        synth.current = window.speechSynthesis;
        const fetchData = async () => {
            try {
                const currentUser = await base44.auth.me();
                setUser(currentUser);
                setHasFoodPack((currentUser.unlocked_packs || []).includes('tombstone_food_photo_pack'));
            } catch (error) { console.log("User not logged in"); }

            const allStops = await base44.entities.TombstoneStop.list();
            const allPois = await base44.entities.TombstonePOI.list();
            console.log('EXPERIENCE - RAW stops:', allStops);
            console.log('EXPERIENCE - First stop:', allStops[0]);
            setStops(allStops);
            setPois(allPois);

            if (user) {
                await base44.entities.AuditEvent.create({
                    event_name: 'route_start',
                    user_email: user.email,
                    properties: { loop: loop }
                });
            }
        };
        fetchData();

        return () => {
            if (synth.current?.speaking) synth.current.cancel();
        };
    }, [loop, user]); // Added user to dependencies to ensure AuditEvent fires if user state changes after initial fetch

    const handleNextStop = () => {
        if (currentStopIndex < tourStops.length - 1) {
            if (synth.current?.speaking) synth.current.cancel();
            setIsPlaying(false);
            setCurrentStopIndex(currentStopIndex + 1);
        }
    };

    const handlePrevStop = () => {
        if (currentStopIndex > 0) {
            if (synth.current?.speaking) synth.current.cancel();
            setIsPlaying(false);
            setCurrentStopIndex(currentStopIndex - 1);
        }
    };

    const toggleAudio = () => {
        if (!synth.current || !currentStop) return;

        if (synth.current.speaking) {
            synth.current.cancel();
            setIsPlaying(false);
            return;
        }

        const utterance = new SpeechSynthesisUtterance(currentStop.audio_text);
        utterance.onend = () => setIsPlaying(false);
        synth.current.speak(utterance);
        setIsPlaying(true);
         if (user) {
            base44.entities.AuditEvent.create({
                event_name: 'audio_play',
                user_email: user.email,
                properties: { stop_id: currentStop.stop_id }
            });
        }
    };
    
    if (!currentStop) {
        return <div className="min-h-screen bg-[#e0e0e0] flex items-center justify-center">Loading tour...</div>;
    }

    return (
        <div className="min-h-screen bg-[#e0e0e0] p-4">
            <div className="max-w-4xl mx-auto">
                {/* Header */}
                <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-4">
                        <Link to={createPageUrl('TombstoneTour')}>
                            <Button className="neumorphic-button-secondary bg-[#e0e0e0] text-gray-700 rounded-xl px-4 py-2">
                                <ArrowLeft className="w-4 h-4" />
                            </Button>
                        </Link>
                        <div>
                            <h1 className="text-2xl font-bold text-gray-800">Tombstone Tour</h1>
                            <div className="flex items-center gap-2">
                                <Badge className="bg-gray-700 text-white px-2 py-1 rounded-full text-xs">
                                    {loop === 'eastside' ? 'Eastside' : 'West/South'} Loop
                                </Badge>
                                <span className="text-gray-500 text-sm">
                                    Stop {currentStopIndex + 1} of {tourStops.length}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Main Content */}
                <div className="grid lg:grid-cols-5 gap-6">
                    <div className="lg:col-span-3">
                        <div className="neumorphic-card p-6 rounded-2xl">
                            {currentStop.then_image_url ? (
                                <img 
                                    src={currentStop.then_image_url} 
                                    alt={currentStop.title}
                                    className="w-full h-64 object-cover rounded-xl mb-4"
                                    onError={(e) => console.error('Image load error:', currentStop.then_image_url)}
                                />
                            ) : (
                                <div className="w-full h-64 bg-gray-200 rounded-xl mb-4 flex items-center justify-center text-gray-500">
                                    <div className="text-center">
                                        <p>No image available</p>
                                        <p className="text-xs mt-2">Stop ID: {currentStop.stop_id}</p>
                                    </div>
                                </div>
                            )}
                             <div className="neumorphic-card-inset p-4 rounded-xl mb-4">
                                <h2 className="text-2xl font-bold text-gray-800 mb-2 flex items-center gap-2"><MapPin className="w-5 h-5 text-blue-500"/> {currentStop.title}</h2>
                                <p className="text-gray-700 leading-relaxed">{currentStop.audio_text}</p>
                            </div>
                            <Button
                                onClick={toggleAudio}
                                className="w-full neumorphic-button bg-green-500 text-white py-3 rounded-xl hover:bg-green-600 flex items-center justify-center gap-2"
                            >
                                {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
                                {isPlaying ? 'Pause Narration' : 'Play Narration'}
                                <Volume2 className="w-4 h-4" />
                            </Button>
                        </div>
                    </div>
                    <div className="lg:col-span-2">
                        <div className="neumorphic-card p-6 rounded-2xl">
                            <h3 className="font-bold text-lg text-gray-800 mb-4">While you're here...</h3>
                             {!hasFoodPack && <p className="text-xs text-center text-gray-500 mb-2">Unlock details with the Food & Photo Pack.</p>}
                            <div className="space-y-3">
                                {nearbyPois.map(poi => (
                                    <div key={poi.poi_id} className={`neumorphic-feature-card p-3 rounded-lg ${!hasFoodPack ? 'opacity-60' : ''}`}>
                                        <div className="flex items-center gap-3">
                                            <div className="neumorphic-icon-container w-8 h-8 flex-shrink-0 rounded-full flex items-center justify-center">
                                                {poi.category.includes('Eat') ? <Utensils className="w-4 h-4 text-red-500"/> : <Camera className="w-4 h-4 text-purple-500" />}
                                            </div>
                                            <div>
                                                <h5 className="font-semibold text-sm">{poi.name}</h5>
                                                {hasFoodPack && <p className="text-xs text-gray-500">{poi.notes}</p>}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                                {nearbyPois.length === 0 && <p className="text-sm text-gray-500 text-center">No specific detours at this stop.</p>}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Navigation */}
                <div className="flex justify-between items-center mt-8">
                    <Button
                        onClick={handlePrevStop}
                        disabled={currentStopIndex === 0}
                        className="neumorphic-button-secondary bg-[#e0e0e0] text-gray-700 px-6 py-3 rounded-xl disabled:opacity-50"
                    >
                        <ArrowLeft className="w-4 h-4 mr-2" />
                        Previous Stop
                    </Button>

                    {currentStopIndex === tourStops.length - 1 ? (
                        <Link to={createPageUrl(`TourComplete?tour_id=tombstone_tour_${loop}`)}>
                            <Button className="neumorphic-button bg-gradient-to-r from-purple-500 to-pink-500 text-white px-8 py-3 rounded-xl hover:from-purple-600 hover:to-pink-600">
                                Complete Tour & Rate
                                <ArrowRight className="w-4 h-4 ml-2" />
                            </Button>
                        </Link>
                    ) : (
                        <Button
                            onClick={handleNextStop}
                            className="neumorphic-button bg-blue-500 text-white px-6 py-3 rounded-xl hover:bg-blue-600"
                        >
                            Next Stop
                            <ArrowRight className="w-4 h-4 ml-2" />
                        </Button>
                    )}
                </div>
            </div>
        </div>
    );
}