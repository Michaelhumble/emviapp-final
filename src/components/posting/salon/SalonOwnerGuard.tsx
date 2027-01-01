
import React from 'react';
import { useAuth } from '@/context/auth';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Shield, Building } from 'lucide-react';
import { Link } from 'react-router-dom';

interface SalonOwnerGuardProps {
  children: React.ReactNode;
}

const SalonOwnerGuard: React.FC<SalonOwnerGuardProps> = ({ children }) => {
  const { user, userProfile, userRole, loading } = useAuth();

  // Show loading state while auth is being determined
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <CardContent className="text-center p-6">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Check if user is authenticated
  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <CardHeader className="text-center">
            <div className="mx-auto w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mb-4">
              <Shield className="h-6 w-6 text-purple-600" />
            </div>
            <CardTitle>Authentication Required</CardTitle>
          </CardHeader>
          <CardContent className="text-center space-y-4">
            <p className="text-gray-600">
              You need to login to post a salon listing
            </p>
            <div className="space-y-2">
              <Button asChild className="w-full">
                <Link to="/signin?redirect=%2Fsell-salon">
                  Sign In
                </Link>
              </Button>
              <Button variant="outline" asChild className="w-full">
                <Link to="/auth/signup?redirect=%2Fsell-salon">
                  Sign Up
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Check if user is a salon owner - check profile first, then metadata fallback
  const profileRole = userProfile?.role;
  const metadataRole = user?.user_metadata?.role || userRole;
  const effectiveRole = profileRole || metadataRole;
  
  // More permissive check - allow owners, salon, and customers to post salons
  const isSalonOwner = effectiveRole === 'salon' || effectiveRole === 'owner' || effectiveRole === 'customer';

  if (!isSalonOwner) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <CardHeader className="text-center">
            <div className="mx-auto w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mb-4">
              <Building className="h-6 w-6 text-red-600" />
            </div>
            <CardTitle>Salon Owners Only</CardTitle>
          </CardHeader>
          <CardContent className="text-center space-y-4">
            <p className="text-gray-600">
              You are not authorized to post a salon. This feature is only available to salon owners.
            </p>
            <p className="text-sm text-gray-500">
              Current role: {effectiveRole || 'No role assigned'}
            </p>
            <div className="space-y-2">
              <Button asChild className="w-full">
                <Link to="/dashboard">
                  Go to Dashboard
                </Link>
              </Button>
              <Button variant="outline" asChild className="w-full">
                <Link to="/contact">
                  Contact Support
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // User is authenticated and is a salon owner
  return <>{children}</>;
};

export default SalonOwnerGuard;
