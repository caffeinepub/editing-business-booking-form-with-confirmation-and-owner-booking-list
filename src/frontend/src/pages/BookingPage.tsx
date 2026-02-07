import { useState } from 'react';
import { useActor } from '../hooks/useActor';
import { useActorInitState } from '../hooks/useActorInitState';
import { useMutation } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import BrandHeader from '../components/BrandHeader';
import { validateBookingForm } from '../lib/validation/bookingValidation';
import { Loader2, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

interface BookingPageProps {
  onNavigateToOwner: () => void;
}

const EDIT_TYPES = ['Gaming', 'Blogging', 'Reel', 'Vlog', 'Podcast', 'Other'];

export default function BookingPage({ onNavigateToOwner }: BookingPageProps) {
  const { actor } = useActor();
  const { isLoading: actorLoading, isError: actorError, isReady: actorReady, retryActorInit } = useActorInitState();
  const [customerName, setCustomerName] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [editType, setEditType] = useState('');
  const [otherEditType, setOtherEditType] = useState('');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showSuccess, setShowSuccess] = useState(false);

  const submitBookingMutation = useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error('Actor not available');
      
      const finalEditType = editType === 'Other' ? otherEditType : editType;
      const validationErrors = validateBookingForm(customerName, contactNumber, finalEditType);
      
      if (Object.keys(validationErrors).length > 0) {
        setErrors(validationErrors);
        throw new Error('Validation failed');
      }

      setErrors({});
      return actor.submitBooking(
        customerName,
        contactNumber,
        finalEditType,
        notes.trim() ? notes.trim() : null
      );
    },
    onSuccess: () => {
      setShowSuccess(true);
      setCustomerName('');
      setContactNumber('');
      setEditType('');
      setOtherEditType('');
      setNotes('');
      
      setTimeout(() => {
        setShowSuccess(false);
      }, 5000);
    },
    onError: (error: Error) => {
      if (error.message !== 'Validation failed') {
        toast.error('Failed to submit booking. Please try again.');
      }
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Run validation first
    const finalEditType = editType === 'Other' ? otherEditType : editType;
    const validationErrors = validateBookingForm(customerName, contactNumber, finalEditType);
    
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    
    // Only check actor readiness after validation passes
    if (!actorReady) {
      toast.error('System is not ready. Please wait or retry.');
      return;
    }
    
    submitBookingMutation.mutate();
  };

  const handleContactNumberChange = (value: string) => {
    const digitsOnly = value.replace(/\D/g, '');
    setContactNumber(digitsOnly);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <BrandHeader onNavigateToOwner={onNavigateToOwner} />
      
      <main className="flex-1 container max-w-2xl mx-auto px-4 py-8 md:py-12">
        {showSuccess ? (
          <Card className="border-2 border-accent">
            <CardHeader className="text-center pb-4">
              <div className="mx-auto w-16 h-16 rounded-full bg-accent/20 flex items-center justify-center mb-4">
                <svg
                  className="w-8 h-8 text-accent"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              </div>
              <CardTitle className="text-2xl md:text-3xl">Thank You!</CardTitle>
              <CardDescription className="text-base md:text-lg mt-2">
                Thank you for your appointment. We will reach you as soon as possible.
              </CardDescription>
            </CardHeader>
            <CardContent className="text-center">
              <Button
                onClick={() => setShowSuccess(false)}
                variant="outline"
                className="mt-4"
              >
                Book Another Edit
              </Button>
            </CardContent>
          </Card>
        ) : (
          <>
            {actorLoading && (
              <Card>
                <CardContent className="py-12">
                  <div className="flex flex-col items-center justify-center space-y-4">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                    <p className="text-muted-foreground">Loading booking system...</p>
                  </div>
                </CardContent>
              </Card>
            )}

            {actorError && (
              <Card>
                <CardContent className="py-8">
                  <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertTitle>Connection Error</AlertTitle>
                    <AlertDescription>
                      Failed to connect to the booking system. Please check your connection and try again.
                    </AlertDescription>
                  </Alert>
                  <div className="flex justify-center mt-6">
                    <Button onClick={retryActorInit} variant="outline">
                      <Loader2 className="mr-2 h-4 w-4" />
                      Retry Connection
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {actorReady && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-2xl md:text-3xl">Book Your Edit</CardTitle>
                  <CardDescription className="text-base">
                    Fill in your details and we'll get back to you soon
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="space-y-2">
                      <Label htmlFor="customerName">
                        Name <span className="text-destructive">*</span>
                      </Label>
                      <Input
                        id="customerName"
                        placeholder="Enter your name"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        className={errors.customerName ? 'border-destructive' : ''}
                      />
                      {errors.customerName && (
                        <p className="text-sm text-destructive">{errors.customerName}</p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="contactNumber">
                        Contact Number <span className="text-destructive">*</span>
                      </Label>
                      <Input
                        id="contactNumber"
                        type="tel"
                        placeholder="Enter your contact number"
                        value={contactNumber}
                        onChange={(e) => handleContactNumberChange(e.target.value)}
                        className={errors.contactNumber ? 'border-destructive' : ''}
                      />
                      {errors.contactNumber && (
                        <p className="text-sm text-destructive">{errors.contactNumber}</p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="editType">
                        Edit Type <span className="text-destructive">*</span>
                      </Label>
                      <Select value={editType} onValueChange={setEditType}>
                        <SelectTrigger
                          id="editType"
                          className={errors.editType ? 'border-destructive' : ''}
                        >
                          <SelectValue placeholder="Select edit type" />
                        </SelectTrigger>
                        <SelectContent>
                          {EDIT_TYPES.map((type) => (
                            <SelectItem key={type} value={type}>
                              {type}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {errors.editType && (
                        <p className="text-sm text-destructive">{errors.editType}</p>
                      )}
                    </div>

                    {editType === 'Other' && (
                      <div className="space-y-2">
                        <Label htmlFor="otherEditType">
                          Specify Edit Type <span className="text-destructive">*</span>
                        </Label>
                        <Input
                          id="otherEditType"
                          placeholder="Please specify"
                          value={otherEditType}
                          onChange={(e) => setOtherEditType(e.target.value)}
                          className={errors.otherEditType ? 'border-destructive' : ''}
                        />
                        {errors.otherEditType && (
                          <p className="text-sm text-destructive">{errors.otherEditType}</p>
                        )}
                      </div>
                    )}

                    <div className="space-y-2">
                      <Label htmlFor="notes">Additional Notes (Optional)</Label>
                      <Textarea
                        id="notes"
                        placeholder="Any specific requirements or details..."
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        rows={4}
                      />
                    </div>

                    <Button
                      type="submit"
                      className="w-full"
                      size="lg"
                      disabled={submitBookingMutation.isPending || actorLoading}
                    >
                      {submitBookingMutation.isPending ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Submitting...
                        </>
                      ) : actorLoading ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Loading...
                        </>
                      ) : (
                        'Submit Booking'
                      )}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            )}
          </>
        )}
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
