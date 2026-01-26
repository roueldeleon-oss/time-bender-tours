import { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

export default function AndroidBackHandler() {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    // Only handle on Android Capacitor app
    if (!window.Capacitor?.isNativePlatform() || window.Capacitor?.getPlatform() !== 'android') {
      return;
    }

    const handleBackButton = () => {
      // Check if there are any open modals/dialogs
      const openDialog = document.querySelector('[role="dialog"]');
      if (openDialog) {
        // Close dialog by finding and clicking close button or overlay
        const closeButton = openDialog.querySelector('[data-close-dialog]') || 
                           openDialog.previousElementSibling; // backdrop
        if (closeButton) {
          closeButton.click();
          return;
        }
      }

      // Check if there's navigation history
      if (window.history.length > 1 && location.pathname !== '/') {
        navigate(-1);
      } else {
        // At root with no history - exit app
        if (window.Capacitor?.Plugins?.App) {
          window.Capacitor.Plugins.App.exitApp();
        }
      }
    };

    // Register back button listener
    let listener;
    if (window.Capacitor?.Plugins?.App) {
      window.Capacitor.Plugins.App.addListener('backButton', handleBackButton).then(l => {
        listener = l;
      });
    }

    return () => {
      if (listener) {
        listener.remove();
      }
    };
  }, [navigate, location]);

  return null;
}