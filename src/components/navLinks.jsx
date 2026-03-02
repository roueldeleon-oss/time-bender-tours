import { Shield, Home, FileCheck, Camera, Gift, ClipboardList, UserCircle, Settings, MapPin, Accessibility, LogOut, Info, Sparkles, Trophy, Calendar, Bell, Download, Map } from 'lucide-react';
import { createPageUrl } from '@/utils';

export const getNavLinks = (user) => [
  { href: createPageUrl('Home'), label: 'Home', icon: Home, public: true },
  { href: createPageUrl('AtlantaMap'), label: 'New! Beltline Interactive', icon: Map, public: true },
  { href: createPageUrl('ToursDiscovery'), label: 'Tours & Neighborhoods', icon: MapPin, public: true },
  { href: createPageUrl('Camera'), label: 'Camera', icon: Camera, public: true },
  { href: createPageUrl('AddOns'), label: 'Add-Ons', icon: Sparkles, public: true },
  { href: createPageUrl('About'), label: 'About', icon: Info, public: true },
  { href: createPageUrl('PrivacyPolicy'), label: 'Privacy', icon: Shield, public: true },
  { href: createPageUrl('Accessibility'), label: 'Accessibility', icon: Accessibility, public: true },
  { href: createPageUrl('Profile'), label: 'Profile', icon: UserCircle, requiresAuth: true },
  { href: createPageUrl('Notifications'), label: 'Notifications', icon: Bell, requiresAuth: true },
  { href: createPageUrl('Achievements'), label: 'Achievements', icon: Trophy, requiresAuth: true },
  { href: createPageUrl('MyItineraries'), label: 'My Itineraries', icon: Calendar, requiresAuth: true },
  { href: createPageUrl('MyPacks'), label: 'My Tours & Add-Ons', icon: Gift, requiresAuth: true },
  { href: createPageUrl('OfflinePackages'), label: 'Offline Packages', icon: Download, requiresAuth: true },
  { href: createPageUrl('QARunbooks'), label: 'QA Testing', icon: ClipboardList, requiresQAAccess: true },
  { href: createPageUrl('Security'), label: 'Security', icon: Shield, requiresAdmin: true },
  { href: createPageUrl('SecurityAudit'), label: 'Security Audit', icon: FileCheck, requiresAdmin: true },
  { href: createPageUrl('AdminConsole'), label: 'Admin', icon: Settings, requiresAdmin: true },
  { href: '#logout', label: 'Logout', icon: LogOut, requiresAuth: true, action: 'logout' },
];