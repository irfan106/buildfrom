import { Routes, Route } from "react-router-dom";
import { LandingPage } from "./pages/LandingPage";
import { FeedPage } from "./pages/FeedPage";
import { ProblemDetailPage } from "./pages/ProblemDetailPage";
import { ProjectPage } from "./pages/ProjectPage";
import { MyJoinRequestsPage } from "./pages/MyJoinRequestsPage";
import { MyProjectsDashboardPage } from "./pages/MyProjectsDashboardPage";
import { EditBuilderProfilePage } from "./pages/EditBuilderProfilePage";
import { BuilderProfilePage } from "./pages/BuilderProfilePage";
import { BuildersDirectoryPage } from "./pages/BuildersDirectoryPage";
import { LoginPage } from "./pages/LoginPage";
import { PostPage } from "./pages/PostPage";
import { ProfilePage } from "./pages/ProfilePage";
import { ActivityFeedPage } from "./pages/ActivityFeedPage";
import { MyFollowingPage } from "./pages/MyFollowingPage";
import { ProjectUpdateDetailPage } from "./pages/ProjectUpdateDetailPage";
import { ProjectAnalyticsPage } from "./pages/ProjectAnalyticsPage";
import { DiscoverPage } from "./pages/DiscoverPage";
import { MyWaitlistsPage } from "./pages/MyWaitlistsPage";
import { AboutPage } from "./pages/AboutPage";
import { ContactPage } from "./pages/ContactPage";
import { ProtectedRoute } from "./components/ProtectedRoute";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/feed" element={<FeedPage />} />
      <Route path="/feed/activity" element={<ProtectedRoute><ActivityFeedPage /></ProtectedRoute>} />
      <Route path="/problems/:id" element={<ProblemDetailPage />} />
      <Route path="/projects/:id" element={<ProjectPage />} />
      <Route path="/projects/:id/updates/:updateId" element={<ProjectUpdateDetailPage />} />
      <Route path="/projects/:id/analytics" element={<ProtectedRoute><ProjectAnalyticsPage /></ProtectedRoute>} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/post" element={<ProtectedRoute><PostPage /></ProtectedRoute>} />
      <Route path="/profile/:id" element={<ProfilePage />} />
      <Route path="/me/requests" element={<ProtectedRoute><MyJoinRequestsPage /></ProtectedRoute>} />
      <Route path="/me/projects" element={<ProtectedRoute><MyProjectsDashboardPage /></ProtectedRoute>} />
      <Route path="/me/builder" element={<ProtectedRoute><EditBuilderProfilePage /></ProtectedRoute>} />
      <Route path="/me/following" element={<ProtectedRoute><MyFollowingPage /></ProtectedRoute>} />
      <Route path="/me/waitlists" element={<ProtectedRoute><MyWaitlistsPage /></ProtectedRoute>} />
      <Route path="/discover" element={<DiscoverPage />} />
      <Route path="/builders" element={<BuildersDirectoryPage />} />
      <Route path="/builders/:userId" element={<BuilderProfilePage />} />
      <Route path="/about" element={<AboutPage />} />
      <Route path="/contact" element={<ContactPage />} />
    </Routes>
  );
}
