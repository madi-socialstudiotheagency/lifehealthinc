import './App.css'
import { lazy, Suspense, useEffect } from 'react'
import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { pagesConfig } from './pages.config'
import ErrorBoundary from '@/components/ErrorBoundary'
import { BrowserRouter as Router, Route, Routes, Navigate, useLocation } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider } from '@/lib/AuthContext';
const WholeLife = lazy(() => import('@/pages/WholeLife'));
const AboutPage = lazy(() => import('@/pages/AboutPage'));
const SchedulerChat = lazy(() => import('@/pages/SchedulerChat'));
const MatthewAndersonPage = lazy(() => import('@/pages/brokers/MatthewAnderson'));
const ConnectPage = lazy(() => import('@/pages/Connect'));
const QuotePage = lazy(() => import('@/pages/QuotePage'));
const AgentDashboard = lazy(() => import('@/pages/AgentDashboard'));
const AdminSettings = lazy(() => import('@/pages/AdminSettings'));
const ClientPortal = lazy(() => import('@/pages/ClientPortal'));
const Intake = lazy(() => import('@/pages/Intake'));
const Carriers = lazy(() => import('@/pages/Carriers'));
const Employers = lazy(() => import('@/pages/Employers'));
const OwnBank = lazy(() => import('@/pages/OwnBank'));
const HealthQuote = lazy(() => import('@/pages/HealthQuote'));
const CoverageBrief = lazy(() => import('@/pages/CoverageBrief'));
const CoverageBriefIssue = lazy(() => import('@/pages/CoverageBriefIssue'));
const CoverageBriefEditor = lazy(() => import('@/pages/CoverageBriefEditor'));

const { Pages, Layout, mainPage } = pagesConfig;
const mainPageKey = mainPage ?? Object.keys(Pages)[0];
const MainPage = mainPageKey ? Pages[mainPageKey] : <></>;

const PageFallback = () => <div style={{ minHeight: '70vh' }} aria-busy="true" />;

const LayoutWrapper = ({ children, currentPageName }) => Layout ?
  <Layout currentPageName={currentPageName}><Suspense fallback={<PageFallback />}>{children}</Suspense></Layout>
  : <Suspense fallback={<PageFallback />}>{children}</Suspense>;

const RouteBoundary = ({ children }) => {
  const location = useLocation();
  return <ErrorBoundary key={location.pathname}>{children}</ErrorBoundary>;
};

const SeoTracker = () => {
  const location = useLocation();
  useEffect(() => {
    if (typeof window !== 'undefined' && window.__lhiSeo) window.__lhiSeo(location.pathname);
  }, [location.pathname]);
  return null;
};

const CalculatorRedirect = () => {
  const location = useLocation();
  return <Navigate to={`/quote${location.search}`} replace />;
};

