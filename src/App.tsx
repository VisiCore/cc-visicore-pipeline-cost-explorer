import { Component, type ErrorInfo, type ReactNode } from 'react';
import { Link as RouterLink, Route, Routes, useHref, useLocation, useNavigate } from 'react-router-dom';
import { Alert, RouterProvider, Toast, VerticalNavigation } from '@capra/core';
import { Book, Cog, Function as FunctionIcon, HomeOutlined, Pipeline as PipelineIcon } from '@capra/icons';
import { AppDataProvider } from './state/AppData';
import { Overview } from './pages/Overview';
import { Pipelines } from './pages/Pipelines';
import { PipelineDetail } from './pages/PipelineDetail';
import { PipelineTest } from './pages/PipelineTest';
import { Functions } from './pages/Functions';
import { Documentation } from './pages/Documentation';
import { Settings } from './pages/Settings';

class ErrorBoundary extends Component<{ children: ReactNode }, { error?: Error }> {
  state: { error?: Error } = {};
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Pipeline Cost Explorer error:', error, info);
  }
  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="page-grid">
        <div className="span-12">
          <Alert
            appearance="danger"
            title="Something went wrong"
            action={{ label: 'Reload', onClick: () => window.location.reload() }}
          >
            {this.state.error.message || 'An unexpected error occurred while rendering this page.'}
          </Alert>
        </div>
      </div>
    );
  }
}

function App() {
  const navigate = useNavigate();
  const { pathname } = useLocation();

  return (
    <RouterProvider navigate={navigate} useHref={useHref}>
      <Toast.Provider />
      <AppDataProvider>
        <div className="app-shell">
          <VerticalNavigation aria-label="Pipeline Cost Explorer navigation">
            <VerticalNavigation.ItemList>
              <VerticalNavigation.Item
                as={RouterLink}
                to="/"
                label="Overview"
                icon={<HomeOutlined />}
                isActive={pathname === '/'}
              />
              <VerticalNavigation.Item
                as={RouterLink}
                to="/pipelines"
                label="Pipelines"
                icon={<PipelineIcon />}
                isActive={pathname.startsWith('/pipelines')}
              />
              <VerticalNavigation.Item
                as={RouterLink}
                to="/functions"
                label="Functions"
                icon={<FunctionIcon />}
                isActive={pathname.startsWith('/functions')}
              />
            </VerticalNavigation.ItemList>
            <VerticalNavigation.Footer>
              <VerticalNavigation.Item
                as={RouterLink}
                to="/settings"
                label="Settings"
                icon={<Cog />}
                isActive={pathname.startsWith('/settings')}
              />
              <VerticalNavigation.Item
                as={RouterLink}
                to="/documentation"
                label="Documentation"
                icon={<Book />}
                isActive={pathname.startsWith('/documentation')}
              />
            </VerticalNavigation.Footer>
          </VerticalNavigation>
          <main className="app-main">
            <ErrorBoundary>
              <Routes>
                <Route path="/" element={<Overview />} />
                <Route path="/pipelines" element={<Pipelines />} />
                <Route path="/pipelines/:pipelineKey" element={<PipelineDetail />} />
                <Route path="/pipelines/:pipelineKey/test" element={<PipelineTest />} />
                <Route path="/functions" element={<Functions />} />
                <Route path="/documentation" element={<Documentation />} />
                <Route path="/settings" element={<Settings />} />
                <Route path="*" element={<Overview />} />
              </Routes>
            </ErrorBoundary>
          </main>
        </div>
      </AppDataProvider>
    </RouterProvider>
  );
}

export default App;
