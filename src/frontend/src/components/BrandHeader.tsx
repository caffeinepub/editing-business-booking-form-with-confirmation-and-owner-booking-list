import { Button } from '@/components/ui/button';
import LoginButton from './auth/LoginButton';
import { useInternetIdentity } from '../hooks/useInternetIdentity';

interface BrandHeaderProps {
  onNavigateToBooking?: () => void;
  onNavigateToOwner?: () => void;
  showOwnerNav?: boolean;
}

export default function BrandHeader({
  onNavigateToBooking,
  onNavigateToOwner,
  showOwnerNav = false,
}: BrandHeaderProps) {
  const { identity } = useInternetIdentity();
  const isAuthenticated = !!identity;

  return (
    <header className="border-b bg-card">
      <div className="container mx-auto px-4 py-4 md:py-6">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 md:gap-4">
            <img
              src="/assets/generated/edits-with-inuu-logo.dim_512x512.png"
              alt="Edits with Inuu"
              className="h-10 w-10 md:h-12 md:w-12 rounded-lg object-cover"
            />
            <div>
              <h1 className="text-xl md:text-2xl font-bold tracking-tight">
                Edits with Inuu
              </h1>
              <p className="text-xs md:text-sm text-muted-foreground">
                Professional Video Editing
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 md:gap-3">
            {showOwnerNav && onNavigateToBooking && (
              <Button
                variant="ghost"
                onClick={onNavigateToBooking}
                className="text-sm"
              >
                Booking Form
              </Button>
            )}
            {!showOwnerNav && onNavigateToOwner && isAuthenticated && (
              <Button
                variant="ghost"
                onClick={onNavigateToOwner}
                className="text-sm"
              >
                Owner View
              </Button>
            )}
            <LoginButton />
          </div>
        </div>
      </div>
    </header>
  );
}
