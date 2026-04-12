import { Shield, Home, FileCheck, Camera, Gift, ClipboardList, UserCircle, Settings, MapPin, Accessibility, LogOut, Info, Sparkles, Trophy, Calendar, Bell, Download, Map, HelpCircle } from 'lucide-react';
import { createPageUrl } from '@/utils';

export const getNavLinks = (user, t) => {
  const l = t || {};
  return [
    { href: createPageUrl('Home'), label: l.navHome || 'Home', icon: Home, public: true },
    { href: createPageUrl('Profile'), label: l.navProfile || 'Profile', icon: UserCircle, requiresAuth: true },
    { href: createPageUrl('AtlantaMap'), label: l.navBeltline || 'New! Beltline Interactive', icon: Map, public: true },
    { href: createPageUrl('ToursDiscovery'), label: l.navTours || 'Tours & Neighborhoods', icon: MapPin, public: true },
    { href: '/map', label: 'Discovery Map', icon: Map, public: true },
    { href: createPageUrl('Camera'), label: l.navCamera || 'Camera', icon: Camera, public: true },
    { href: createPageUrl('AddOns'), label: l.navAddOns || 'Add-Ons', icon: Sparkles, public: true },
    { href: createPageUrl('About'), label: l.navAbout || 'About', icon: Info, public: true },
    { href: '/support', label: 'Support', icon: HelpCircle, public: true },
    { href: createPageUrl('PrivacyPolicy'), label: l.navPrivacy || 'Privacy', icon: Shield, public: true },
    { href: createPageUrl('Accessibility'), label: l.navAccessibility || 'Accessibility', icon: Accessibility, public: true },
    { href: createPageUrl('Notifications'), label: l.navNotifications || 'Notifications', icon: Bell, requiresAuth: true },
    { href: createPageUrl('Achievements'), label: l.navAchievements || 'Achievements', icon: Trophy, requiresAuth: true },
    { href: createPageUrl('MyItineraries'), label: l.navMyItineraries || 'My Itineraries', icon: Calendar, requiresAuth: true },
    { href: createPageUrl('MyPacks'), label: l.navMyPacks || 'My Tours & Add-Ons', icon: Gift, requiresAuth: true },
    { href: createPageUrl('OfflinePackages'), label: l.navOffline || 'Offline Packages', icon: Download, requiresAuth: true },
    { href: createPageUrl('QARunbooks'), label: l.navQA || 'QA Testing', icon: ClipboardList, requiresQAAccess: true },
    { href: createPageUrl('Security'), label: l.navSecurity || 'Security', icon: Shield, requiresAdmin: true },
    { href: createPageUrl('SecurityAudit'), label: l.navSecurityAudit || 'Security Audit', icon: FileCheck, requiresAdmin: true },
    { href: createPageUrl('AdminConsole'), label: l.navAdmin || 'Admin', icon: Settings, requiresAdmin: true },
    { href: '#logout', label: l.navLogout || 'Logout', icon: LogOut, requiresAuth: true, action: 'logout' },
  ];
};