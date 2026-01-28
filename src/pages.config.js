import About from './pages/About';
import Accessibility from './pages/Accessibility';
import AccessibilitySettings from './pages/AccessibilitySettings';
import Achievements from './pages/Achievements';
import AddOns from './pages/AddOns';
import AdminConsole from './pages/AdminConsole';
import AdminQA from './pages/AdminQA';
import Camera from './pages/Camera';
import CreatorSupport from './pages/CreatorSupport';
import DataManagement from './pages/DataManagement';
import EventBuilder from './pages/EventBuilder';
import EventDashboard from './pages/EventDashboard';
import EventLanding from './pages/EventLanding';
import GroupSession from './pages/GroupSession';
import Home from './pages/Home';
import IncidentResponse from './pages/IncidentResponse';
import ItineraryBuilder from './pages/ItineraryBuilder';
import KeepsakeGenerator from './pages/KeepsakeGenerator';
import MyItineraries from './pages/MyItineraries';
import MyPacks from './pages/MyPacks';
import NeighborhoodDetail from './pages/NeighborhoodDetail';
import Notifications from './pages/Notifications';
import OrgAdmin from './pages/OrgAdmin';
import PricingAndPaywall from './pages/PricingAndPaywall';
import PrivacyPolicy from './pages/PrivacyPolicy';
import Profile from './pages/Profile';
import QARunbook from './pages/QARunbook';
import QARunbooks from './pages/QARunbooks';
import Security from './pages/Security';
import SecurityAudit from './pages/SecurityAudit';
import TombstoneExperience from './pages/TombstoneExperience';
import TombstoneTour from './pages/TombstoneTour';
import TourComplete from './pages/TourComplete';
import TourCreator from './pages/TourCreator';
import TourExperience from './pages/TourExperience';
import ToursDiscovery from './pages/ToursDiscovery';
import TransformationAtlanta from './pages/TransformationAtlanta';
import Welcome from './pages/Welcome';
import app from './pages/_app';
import OfflinePackages from './pages/OfflinePackages';
import __Layout from './Layout.jsx';


export const PAGES = {
    "About": About,
    "Accessibility": Accessibility,
    "AccessibilitySettings": AccessibilitySettings,
    "Achievements": Achievements,
    "AddOns": AddOns,
    "AdminConsole": AdminConsole,
    "AdminQA": AdminQA,
    "Camera": Camera,
    "CreatorSupport": CreatorSupport,
    "DataManagement": DataManagement,
    "EventBuilder": EventBuilder,
    "EventDashboard": EventDashboard,
    "EventLanding": EventLanding,
    "GroupSession": GroupSession,
    "Home": Home,
    "IncidentResponse": IncidentResponse,
    "ItineraryBuilder": ItineraryBuilder,
    "KeepsakeGenerator": KeepsakeGenerator,
    "MyItineraries": MyItineraries,
    "MyPacks": MyPacks,
    "NeighborhoodDetail": NeighborhoodDetail,
    "Notifications": Notifications,
    "OrgAdmin": OrgAdmin,
    "PricingAndPaywall": PricingAndPaywall,
    "PrivacyPolicy": PrivacyPolicy,
    "Profile": Profile,
    "QARunbook": QARunbook,
    "QARunbooks": QARunbooks,
    "Security": Security,
    "SecurityAudit": SecurityAudit,
    "TombstoneExperience": TombstoneExperience,
    "TombstoneTour": TombstoneTour,
    "TourComplete": TourComplete,
    "TourCreator": TourCreator,
    "TourExperience": TourExperience,
    "ToursDiscovery": ToursDiscovery,
    "TransformationAtlanta": TransformationAtlanta,
    "Welcome": Welcome,
    "_app": app,
    "OfflinePackages": OfflinePackages,
}

export const pagesConfig = {
    mainPage: "Home",
    Pages: PAGES,
    Layout: __Layout,
};