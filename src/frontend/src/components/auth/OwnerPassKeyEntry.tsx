import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { KeyRound, Loader2 } from 'lucide-react';
import { storeSessionParameter } from '../../utils/urlParams';

export default function OwnerPassKeyEntry() {
  const [passKey, setPassKey] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const queryClient = useQueryClient();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      // Store the pass key in session storage
      storeSessionParameter('caffeineAdminToken', passKey);

      // Invalidate and remove the actor query to force recreation with new token
      await queryClient.invalidateQueries({ queryKey: ['actor'] });
      await queryClient.removeQueries({ queryKey: ['actor'] });

      // Wait a moment for the actor to reinitialize
      await new Promise(resolve => setTimeout(resolve, 800));

      // Invalidate admin check to force refetch
      await queryClient.invalidateQueries({ queryKey: ['isAdmin'] });

      // Wait for queries to settle
      await new Promise(resolve => setTimeout(resolve, 300));

      // Check the admin status from the query cache
      const adminQueries = queryClient.getQueriesData({ queryKey: ['isAdmin'] });
      const isAdminNow = adminQueries.some(([, data]) => data === true);

      if (!isAdminNow) {
        setError('Incorrect pass key. Please try again.');
        setIsSubmitting(false);
      }
      // If admin check passes, the parent component will automatically show the dashboard
    } catch (err) {
      console.error('Error verifying pass key:', err);
      setError('An error occurred. Please try again.');
      setIsSubmitting(false);
    }
  };

  return (
    <div className="container max-w-md mx-auto px-4 py-12 md:py-20">
      <Card>
        <CardHeader className="text-center pb-4">
          <div className="mx-auto w-16 h-16 rounded-full bg-accent/10 flex items-center justify-center mb-4">
            <KeyRound className="w-8 h-8 text-accent" />
          </div>
          <CardTitle className="text-2xl md:text-3xl">Owner Access</CardTitle>
          <CardDescription className="text-base">
            Enter the owner pass key to access the booking dashboard
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="passkey">Pass Key</Label>
              <Input
                id="passkey"
                type="password"
                placeholder="Enter pass key"
                value={passKey}
                onChange={(e) => setPassKey(e.target.value)}
                disabled={isSubmitting}
                autoFocus
                required
              />
            </div>

            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <Button
              type="submit"
              className="w-full"
              disabled={isSubmitting || !passKey.trim()}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Verifying...
                </>
              ) : (
                'Access Dashboard'
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
