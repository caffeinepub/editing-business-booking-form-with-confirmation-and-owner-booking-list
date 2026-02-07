import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { ShieldAlert } from 'lucide-react';
import LoginButton from './LoginButton';
import { useInternetIdentity } from '../../hooks/useInternetIdentity';

export default function AccessDeniedScreen() {
  const { identity } = useInternetIdentity();
  const isAuthenticated = !!identity;

  return (
    <div className="container max-w-2xl mx-auto px-4 py-12 md:py-20">
      <Card className="border-destructive/50">
        <CardHeader className="text-center pb-4">
          <div className="mx-auto w-16 h-16 rounded-full bg-destructive/10 flex items-center justify-center mb-4">
            <ShieldAlert className="w-8 h-8 text-destructive" />
          </div>
          <CardTitle className="text-2xl md:text-3xl">Access Denied</CardTitle>
          <CardDescription className="text-base">
            {isAuthenticated
              ? 'You do not have permission to view this page'
              : 'Please log in to access the owner dashboard'}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Alert>
            <AlertDescription>
              {isAuthenticated ? (
                <>
                  This page is restricted to administrators only. If you believe you should have access, please contact the site owner.
                </>
              ) : (
                <>
                  The owner dashboard requires authentication with Internet Identity. Please log in to continue.
                </>
              )}
            </AlertDescription>
          </Alert>
          {!isAuthenticated && (
            <div className="flex justify-center pt-2">
              <LoginButton />
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
