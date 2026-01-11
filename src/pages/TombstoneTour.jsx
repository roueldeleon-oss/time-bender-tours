import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Play, MapPin, Camera, Utensils, Lock, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { base44 } from '@/api/base44Client';
import FoodPhotoPaywall from '../components/tours/FoodPhotoPaywall';

console.log('🔵 TombstoneTour.js FILE IS LOADING');

const tourModes = {
    walk: { label: 'Walk', time: '2-3 hrs', icon: '🚶‍♂️' },
    bike: { label: 'Bike/Scoot', time: '1-1.5 hrs', icon: '🚴‍♂️' },
    marta: { label: 'MARTA', time: '1.5-2 hrs', icon: '🚇' },
    drive: { label: 'Drive', time: '1-1.5 hrs', icon: '🚗' },
};

const loops = {
    eastside: { name: 'Eastside Heritage', description: 'The King Center, Oakland Cemetery, Decatur Cemetery.', duration: '2-3 hours' },
    'west/south': { name: 'West/South Legacy', description: 'South-View, Westview, and Sylvester Cemeteries.', duration: '2-3 hours' },
};

export default function TombstoneTourPage() {
    console.log('TombstoneTourPage RENDERING');
    const [selectedLoop, setSelectedLoop] = useState('eastside');
    const [user, setUser] = useState(null);
    const [hasFoodPack, setHasFoodPack] = useState(false);
    const [showPaywall, setShowPaywall] = useState(false);
    const [stops, setStops] = useState([]);
    const [pois, setPois] = useState([]);
    
    console.log('Current stops state:', stops.length, stops);

    useEffect(() => {
        console.log('useEffect RUNNING');
        const fetchData = async () => {
            console.log('fetchData starting...');
            try {
                const currentUser = await base44.auth.me();
                console.log('Got user:', currentUser);
                setUser(currentUser);
                const unlocked = currentUser.unlocked_packs || [];
                setHasFoodPack(unlocked.includes('tombstone_food_photo_pack'));
                await base44.entities.AuditEvent.create({ event_name: 'view_tour_overview', user_email: currentUser.email, properties: { tour_id: 'tombstone' } });
            } catch (error) {
                console.log("User not logged in", error);
            }
            // Fetch stops and POIs
            console.log('About to fetch stops...');
            const allStops = await base44.entities.TombstoneStop.list();
            console.log('GOT STOPS:', allStops);
            const allPois = await base44.entities.TombstonePOI.list();
            console.log('GOT POIS:', allPois);
            setStops(allStops);
            setPois(allPois);
            console.log('State updated');
        };
        fetchData().catch(err => console.error('fetchData error:', err));
    }, []);

    const handleUnlock = () => {
        setHasFoodPack(true);
    };
    
    const handlePaywallOpen = () => {
        base44.entities.AuditEvent.create({ event_name: 'view_paywall', user_email: user?.email, properties: { sku: 'tombstone_food_photo_pack', source: 'tour_overview' } });
        setShowPaywall(true);
    }

    const handleStartTour = () => {
        base44.entities.AuditEvent.create({ event_name: 'start_tour', user_email: user?.email, properties: { tour_id: 'tombstone', loop: selectedLoop } });
    };

    const loopStops = stops.filter(s => (s.data?.loop || s.loop)?.toLowerCase().includes(selectedLoop));
    const loopPois = pois.filter(p => (p.data?.loop || p.loop)?.toLowerCase().includes(selectedLoop));
    
    console.log('loopStops:', loopStops.length, loopStops);

    return (
        <div className="min-h-screen bg-[#e0e0e0] p-4">
            <div className="max-w-4xl mx-auto">
                <FoodPhotoPaywall open={showPaywall} onOpenChange={setShowPaywall} onUnlock={handleUnlock} />

                {/* Header */}
                <div className="flex items-center gap-4 mb-6">
                    <Link to={createPageUrl('ToursDiscovery')}>
                        <Button className="neumorphic-button-secondary bg-[#e0e0e0] text-gray-700 rounded-xl px-4 py-2">
                            <ArrowLeft className="w-4 h-4" />
                        </Button>
                    </Link>
                    <div>
                        <h1 className="text-3xl font-bold text-gray-800">Atlanta 'Tombstone' Tour</h1>
                        <p className="text-gray-600">Two loops through Atlanta’s most storied resting places.</p>
                    </div>
                </div>

                {/* Tour Overview */}
                <div className="neumorphic-card p-8 rounded-2xl mb-8">
                    <p className="text-center text-gray-700 mb-6">A premium, self-guided tour highlighting Atlanta’s most compelling memorials and cemeteries, with respectful storytelling and optional Food & Photo detours.</p>
                     <div className="text-center mb-6 neumorphic-badge p-4 rounded-xl">
                        <h3 className="font-bold text-gray-800 flex items-center justify-center gap-2">💡 Etiquette Reminder</h3>
                        <p className="text-sm text-gray-600 mt-2">Please be respectful—stay on paths, keep voices low, and visit during daylight hours.</p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {Object.entries(loops).map(([key, loopData]) => (
                            <button
                                key={key}
                                onClick={() => setSelectedLoop(key)}
                                className={`neumorphic-button-secondary p-4 rounded-xl text-left ${selectedLoop === key ? 'ring-2 ring-blue-400' : ''}`}
                            >
                                <h3 className="font-bold text-lg">{loopData.name} Loop</h3>
                                <p className="text-sm text-gray-600">{loopData.description}</p>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Stops & Detours */}
                <div className="grid md:grid-cols-2 gap-8">
                    {/* Stops */}
                    <div>
                        <h3 className="text-2xl font-bold text-gray-800 mb-4">{loops[selectedLoop].name} Stops ({loopStops.length})</h3>
                        <div className="space-y-4">
                            {loopStops.sort((a,b) => (a.data?.order || a.order) - (b.data?.order || b.order)).map(stop => {
                                const stopData = stop.data || stop;
                                return (
                                <div key={stopData.stop_id} className="neumorphic-feature-card rounded-xl overflow-hidden">
                                    {stopData.then_image_url ? (
                                        <img 
                                            src={stopData.then_image_url} 
                                            alt={stopData.title}
                                            className="w-full h-40 object-cover"
                                            onError={(e) => console.error('Image failed to load:', stopData.then_image_url)}
                                        />
                                    ) : (
                                        <div className="w-full h-40 bg-gray-200 flex items-center justify-center text-xs text-gray-500">
                                            No image URL
                                        </div>
                                    )}
                                    <div className="p-4 flex items-center gap-4">
                                        <div className="neumorphic-icon-container w-10 h-10 flex-shrink-0 rounded-full flex items-center justify-center"><MapPin className="w-5 h-5 text-blue-500" /></div>
                                        <div>
                                            <h4 className="font-semibold">{stopData.title}</h4>
                                            <p className="text-xs text-gray-500">{stopData.stop_type}</p>
                                        </div>
                                    </div>
                                </div>
                            )})}
                        </div>
                    </div>

                    {/* Detours */}
                    <div>
                        <h3 className="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                           {hasFoodPack ? <Sparkles className="w-5 h-5 text-yellow-500"/> : <Lock className="w-5 h-5 text-gray-400"/>}
                           Food & Photo Detours
                        </h3>
                        <div className={`space-y-4 ${!hasFoodPack ? 'relative' : ''}`}>
                            {!hasFoodPack && (
                                <div className="absolute inset-0 bg-white/50 backdrop-blur-sm rounded-xl z-10 flex items-center justify-center p-4">
                                    <Button onClick={handlePaywallOpen} className="neumorphic-button bg-blue-500 text-white">Unlock Detours</Button>
                                </div>
                            )}
                            {loopPois.slice(0, 4).map(poi => {
                                const poiData = poi.data || poi;
                                return (
                                <div key={poiData.poi_id} className="neumorphic-feature-card p-4 rounded-xl flex items-center gap-4">
                                    <div className="neumorphic-icon-container w-10 h-10 flex-shrink-0 rounded-full flex items-center justify-center">
                                        {poiData.category.includes('Eat') ? <Utensils className="w-5 h-5 text-red-500"/> : <Camera className="w-5 h-5 text-purple-500" />}
                                    </div>
                                    <div>
                                        <h4 className="font-semibold">{poiData.name}</h4>
                                        <p className="text-xs text-gray-500">{poiData.notes}</p>
                                    </div>
                                </div>
                            )})}
                            <div className="text-center text-sm text-gray-500 pt-2">...and {loopPois.length - 4} more</div>
                        </div>
                    </div>
                </div>

                {/* Start Button */}
                <div className="text-center mt-12">
                    <Link to={createPageUrl(`TombstoneExperience?loop=${selectedLoop}`)}>
                        <Button 
                            onClick={handleStartTour}
                            className="neumorphic-button bg-gradient-to-r from-purple-500 to-pink-500 text-white px-8 py-4 rounded-2xl text-lg font-bold hover:from-purple-600 hover:to-pink-600 transition-all duration-300 flex items-center gap-3 mx-auto"
                        >
                            <Play className="w-6 h-6" />
                            Start {loops[selectedLoop].name}
                        </Button>
                    </Link>
                    <p className="text-sm text-gray-500 mt-4">
                        Estimated time: <strong>{loops[selectedLoop].duration}</strong>
                    </p>
                </div>
            </div>
        </div>
    );
}