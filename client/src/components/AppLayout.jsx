import { Outlet } from 'react-router-dom';
import { ReadingActionsProvider } from '../ReadingActions.jsx';
import Header from './Header.jsx';

/** The top bar around every page a logged-in user sees. */
export default function AppLayout() {
  return (
    <ReadingActionsProvider>
      <Header />
      <main className="page">
        <Outlet />
      </main>
    </ReadingActionsProvider>
  );
}
