import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Play, MapPin, Clock, Route, Star, Lock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { base44 } from '@/api/base44Client';
import CheckoutButton from '../components/checkout/CheckoutButton';

export default function TransformationAtlantaPage() {
    const [selectedMode, setSelectedMode] = useState('walk');
    const [selectedCluster, setSelectedCluster] = useState('both');
    const [user, setUser] = useState(null);
    const [hasAccess, setHasAccess] = useState(false);

    const tourModes = {
        walk: { label: 'Walking', time: '2.5–3.5 hrs', icon: '🚶‍♂️', color: 'bg-green-100 text-green-700' },
        bike: { label: 'Bike/Scooter', time: '90–120 min', icon: '🚴‍♂️', color: 'bg-blue-100 text-blue-700' },
        marta: { label: 'MARTA + Walk', time: '90–120 min', icon: '🚇', color: 'bg-purple-100 text-purple-700' },
        drive: { label: 'Drive + Walk', time: '75–90 min', icon: '🚗', color: 'bg-orange-100 text-orange-700' }
    };

    const clusters = {
        both: { label: 'Full Tour (Both Clusters)', stops: 5 },
        downtown: { label: 'Downtown Loop Only', stops: 3 },
        ponce: { label: 'Ponce Corridor Only', stops: 2 }
    };

    useEffect(() => {
        base44.auth.me()
            .then((currentUser) => {
                setUser(currentUser);
                const access = currentUser.role === 'admin' ||
                    (currentUser.unlocked_packs || []).includes('transformation_atlanta_v1');
                setHasAccess(access);
                base44.entities.AuditEvent.create({
                    event_name: 'tour_page_view',
                    user_email: currentUser.email,
                    properties: { tour: 'transformation_atlanta' }
                }).catch(() => {});
            })
            .catch(() => { setUser(null); setHasAccess(false); });
    }, []);

    const handleStartTour = () => {
        base44.entities.AuditEvent.create({
            event_name: 'tour_started',
            user_email: user?.email || 'anonymous',
            properties: { tour: 'transformation_atlanta', mode: selectedMode, cluster: selectedCluster }
        }).catch(() => {});
    };

    return (
        <div className="min-h-screen bg-[#e0e0e0] p-4">
            <div className="max-w-4xl mx-auto">
                {/* Header */}
                <div className="flex items-center gap-4 mb-6">
                    <Link to={createPageUrl('Home')}>
                        <Button className="neumorphic-button-secondary bg-[#e0e0e0] text-gray-700 rounded-xl px-4 py-2">
                            <ArrowLeft className="w-4 h-4" />
                        </Button>
                    </Link>
                    <div className="flex-1">
                        <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3 mb-2">
                            <Badge className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-3 py-1 rounded-full self-start">
                                Premium Add-On
                            </Badge>
                            <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">Transformation Atlanta</h1>
                        </div>
                        <p className="text-sm sm:text-base text-gray-600">Experience Atlanta's most dramatic Then → Now stories</p>
                    </div>
                </div>

                {/* Tour Overview */}
                <div className="neumorphic-card p-8 rounded-2xl mb-8">
                    <h2 className="text-2xl font-bold text-gray-800 mb-4">What This Add-On Unlocks</h2>
                    <div className="grid md:grid-cols-2 gap-6">
                        <div>
                            <ul className="space-y-3 text-gray-600">
                                <li className="flex items-start gap-3">
                                    <div className="w-2 h-2 rounded-full bg-purple-500 mt-2 flex-shrink-0"></div>
                                    <span>A curated route with four Then → Now fades</span>
                                </li>
                                <li className="flex items-start gap-3">
                                    <div className="w-2 h-2 rounded-full bg-purple-500 mt-2 flex-shrink-0"></div>
                                    <span>Short audio blurbs and on-site "Did you know?" cards</span>
                                </li>
                                <li className="flex items-start gap-3">
                                    <div className="w-2 h-2 rounded-full bg-purple-500 mt-2 flex-shrink-0"></div>
                                    <span>Multi-mode estimates (walk / bike–scooter / MARTA / drive)</span>
                                </li>
                                <li className="flex items-start gap-3">
                                    <div className="w-2 h-2 rounded-full bg-purple-500 mt-2 flex-shrink-0"></div>
                                    <span>Optional map layers: "Historic," "Food & Drink," "Photo Spots"</span>
                                </li>
                            </ul>
                        </div>
                        <div className="neumorphic-feature-card p-4 rounded-xl">
                            <h3 className="font-semibold text-gray-800 mb-3">Featured Transformations</h3>
                            <div className="space-y-2 text-sm text-gray-600">
                                <div>🏟️ Parking lots → Centennial Olympic Park</div>
                                <div>⛪ Baptist Tabernacle → The Tabernacle</div>
                                <div>📚 Carnegie Library → Peachtree Towers</div>
                                <div>⚾ Spiller Field → Midtown Place</div>
                                <div>🏬 Sears Complex → Ponce City Market</div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Cluster Selection */}
                <div className="neumorphic-card p-6 rounded-2xl mb-6">
                    <h3 className="text-xl font-bold text-gray-800 mb-4">Choose Your Route</h3>
                    <div className="grid md:grid-cols-3 gap-4">
                        {Object.entries(clusters).map(([key, cluster]) => (
                            <button
                                key={key}
                                onClick={() => setSelectedCluster(key)}
                                className={`${
                                    selectedCluster === key 
                                        ? 'neumorphic-button bg-blue-500 text-white' 
                                        : 'neumorphic-button-secondary bg-[#e0e0e0] text-gray-700'
                                } p-4 rounded-xl text-left transition-all duration-300`}
                            >
                                <div className="font-semibold mb-1">{cluster.label}</div>
                                <div className="text-sm opacity-75">{cluster.stops} stops</div>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Transportation Mode */}
                <div className="neumorphic-card p-6 rounded-2xl mb-6">
                    <h3 className="text-xl font-bold text-gray-800 mb-4">Transportation Mode</h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {Object.entries(tourModes).map(([key, mode]) => (
                            <button
                                key={key}
                                onClick={() => setSelectedMode(key)}
                                className={`${
                                    selectedMode === key 
                                        ? 'neumorphic-button bg-blue-500 text-white' 
                                        : 'neumorphic-button-secondary bg-[#e0e0e0] text-gray-700'
                                } p-4 rounded-xl text-center transition-all duration-300`}
                            >
                                <div className="text-2xl mb-2">{mode.icon}</div>
                                <div className="font-semibold text-sm mb-1">{mode.label}</div>
                                <div className="text-xs opacity-75">{mode.time}</div>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Tour Highlights */}
                <div className="grid md:grid-cols-2 gap-6 mb-8">
                    <Card className="neumorphic-feature-card">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <MapPin className="w-5 h-5 text-red-500" />
                                Downtown Loop
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-gray-600 text-sm mb-3">
                                From Olympic parking lots to civic park, and Carnegie Library to modern condos
                            </p>
                            <div className="space-y-2 text-sm">
                                <div className="flex items-center gap-2">
                                    <Clock className="w-4 h-4 text-gray-400" />
                                    <span>45–60 min walking</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Route className="w-4 h-4 text-gray-400" />
                                    <span>0.8–1.2 mi with photos</span>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="neumorphic-feature-card">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Star className="w-5 h-5 text-yellow-500" />
                                Ponce Corridor
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-gray-600 text-sm mb-3">
                                Baseball history to shopping, Sears empire to PCM food paradise
                            </p>
                            <div className="space-y-2 text-sm">
                                <div className="flex items-center gap-2">
                                    <Clock className="w-4 h-4 text-gray-400" />
                                    <span>45–75 min walking</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Route className="w-4 h-4 text-gray-400" />
                                    <span>BeltLine + store browsing</span>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Pro Tip */}
                <div className="neumorphic-card p-6 rounded-2xl mb-8 bg-gradient-to-r from-blue-50 to-green-50">
                    <h3 className="font-bold text-gray-800 mb-3 flex items-center gap-2">
                        💡 Pro Tip
                    </h3>
                    <p className="text-gray-700">
                        Do the Ponce Corridor first near lunch (PCM Food Hall), then hop MARTA to the Downtown Loop for golden-hour photos in the park.
                    </p>
                </div>

                {/* Start Tour Button — gated by entitlement */}
                <div className="text-center">
                    {hasAccess ? (
                        <Link to={createPageUrl('TourExperience?tour_id=transformation_atlanta')}>
                            <Button
                                onClick={handleStartTour}
                                className="neumorphic-button bg-gradient-to-r from-purple-500 to-pink-500 text-white px-6 sm:px-10 py-3 sm:py-4 rounded-2xl text-base sm:text-lg font-bold hover:from-purple-600 hover:to-pink-600 transition-all duration-300 flex items-center gap-3 mx-auto"
                            >
                                <Play className="w-5 h-5 sm:w-6 sm:h-6" />
                                Start Transformation Atlanta Tour
                            </Button>
                        </Link>
                    ) : !user ? (
                        <Button
                            onClick={() => base44.auth.redirectToLogin(window.location.href)}
                            className="neumorphic-button bg-gradient-to-r from-purple-500 to-pink-500 text-white px-6 sm:px-10 py-3 sm:py-4 rounded-2xl text-base sm:text-lg font-bold flex items-center gap-3 mx-auto"
                        >
                            <Lock className="w-5 h-5" />
                            Sign In to Unlock — $3.99
                        </Button>
                    ) : (
                        <div className="flex flex-col items-center gap-3">
                            <p className="text-gray-600 font-medium">Unlock this add-on to start exploring</p>
                            <CheckoutButton
                                sku="addon_transformation_atlanta"
                                productName="Transformation Atlanta"
                                price={3.99}
                                className="neumorphic-button bg-gradient-to-r from-purple-500 to-pink-500 text-white px-10 py-4 rounded-2xl text-lg font-bold flex items-center gap-3"
                            >
                                <Lock className="w-5 h-5" />
                                Unlock for $3.99
                            </CheckoutButton>
                        </div>
                    )}
                    <p className="text-sm text-gray-500 mt-4">
                        Estimated time with selected options: <strong>{tourModes[selectedMode].time}</strong>
                    </p>
                </div>
            </div>
        </div>
    );
}