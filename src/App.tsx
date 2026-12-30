import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { lazy, Suspense } from "react";
import { AuthProvider } from "@/context/AuthContext";
import ProtectedRoute from "@/routes/ProtectedRoute";
import PublicLayout from "@/components/layout/PublicLayout";
import NotFound from "./pages/NotFound";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/react";


// Public pages
import HomePage from "./pages/public/HomePage";
import CollegesPage from "./pages/public/CollegesPage";
import BranchesPage from "./pages/public/BranchesPage";
import CutoffsPage from "./pages/public/CutoffsPage";
import PrivacyPolicyPage from "./pages/public/PrivacyPolicyPage";
import ContactPage from "./pages/public/ContactPage";
import BranchesExplorerPage from "./pages/public/BranchesExplorePage";
import BranchCollegesPage from "./pages/public/BranchCollegesPage";
import ExamsPage from "./pages/public/ExamsPage";
import StatesPage from "./pages/public/StatesPage";
import ExamDetailsPage from "./pages/public/ExamDetailsPage";

// Admin pages (lazy loaded)
const AdminLoginPage = lazy(() => import("./pages/admin/AdminLoginPage"));
const OtpVerificationPage = lazy(() => import("./pages/admin/OtpVerificationPage"));
const AdminLayout = lazy(() => import("./components/layout/AdminLayout"));
const AdminDashboard = lazy(() => import("./pages/admin/AdminDashboard"));
const AdminSettings = lazy(() => import("./pages/admin/AdminSettingsPage"));
const ExcelImportPage = lazy(() => import("./pages/admin/ExcelImportPage"));
const ManageColleges = lazy(() => import("./pages/admin/ManageColleges"));
const ManageExams = lazy(() => import("./pages/admin/ManageExams"));
const ManageBranches = lazy(() => import("./pages/admin/ManageBranches"));
const ManageAllotments = lazy(() => import("./pages/admin/ManageAllotments"));

const queryClient = new QueryClient();

const Loading = () => (
  <div className="min-h-screen flex items-center justify-center bg-background">
    <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
  </div>
);

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Suspense fallback={<Loading />}>
            <Routes>
              {/* Public */}
              <Route element={<PublicLayout />}>
                <Route path="/" element={<HomePage />} />

                {/* State Selection */}
                <Route path="/states" element={<StatesPage />} />

                {/* Exam Selection */}
                <Route path="/exams" element={<ExamsPage />} />
                <Route path="/exams/:examCode" element={<ExamDetailsPage />} />

                {/* Colleges */}
                <Route path="/colleges" element={<CollegesPage />} />

                {/* Branches of a College */}
                <Route path="/exams/:examCode/colleges/:collegeCode/branches" element={<BranchesPage />} />

                {/* Cutoffs */}
                <Route path="/exams/:examCode/colleges/:collegeCode/programs/:programCode/cutoffs"element={<CutoffsPage />}/>
                {/* Branch Explorer */}
                <Route path="/branches" element={<BranchesExplorerPage />} />
                <Route path="/exams/:examCode/course/:courseCode" element={<BranchCollegesPage />} />

                <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
                <Route path="/contact" element={<ContactPage />} />
              </Route>

              {/* Admin auth */}
              <Route path="/admin/login" element={<AdminLoginPage />} />
              <Route path="/admin/verify-otp" element={<OtpVerificationPage />} />

              {/* Admin protected */}
              <Route path="/admin" element={<ProtectedRoute><AdminLayout /></ProtectedRoute>}>
                <Route path="dashboard" element={<AdminDashboard />} />
                <Route path="colleges" element={<ManageColleges />} />
                <Route path="exams" element={<ManageExams />} />
                <Route path="branches" element={<ManageBranches />} />
                <Route path="allotments" element={<ManageAllotments />} />
                <Route path="import" element={<ExcelImportPage />}/>
                <Route path="settings" element={<AdminSettings />} />
              
              </Route>

              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>

          {/* Vercel Analytics */}
          <Analytics />
          <SpeedInsights />

        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
