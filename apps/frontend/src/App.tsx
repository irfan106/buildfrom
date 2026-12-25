import { lazy, Suspense } from "react";
import { Navigate, Routes, Route, useLocation, useParams } from "react-router-dom";
import { ScrollToTop } from "./components/ScrollToTop";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { Silk } from "./components/Silk";
import { LandingPage } from "./pages/LandingPage";

const SavedProblemsPage = lazy(() => import("./pages/SavedProblemsPage").then((m) => ({ default: m.SavedProblemsPage })));
const NotFoundPage = lazy(() => import("./pages/NotFoundPage").then((m) => ({ default: m.NotFoundPage })));
const SearchResultsPage = lazy(() => import("./pages/SearchResultsPage").then((m) => ({ default: m.SearchResultsPage })));
const NotificationsPage = lazy(() => import("./pages/NotificationsPage").then((m) => ({ default: m.NotificationsPage })));
const FeedPage = lazy(() => import("./pages/FeedPage").then((m) => ({ default: m.FeedPage })));
const ProblemDetailPage = lazy(() => import("./pages/ProblemDetailPage").then((m) => ({ default: m.ProblemDetailPage })));
const ProjectPage = lazy(() => import("./pages/ProjectPage").then((m) => ({ default: m.ProjectPage })));
const MyJoinRequestsPage = lazy(() => import("./pages/MyJoinRequestsPage").then((m) => ({ default: m.MyJoinRequestsPage })));
const MyProjectsDashboardPage = lazy(() => import("./pages/MyProjectsDashboardPage").then((m) => ({ default: m.MyProjectsDashboardPage })));
const EditBuilderProfilePage = lazy(() => import("./pages/EditBuilderProfilePage").then((m) => ({ default: m.EditBuilderProfilePage })));
const BuildersDirectoryPage = lazy(() => import("./pages/BuildersDirectoryPage").then((m) => ({ default: m.BuildersDirectoryPage })));
const LoginPage = lazy(() => import("./pages/LoginPage").then((m) => ({ default: m.LoginPage })));
const PostPage = lazy(() => import("./pages/PostPage").then((m) => ({ default: m.PostPage })));
const ProfilePage = lazy(() => import("./pages/ProfilePage").then((m) => ({ default: m.ProfilePage })));
const ActivityFeedPage = lazy(() => import("./pages/ActivityFeedPage").then((m) => ({ default: m.ActivityFeedPage })));
const MyFollowingPage = lazy(() => import("./pages/MyFollowingPage").then((m) => ({ default: m.MyFollowingPage })));
const ProjectUpdateDetailPage = lazy(() => import("./pages/ProjectUpdateDetailPage").then((m) => ({ default: m.ProjectUpdateDetailPage })));
const ProjectAnalyticsPage = lazy(() => import("./pages/ProjectAnalyticsPage").then((m) => ({ default: m.ProjectAnalyticsPage })));
const DiscoverPage = lazy(() => import("./pages/DiscoverPage").then((m) => ({ default: m.DiscoverPage })));
const TagPage = lazy(() => import("./pages/TagPage").then((m) => ({ default: m.TagPage })));
const MyWaitlistsPage = lazy(() => import("./pages/MyWaitlistsPage").then((m) => ({ default: m.MyWaitlistsPage })));
const AboutPage = lazy(() => import("./pages/AboutPage").then((m) => ({ default: m.AboutPage })));
const ContactPage = lazy(() => import("./pages/ContactPage").then((m) => ({ default: m.ContactPage })));
const PrivacyPolicyPage = lazy(() => import("./pages/PrivacyPolicyPage").then((m) => ({ default: m.PrivacyPolicyPage })));
const TermsOfServicePage = lazy(() => import("./pages/TermsOfServicePage").then((m) => ({ default: m.TermsOfServicePage })));
const ContentGuidelinesPage = lazy(() => import("./pages/ContentGuidelinesPage").then((m) => ({ default: m.ContentGuidelinesPage })));
const CookiePolicyPage = lazy(() => import("./pages/CookiePolicyPage").then((m) => ({ default: m.CookiePolicyPage })));
const CopyrightPolicyPage = lazy(() => import("./pages/CopyrightPolicyPage").then((m) => ({ default: m.CopyrightPolicyPage })));
const DataRightsPage = lazy(() => import("./pages/DataRightsPage").then((m) => ({ default: m.DataRightsPage })));
const AcceptableUsePage = lazy(() => import("./pages/AcceptableUsePage").then((m) => ({ default: m.AcceptableUsePage })));
const SettingsPage = lazy(() => import("./pages/SettingsPage").then((m) => ({ default: m.SettingsPage })));
const WelcomePage = lazy(() => import("./pages/WelcomePage").then((m) => ({ default: m.WelcomePage })));

