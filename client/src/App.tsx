import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import { lazy, Suspense, useEffect, useState } from "react";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { trpc } from "./lib/trpc";
import type { Language } from "./lib/i18n";
import { startLogin } from "./const";

const HomePage = lazy(() => import("./pages/Home"));
const TeachersPage = lazy(() => import("./pages/Teachers"));
const TeacherProfilePage = lazy(() => import("./pages/TeacherProfile"));
const ParentDashboard = lazy(() => import("./pages/ParentDashboard"));
const TeacherPortal = lazy(() => import("./pages/TeacherPortal"));
const TeacherApplyPage = lazy(() => import("./pages/TeacherApplyPage"));
const AdminDashboard = lazy(() => import("./pages/AdminDashboard"));
const StudyAssistant = lazy(() => import("./pages/StudyAssistant"));
const LibraryPage = lazy(() => import("./pages/LibraryPage"));
const LiteraryLibraryPage = lazy(() => import("./pages/LiteraryLibraryPage"));
const ReviewCenterPage = lazy(() => import("./pages/ReviewCenterPage"));
const MarketplaceInquiryPage = lazy(() => import("./pages/MarketplaceInquiryPage"));
const LoginPage = lazy(() => import("./pages/LoginPage"));
const BooksSuitePage = lazy(() => import("./features/mihwar-suite/MihwarSuiteEntry").then(m => ({ default: m.BooksSuitePage })));
const Book7AgriPage = lazy(() => import("./features/mihwar-suite/MihwarSuiteEntry").then(m => ({ default: m.Book7AgriPage })));
const ThanawiyaSuitePage = lazy(() => import("./features/mihwar-suite/MihwarSuiteEntry").then(m => ({ default: m.ThanawiyaSuitePage })));
const MarketplaceSuitePage = lazy(() => import("./features/mihwar-suite/MihwarSuiteEntry").then(m => ({ default: m.MarketplaceSuitePage })));
const EngineeringSuitePage = lazy(() => import("./features/mihwar-suite/MihwarSuiteEntry").then(m => ({ default: m.EngineeringSuitePage })));
const AcademySuitePage = lazy(() => import("./features/mihwar-suite/MihwarSuiteEntry").then(m => ({ default: m.AcademySuitePage })));
const B2BEnterprisePage = lazy(() => import("./features/mihwar-suite/MihwarSuiteEntry").then(m => ({ default: m.B2BEnterprisePage })));
const CareerPathsPage = lazy(() => import("./features/mihwar-suite/MihwarSuiteEntry").then(m => ({ default: m.CareerPathsPage })));
const MethodologyPage = lazy(() => import("./features/mihwar-suite/MihwarSuiteEntry").then(m => ({ default: m.MethodologyPage })));
const PublicInfoPage = lazy(() => import("./pages/PublicInfoPage"));
const AIEngineeringOfficePage = lazy(() => import("./pages/AIEngineeringOffice"));

function AppRouter() {
  const [lang, setLangState] = useState<Language>(() => {
    try { return localStorage.getItem("mihwar-language") === "en" ? "en" : "ar"; } catch { return "ar"; }
  });
  const auth = trpc.auth.me.useQuery();
  const user = auth.data ?? null;
  const setLang = (language: Language) => {
    setLangState(language);
    try { localStorage.setItem("mihwar-language", language); } catch { /* local preferences are optional */ }
  };
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  }, [lang]);
  const onLogin = () => {
    try { startLogin(); } catch (error) { console.error("Login is not configured", error); }
  };
  const shared = { lang, setLang, user, onLogin };

  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="dark">
        <TooltipProvider>
          <Toaster />
          <Suspense fallback={<div className="route-loading" role="status">{lang === "ar" ? "جارٍ التحميل…" : "Loading page…"}</div>}>
            <Switch>
              <Route path="/login">{() => <LoginPage lang={lang} setLang={setLang} />}</Route>
              <Route path="/reset-password">{() => <LoginPage lang={lang} setLang={setLang} />}</Route>
              <Route path="/verify-email">{() => <LoginPage lang={lang} setLang={setLang} />}</Route>
              <Route path="/contact">{() => <PublicInfoPage {...shared} kind="contact" />}</Route>
              <Route path="/privacy">{() => <PublicInfoPage {...shared} kind="privacy" />}</Route>
              <Route path="/privacy-policy">{() => <PublicInfoPage {...shared} kind="privacy" />}</Route>
              <Route path="/terms">{() => <PublicInfoPage {...shared} kind="terms" />}</Route>
              <Route path="/">{() => <HomePage {...shared} />}</Route>
              <Route path="/teachers">{() => <TeachersPage {...shared} />}</Route>
              <Route path="/teachers/:id">{params => <TeacherProfilePage {...shared} teacherId={Number(params.id)} />}</Route>
              <Route path="/parent">{() => <ParentDashboard {...shared} />}</Route>
              <Route path="/teacher/apply">{() => <TeacherApplyPage {...shared} />}</Route>
              <Route path="/teacher">{() => <TeacherPortal {...shared} />}</Route>
              <Route path="/admin">{() => <AdminDashboard {...shared} />}</Route>
              <Route path="/study">{() => <StudyAssistant {...shared} />}</Route>
              <Route path="/library">{() => <LibraryPage {...shared} />}</Route>
              <Route path="/literary-library">{() => <LiteraryLibraryPage {...shared} />}</Route>
              <Route path="/reviews">{() => <ReviewCenterPage {...shared} />}</Route>
              <Route path="/ai-engineering-office">{() => <AIEngineeringOfficePage {...shared} />}</Route>
              <Route path="/books-suite">{() => <BooksSuitePage />}</Route>
              <Route path="/books-suite/agriculture">{() => <Book7AgriPage />}</Route>
              <Route path="/thanawiya">{() => <ThanawiyaSuitePage />}</Route>
              <Route path="/marketplace/requests">{() => <MarketplaceInquiryPage {...shared} />}</Route>
              <Route path="/marketplace">{() => <MarketplaceSuitePage />}</Route>
              <Route path="/engineering-hub">{() => <EngineeringSuitePage />}</Route>
              <Route path="/academy">{() => <AcademySuitePage />}</Route>
              <Route path="/academy/b2b">{() => <B2BEnterprisePage />}</Route>
              <Route path="/academy/careers">{() => <CareerPathsPage />}</Route>
              <Route path="/academy/methodology">{() => <MethodologyPage />}</Route>
              <Route path="/404">{() => <NotFound />}</Route>
              <Route>{() => <NotFound />}</Route>
            </Switch>
          </Suspense>
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default AppRouter;
