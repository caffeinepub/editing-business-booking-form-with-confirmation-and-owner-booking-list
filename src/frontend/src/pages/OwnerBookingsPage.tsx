import { useState } from 'react';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useGetAllBookings, useGetCallerUserProfile } from '../hooks/useQueries';
import { useOwnerAccess } from '../hooks/useOwnerAccess';
import BrandHeader from '../components/BrandHeader';
import AccessDeniedScreen from '../components/auth/AccessDeniedScreen';
import OwnerPassKeyEntry from '../components/auth/OwnerPassKeyEntry';
import BookingRowActions from '../components/bookings/BookingRowActions';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Loader2, Search } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import type { Booking } from '../backend';

interface OwnerBookingsPageProps {
  onNavigateToBooking: () => void;
}

export default function OwnerBookingsPage({ onNavigateToBooking }: OwnerBookingsPageProps) {
  const { identity } = useInternetIdentity();
  const { isAdmin, isLoading: accessLoading } = useOwnerAccess();
  const { data: userProfile, isLoading: profileLoading, isFetched } = useGetCallerUserProfile();
  const { data: bookings, isLoading: bookingsLoading } = useGetAllBookings();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [filterEditType, setFilterEditType] = useState<string>('all');

  const isAuthenticated = !!identity;
  const showProfileSetup = isAuthenticated && !profileLoading && isFetched && userProfile === null;

  // Show loading state while checking access
  if (accessLoading || profileLoading) {
    return (
      <div className="min-h-screen flex flex-col">
        <BrandHeader onNavigateToBooking={onNavigateToBooking} />
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      </div>
    );
  }

  // Not logged in - show access denied with login prompt
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex flex-col">
        <BrandHeader onNavigateToBooking={onNavigateToBooking} />
        <div className="flex-1">
          <AccessDeniedScreen />
        </div>
      </div>
    );
  }

  // Logged in but needs profile setup
  if (showProfileSetup) {
    return (
      <div className="min-h-screen flex flex-col">
        <BrandHeader onNavigateToBooking={onNavigateToBooking} />
        <div className="flex-1">
          <AccessDeniedScreen />
        </div>
      </div>
    );
  }

  // Logged in but not admin - show pass key entry
  if (!isAdmin) {
    return (
      <div className="min-h-screen flex flex-col">
        <BrandHeader onNavigateToBooking={onNavigateToBooking} />
        <div className="flex-1">
          <OwnerPassKeyEntry />
        </div>
      </div>
    );
  }

  // Authenticated and admin - show dashboard
  const filteredBookings = bookings?.filter((booking) => {
    const matchesSearch =
      searchTerm === '' ||
      booking.contactNumber.includes(searchTerm) ||
      booking.customerName.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesFilter = filterEditType === 'all' || booking.editType === filterEditType;
    
    return matchesSearch && matchesFilter;
  }) || [];

  const editTypes = Array.from(new Set(bookings?.map((b) => b.editType) || [])).sort();

  const formatDate = (timestamp: bigint) => {
    const date = new Date(Number(timestamp) / 1_000_000);
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="min-h-screen flex flex-col">
      <BrandHeader onNavigateToBooking={onNavigateToBooking} showOwnerNav />
      
      <main className="flex-1 container mx-auto px-4 py-8">
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl md:text-3xl">Booking Management</CardTitle>
            <CardDescription>
              View and manage all customer bookings
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <Alert>
              <AlertDescription>
                <strong>Note:</strong> Click phone numbers to call customers directly. Use the SMS button to compose a message on your device (messages open for manual sending, not auto-sent).
              </AlertDescription>
            </Alert>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="search">Search by Contact or Name</Label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="search"
                    placeholder="Search..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-9"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="filter">Filter by Edit Type</Label>
                <Select value={filterEditType} onValueChange={setFilterEditType}>
                  <SelectTrigger id="filter">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    {editTypes.map((type) => (
                      <SelectItem key={type} value={type}>
                        {type}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {bookingsLoading ? (
              <div className="flex justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
              </div>
            ) : filteredBookings.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                {bookings?.length === 0
                  ? 'No bookings yet'
                  : 'No bookings match your search'}
              </div>
            ) : (
              <div className="rounded-md border overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date & Time</TableHead>
                      <TableHead>Customer</TableHead>
                      <TableHead>Contact</TableHead>
                      <TableHead>Edit Type</TableHead>
                      <TableHead>Notes</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredBookings.map((booking) => (
                      <TableRow key={booking.id.toString()}>
                        <TableCell className="whitespace-nowrap">
                          {formatDate(booking.timestamp)}
                        </TableCell>
                        <TableCell className="font-medium">
                          {booking.customerName}
                        </TableCell>
                        <TableCell>
                          <a
                            href={`tel:${booking.contactNumber}`}
                            className="text-accent hover:underline"
                          >
                            {booking.contactNumber}
                          </a>
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary">{booking.editType}</Badge>
                        </TableCell>
                        <TableCell className="max-w-xs truncate">
                          {booking.notes || '—'}
                        </TableCell>
                        <TableCell className="text-right">
                          <BookingRowActions booking={booking} />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}

            <div className="text-sm text-muted-foreground">
              Showing {filteredBookings.length} of {bookings?.length || 0} bookings
            </div>
          </CardContent>
        </Card>
      </main>

      <footer className="border-t py-6 mt-auto">
        <div className="container text-center text-sm text-muted-foreground">
          © 2026. Built with ❤️ using{' '}
          <a
            href="https://caffeine.ai"
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-foreground transition-colors"
          >
            caffeine.ai
          </a>
        </div>
      </footer>
    </div>
  );
}
