import { useState } from 'react';
import BookingPage from './pages/BookingPage';
import OwnerBookingsPage from './pages/OwnerBookingsPage';
import { Toaster } from '@/components/ui/sonner';

type View = 'booking' | 'owner';

export default function App() {
  const [currentView, setCurrentView] = useState<View>('booking');

  return (
    <>
      <div className="min-h-screen bg-background">
        {currentView === 'booking' ? (
          <BookingPage onNavigateToOwner={() => setCurrentView('owner')} />
        ) : (
          <OwnerBookingsPage onNavigateToBooking={() => setCurrentView('booking')} />
        )}
      </div>
      <Toaster />
    </>
  );
}
