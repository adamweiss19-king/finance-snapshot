import { useState } from 'react';
import AuthLobby from './components/AuthLobby';
import LoadingScreen from './components/layout/LoadingScreen';
import WelcomeModal from './components/ui/WelcomeModal';
import { useAuth } from './hooks/useAuth';
import Workspace from './screens/Workspace';
import { supabase } from './utils/supabaseClient';

const TOUR_SEEN_KEY = 'hasSeenWelcomeV4';

/** Decides who sees what: the tour, the login page, or their years. */
function App() {
  const { user, isReady } = useAuth();
  const [isGuest, setIsGuest] = useState(false);
  const [showTour, setShowTour] = useState(() => !localStorage.getItem(TOUR_SEEN_KEY));

  const handleLogout = async () => {
    if (user) {
      const { error } = await supabase.auth.signOut();
      if (error) {
        alert('❌ Error logging out.');
        return;
      }
    }
    setIsGuest(false);
  };

  if (!isReady) return <LoadingScreen />;

  if (showTour) {
    return (
      <WelcomeModal onStart={() => {
        localStorage.setItem(TOUR_SEEN_KEY, 'true');
        setShowTour(false);
      }} />
    );
  }

  if (!user && !isGuest) return <AuthLobby onGuest={() => setIsGuest(true)} />;

  // The key gives each person a fresh workspace, so nothing carries over between logins.
  return <Workspace key={user?.id ?? 'guest'} isGuest={!user} onLogout={handleLogout} />;
}

export default App;
