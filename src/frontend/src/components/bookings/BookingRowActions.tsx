import { Button } from '@/components/ui/button';
import { Phone, MessageSquare } from 'lucide-react';
import type { Booking } from '../../backend';

interface BookingRowActionsProps {
  booking: Booking;
}

export default function BookingRowActions({ booking }: BookingRowActionsProps) {
  const formatDate = (timestamp: bigint) => {
    const date = new Date(Number(timestamp) / 1_000_000);
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const smsBody = encodeURIComponent(
    `New booking from ${booking.customerName}\n` +
    `Contact: ${booking.contactNumber}\n` +
    `Edit Type: ${booking.editType}\n` +
    `Time: ${formatDate(booking.timestamp)}` +
    (booking.notes ? `\nNotes: ${booking.notes}` : '')
  );

  const smsLink = `sms:7889335142?body=${smsBody}`;

  return (
    <div className="flex items-center justify-end gap-2">
      <Button
        size="sm"
        variant="outline"
        asChild
        className="gap-2"
      >
        <a href={`tel:${booking.contactNumber}`}>
          <Phone className="h-3.5 w-3.5" />
          <span className="hidden lg:inline">Call</span>
        </a>
      </Button>
      <Button
        size="sm"
        variant="outline"
        asChild
        className="gap-2"
      >
        <a href={smsLink}>
          <MessageSquare className="h-3.5 w-3.5" />
          <span className="hidden lg:inline">SMS</span>
        </a>
      </Button>
    </div>
  );
}
