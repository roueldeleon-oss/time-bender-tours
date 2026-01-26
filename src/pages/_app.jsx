import ErrorBoundary from '../components/utils/ErrorBoundary';

export default function AppWrapper({ children }) {
  return (
    <ErrorBoundary boundaryName="app-root">
      {children}
    </ErrorBoundary>
  );
}