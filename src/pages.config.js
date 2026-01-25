import About from './pages/About';
import Accessibility from './pages/Accessibility';
import AddOns from './pages/AddOns';
import AdminConsole from './pages/AdminConsole';
import Camera from './pages/Camera';
import DataManagement from './pages/DataManagement';
import Home from './pages/Home';
import IncidentResponse from './pages/IncidentResponse';
import KeepsakeGenerator from './pages/KeepsakeGenerator';
import MyPacks from './pages/MyPacks';
import NeighborhoodDetail from './pages/NeighborhoodDetail';
import PricingAndPaywall from './pages/PricingAndPaywall';
import PrivacyPolicy from './pages/PrivacyPolicy';
import Profile from './pages/Profile';
import QARunbook from './pages/QARunbook';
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
import AccessibilitySettings from './pages/AccessibilitySettings';
import GroupSession from './pages/GroupSession';
import CreatorSupport from './pages/CreatorSupport';
import OrgAdmin from './pages/OrgAdmin';
import EventBuilder from './pages/EventBuilder';
import EventDashboard from './pages/EventDashboard';
import EventLanding from './pages/EventLanding';
import __Layout from './Layout.jsx';


export const PAGES = {
    "About": About,
    "Accessibility": Accessibility,
    "AddOns": AddOns,
    "AdminConsole": AdminConsole,
    "Camera": Camera,
    "DataManagement": DataManagement,
    "Home": Home,
    "IncidentResponse": IncidentResponse,
    "KeepsakeGenerator": KeepsakeGenerator,
    "MyPacks": MyPacks,
    "NeighborhoodDetail": NeighborhoodDetail,
    "PricingAndPaywall": PricingAndPaywall,
    "PrivacyPolicy": PrivacyPolicy,
    "Profile": Profile,
    "QARunbook": QARunbook,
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
    "AccessibilitySettings": AccessibilitySettings,
    "GroupSession": GroupSession,
    "CreatorSupport": CreatorSupport,
    "OrgAdmin": OrgAdmin,
    "EventBuilder": EventBuilder,
    "EventDashboard": EventDashboard,
    "EventLanding": EventLanding,
}

export const pagesConfig = {
    mainPage: "Home",
    Pages: PAGES,
    Layout: __Layout,
};