/** Builders used to have a page apart from their profile. */
function OldBuilderAddress() {
  const { userId } = useParams();
  return <Navigate to={`/profile/${userId}`} replace />;
}

export default function App() {
  const { pathname } = useLocation();
  return (
    <>
      <ScrollToTop />
      <Silk pathname={pathname} />
      <main id="main-content">
        <ErrorBoundary key={pathname}>
          <Suspense fallback={<div className="page-shell"><div className="spinner" role="status" aria-label="Loading page" /></div>}>
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/feed" element={<FeedPage />} />
              <Route path="/feed/activity" element={<ProtectedRoute><ActivityFeedPage /></ProtectedRoute>} />
              <Route path="/problems" element={<Navigate to="/feed" replace />} />
              <Route path="/projects" element={<Navigate to="/discover" replace />} />
              <Route path="/problems/:id" element={<ProblemDetailPage />} />
              <Route path="/projects/:id" element={<ProjectPage />} />
              <Route path="/projects/:id/updates/:updateId" element={<ProjectUpdateDetailPage />} />
              <Route path="/projects/:id/analytics" element={<ProtectedRoute><ProjectAnalyticsPage /></ProtectedRoute>} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/welcome" element={<ProtectedRoute><WelcomePage /></ProtectedRoute>} />
              <Route path="/post" element={<ProtectedRoute><PostPage /></ProtectedRoute>} />
              <Route path="/profile/:id" element={<ProfilePage />} />
              <Route path="/me/requests" element={<ProtectedRoute><MyJoinRequestsPage /></ProtectedRoute>} />
              <Route path="/me/projects" element={<ProtectedRoute><MyProjectsDashboardPage /></ProtectedRoute>} />
              <Route path="/me/builder" element={<ProtectedRoute><EditBuilderProfilePage /></ProtectedRoute>} />
              <Route path="/me/following" element={<ProtectedRoute><MyFollowingPage /></ProtectedRoute>} />
              <Route path="/me/saved" element={<ProtectedRoute><SavedProblemsPage /></ProtectedRoute>} />
              <Route path="/me/waitlists" element={<ProtectedRoute><MyWaitlistsPage /></ProtectedRoute>} />
              <Route path="/discover" element={<DiscoverPage />} />
              <Route path="/t/:tag" element={<TagPage />} />
              <Route path="/builders" element={<BuildersDirectoryPage />} />
              <Route path="/builders/:userId" element={<OldBuilderAddress />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/privacy" element={<PrivacyPolicyPage />} />
              <Route path="/terms" element={<TermsOfServicePage />} />
              <Route path="/content-guidelines" element={<ContentGuidelinesPage />} />
              <Route path="/cookies" element={<CookiePolicyPage />} />
              <Route path="/copyright" element={<CopyrightPolicyPage />} />
              <Route path="/data-rights" element={<DataRightsPage />} />
              <Route path="/search" element={<SearchResultsPage />} />
              <Route path="/me/notifications" element={<ProtectedRoute><NotificationsPage /></ProtectedRoute>} />
              <Route path="/me/settings" element={<ProtectedRoute><SettingsPage /></ProtectedRoute>} />
              <Route path="/acceptable-use" element={<AcceptableUsePage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
        </ErrorBoundary>
      </main>
    </>
  );
}
