/**
 * pages.config.js - Page routing configuration
 * 
 * This file is AUTO-GENERATED. Do not add imports or modify PAGES manually.
 * Pages are auto-registered when you create files in the ./pages/ folder.
 * 
 * THE ONLY EDITABLE VALUE: mainPage
 * This controls which page is the landing page (shown when users visit the app).
 * 
 * Example file structure:
 * 
 *   import HomePage from './pages/HomePage';
 *   import Dashboard from './pages/Dashboard';
 *   import Settings from './pages/Settings';
 *   
 *   export const PAGES = {
 *       "HomePage": HomePage,
 *       "Dashboard": Dashboard,
 *       "Settings": Settings,
 *   }
 *   
 *   export const pagesConfig = {
 *       mainPage: "HomePage",
 *       Pages: PAGES,
 *   };
 * 
 * Example with Layout (wraps all pages):
 *
 *   import Home from './pages/Home';
 *   import Settings from './pages/Settings';
 *   import __Layout from './Layout.jsx';
 *
 *   export const PAGES = {
 *       "Home": Home,
 *       "Settings": Settings,
 *   }
 *
 *   export const pagesConfig = {
 *       mainPage: "Home",
 *       Pages: PAGES,
 *       Layout: __Layout,
 *   };
 *
 * To change the main page from HomePage to Dashboard, use find_replace:
 *   Old: mainPage: "HomePage",
 *   New: mainPage: "Dashboard",
 *
 * The mainPage value must match a key in the PAGES object exactly.
 */
import About from './pages/About';
import AddOns from './pages/AddOns';
import Accessibility from './pages/Accessibility';
import AccessibilitySettings from './pages/AccessibilitySettings';
import Achievements from './pages/Achievements';
import AdminConsole from './pages/AdminConsole';
import AdminQA from './pages/AdminQA';
import AtlantaMap from './pages/AtlantaMap';
import CICDIntegration from './pages/CICDIntegration';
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
import OfflinePackages from './pages/OfflinePackages';
import OrgAdmin from './pages/OrgAdmin';
import Pricing from './pages/Pricing';
import PricingAndPaywall from './pages/PricingAndPaywall';
import PrivacyPolicy from './pages/PrivacyPolicy';
import Profile from './pages/Profile';
import QAAnalytics from './pages/QAAnalytics';
import QARunbook from './pages/QARunbook';
import QARunbooks from './pages/QARunbooks';
import Security from './pages/Security';
import SecurityAudit from './pages/SecurityAudit';
import SecurityReview from './pages/SecurityReview';
import Success from './pages/Success';
import TombstoneExperience from './pages/TombstoneExperience';
import TombstoneTour from './pages/TombstoneTour';
import TourComplete from './pages/TourComplete';
import TourCreator from './pages/TourCreator';
import TourExperience from './pages/TourExperience';
import ToursDiscovery from './pages/ToursDiscovery';
import TransformationAtlanta from './pages/TransformationAtlanta';
import Welcome from './pages/Welcome';
import app from './pages/_app';
import __Layout from './Layout.jsx';


export const PAGES = {
    "About": About,
    "AddOns": AddOns,
    "Accessibility": Accessibility,
    "AccessibilitySettings": AccessibilitySettings,
    "Achievements": Achievements,
    "AdminConsole": AdminConsole,
    "AdminQA": AdminQA,
    "AtlantaMap": AtlantaMap,
    "CICDIntegration": CICDIntegration,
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
    "OfflinePackages": OfflinePackages,
    "OrgAdmin": OrgAdmin,
    "Pricing": Pricing,
    "PricingAndPaywall": PricingAndPaywall,
    "PrivacyPolicy": PrivacyPolicy,
    "Profile": Profile,
    "QAAnalytics": QAAnalytics,
    "QARunbook": QARunbook,
    "QARunbooks": QARunbooks,
    "Security": Security,
    "SecurityAudit": SecurityAudit,
    "SecurityReview": SecurityReview,
    "Success": Success,
    "TombstoneExperience": TombstoneExperience,
    "TombstoneTour": TombstoneTour,
    "TourComplete": TourComplete,
    "TourCreator": TourCreator,
    "TourExperience": TourExperience,
    "ToursDiscovery": ToursDiscovery,
    "TransformationAtlanta": TransformationAtlanta,
    "Welcome": Welcome,
    "_app": app,
}

export const pagesConfig = {
    mainPage: "Home",
    Pages: PAGES,
    Layout: __Layout,
};