const AuthenticatedApp = () => {
  return (
    <RouteBoundary><Routes>
      <Route path="/" element={<LayoutWrapper currentPageName="Home"><MainPage /></LayoutWrapper>} />
      <Route path="/Calculator" element={<CalculatorRedirect />} />
      <Route path="/calculator" element={<CalculatorRedirect />} />
      {Object.entries(Pages).map(([path, Page]) => (
        <Route
          key={path}
          path={`/${path}`}
          element={
            <LayoutWrapper currentPageName={path}>
              <Page />
            </LayoutWrapper>
          }
        />
      ))}
      <Route path="/WholeLife" element={
        <LayoutWrapper currentPageName="WholeLife">
          <WholeLife />
        </LayoutWrapper>
      } />
      <Route path="/HomePage" element={<Navigate to="/" replace />} />
<Route path="/Book" element={<LayoutWrapper currentPageName="SchedulerChat"><SchedulerChat /></LayoutWrapper>} />
<Route path="/book" element={<LayoutWrapper currentPageName="SchedulerChat"><SchedulerChat /></LayoutWrapper>} />
      <Route path="/quote" element={<LayoutWrapper currentPageName="QuotePage"><QuotePage /></LayoutWrapper>} />

      <Route path="/about" element={<LayoutWrapper currentPageName="About"><AboutPage /></LayoutWrapper>} />
      <Route path="/SchedulerChat" element={<LayoutWrapper currentPageName="SchedulerChat"><SchedulerChat /></LayoutWrapper>} />
      <Route path="/connect" element={<LayoutWrapper currentPageName="Connect"><ConnectPage /></LayoutWrapper>} />
      <Route path="/brokers/matthew-anderson" element={<LayoutWrapper currentPageName="MatthewAnderson"><MatthewAndersonPage /></LayoutWrapper>} />
      <Route path="/matthew-anderson" element={<LayoutWrapper currentPageName="MatthewAnderson"><MatthewAndersonPage /></LayoutWrapper>} />
      <Route path="/brokers/justin-brabant" element={<Navigate to="/brokers/matthew-anderson" replace />} />
      <Route path="/justin-brabant" element={<Navigate to="/brokers/matthew-anderson" replace />} />
      <Route path="/brokers/payton-ferguson" element={<Navigate to="/brokers/matthew-anderson" replace />} />
      <Route path="/payton-ferguson" element={<Navigate to="/brokers/matthew-anderson" replace />} />
      <Route path="/brokers/christian-buot" element={<Navigate to="/brokers/matthew-anderson" replace />} />
      <Route path="/christian-buot" element={<Navigate to="/brokers/matthew-anderson" replace />} />
      <Route path="/brokers/demarco-carter" element={<Navigate to="/brokers/matthew-anderson" replace />} />
      <Route path="/brokers/adam-phillips" element={<Navigate to="/brokers/matthew-anderson" replace />} />
      <Route path="/brokers/luis-sierra" element={<Navigate to="/brokers/matthew-anderson" replace />} />
      <Route path="/brokers/:slug" element={<Navigate to="/brokers/matthew-anderson" replace />} />
      <Route path="/QuotePage" element={<LayoutWrapper currentPageName="QuotePage"><QuotePage /></LayoutWrapper>} />
      <Route path="/agent-dashboard" element={<LayoutWrapper currentPageName="AgentDashboard"><AgentDashboard /></LayoutWrapper>} />
      <Route path="/admin-settings" element={<LayoutWrapper currentPageName="AdminSettings"><AdminSettings /></LayoutWrapper>} />
      <Route path="/client-portal" element={<Suspense fallback={<PageFallback />}><ClientPortal /></Suspense>} />
      <Route path="/get-quote" element={<LayoutWrapper currentPageName="QuotePage"><QuotePage /></LayoutWrapper>} />
      <Route path="/get-started" element={<LayoutWrapper currentPageName="Intake"><Intake /></LayoutWrapper>} />
      <Route path="/get-started/:formId" element={<LayoutWrapper currentPageName="Intake"><Intake /></LayoutWrapper>} />
      <Route path="/health-quote" element={<LayoutWrapper currentPageName="HealthInsurance"><HealthQuote /></LayoutWrapper>} />
      <Route path="/employers" element={<LayoutWrapper currentPageName="Employers"><Employers /></LayoutWrapper>} />
      <Route path="/become-your-own-bank" element={<LayoutWrapper currentPageName="OwnBank"><OwnBank /></LayoutWrapper>} />
      <Route path="/carriers" element={<LayoutWrapper currentPageName="Carriers"><Carriers /></LayoutWrapper>} />
      <Route path="/privacy-policy" element={<Navigate to="/Privacy" replace />} />
      <Route path="/Article" element={<Navigate to="/Blog" replace />} />
      <Route path="/coverage-brief" element={
        <LayoutWrapper currentPageName="CoverageBrief">
          <CoverageBrief />
        </LayoutWrapper>
      } />
      <Route path="/coverage-brief/editor" element={
        <LayoutWrapper currentPageName="CoverageBriefEditor">
          <CoverageBriefEditor />
        </LayoutWrapper>
      } />
      <Route path="/coverage-brief/:slug" element={
        <LayoutWrapper currentPageName="CoverageBrief">
          <CoverageBriefIssue />
        </LayoutWrapper>
      } />
      <Route path="/newsletter" element={<Navigate to="/coverage-brief" replace />} />
      <Route path="*" element={<PageNotFound />} />
    </Routes></RouteBoundary>
  );
};


function App() {

  return (
    <AuthProvider>
      <QueryClientProvider client={queryClientInstance}>
        <Router>

          <SeoTracker />
          <AuthenticatedApp />
        </Router>
        <Toaster />
      </QueryClientProvider>
    </AuthProvider>
  )
}

export default App
