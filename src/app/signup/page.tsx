'use client'
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { createClient } from '@/utils/supabase/client';
import { Mail, Phone, Lock, User, Eye, EyeOff, AlertCircle } from 'lucide-react';

export default function SignUpPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    fullName: '',
    phone: ''
  });
  
  const router = useRouter();
  const supabase = createClient();

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
    setError(null);
  };

  const handleEmailSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      const { data, error } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
        options: {
          data: {
            full_name: formData.fullName,
            phone: formData.phone
          }
        }
      });

      if (error) throw error;

      if (data.user && !data.user.email_confirmed_at) {
        // Email confirmation required
        router.push('/auth/confirm?message=Please check your email to confirm your account');
      } else {
        // Auto-signin successful
        router.push('/');
      }
    } catch (error: any) {
      setError(error.message || 'An error occurred during sign up');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignUp = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/auth/callback`
        }
      });

      if (error) throw error;
    } catch (error: any) {
      setError(error.message || 'An error occurred during Google sign up');
      setIsLoading(false);
    }
  };

  const handlePhoneSignUp = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const { error } = await supabase.auth.signInWithOtp({
        phone: formData.phone,
        options: {
          shouldCreateUser: true
        }
      });

      if (error) throw error;

      router.push('/auth/confirm?message=Please check your phone for the verification code');
    } catch (error: any) {
      setError(error.message || 'An error occurred during phone sign up');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="h-[100dvh] flex items-center justify-center bg-gray-50 dark:bg-gray-900 px-2 sm:px-4 lg:px-6">
      <div className="w-full max-w-sm sm:max-w-md lg:max-w-lg xl:max-w-xl space-y-2 sm:space-y-3 lg:space-y-4">
        <div className="text-center">
          <h1 className="text-lg sm:text-xl lg:text-2xl xl:text-3xl font-bold text-gray-900 dark:text-white">
            Create Your Account
          </h1>
          <p className="mt-1 sm:mt-2 text-xs sm:text-sm lg:text-base text-gray-600 dark:text-gray-400">
            Join Meu Orçamento to save and manage all your quotes
          </p>
        </div>

        <Card className="w-full">
          <CardHeader className="space-y-1 sm:space-y-2 lg:space-y-3 pb-2 sm:pb-3">
            <CardTitle className="text-sm sm:text-base lg:text-lg xl:text-xl">Sign Up</CardTitle>
            <CardDescription className="text-xs sm:text-sm lg:text-base">
              Choose your preferred sign-up method
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 sm:space-y-3 lg:space-y-4 px-3 sm:px-4 lg:px-6">
            {/* Google OAuth */}
            <Button
              onClick={handleGoogleSignUp}
              disabled={isLoading}
              variant="outline"
              className="w-full h-8 sm:h-9 lg:h-10 xl:h-11 text-xs sm:text-sm lg:text-base xl:text-lg"
            >
              <svg className="w-3 h-3 sm:w-4 sm:h-4 lg:w-5 lg:h-5 mr-2" viewBox="0 0 24 24">
                <path
                  fill="currentColor"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="currentColor"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="currentColor"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                />
                <path
                  fill="currentColor"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                />
              </svg>
              Continue with Google
            </Button>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <Separator className="w-full" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-background px-2 text-muted-foreground">
                  Or continue with
                </span>
              </div>
            </div>

            {/* Email/Password Form */}
            <form onSubmit={handleEmailSignUp} className="space-y-2 sm:space-y-3 lg:space-y-4">
              <div className="space-y-1 sm:space-y-2">
                <Label htmlFor="fullName" className="text-xs sm:text-sm lg:text-base xl:text-lg">Full Name</Label>
                <div className="relative">
                  <User className="absolute left-2 sm:left-3 lg:left-4 top-1/2 transform -translate-y-1/2 h-3 w-3 sm:h-4 sm:w-4 lg:h-5 lg:w-5 text-gray-400" />
                  <Input
                    id="fullName"
                    name="fullName"
                    type="text"
                    placeholder="Enter your full name"
                    value={formData.fullName}
                    onChange={handleInputChange}
                    required
                    className="pl-6 sm:pl-8 lg:pl-10 xl:pl-12 h-7 sm:h-8 lg:h-9 xl:h-10 text-xs sm:text-sm lg:text-base xl:text-lg"
                  />
                </div>
              </div>

              <div className="space-y-1 sm:space-y-2">
                <Label htmlFor="email" className="text-xs sm:text-sm lg:text-base xl:text-lg">Email</Label>
                <div className="relative">
                  <Mail className="absolute left-2 sm:left-3 lg:left-4 top-1/2 transform -translate-y-1/2 h-3 w-3 sm:h-4 sm:w-4 lg:h-5 lg:w-5 text-gray-400" />
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    placeholder="Enter your email"
                    value={formData.email}
                    onChange={handleInputChange}
                    required
                    className="pl-6 sm:pl-8 lg:pl-10 xl:pl-12 h-7 sm:h-8 lg:h-9 xl:h-10 text-xs sm:text-sm lg:text-base xl:text-lg"
                  />
                </div>
              </div>

              <div className="space-y-1 sm:space-y-2">
                <Label htmlFor="phone" className="text-xs sm:text-sm lg:text-base xl:text-lg">Phone Number (Optional)</Label>
                <div className="relative">
                  <Phone className="absolute left-2 sm:left-3 lg:left-4 top-1/2 transform -translate-y-1/2 h-3 w-3 sm:h-4 sm:w-4 lg:h-5 lg:w-5 text-gray-400" />
                  <Input
                    id="phone"
                    name="phone"
                    type="tel"
                    placeholder="Enter your phone number"
                    value={formData.phone}
                    onChange={handleInputChange}
                    className="pl-6 sm:pl-8 lg:pl-10 xl:pl-12 h-7 sm:h-8 lg:h-9 xl:h-10 text-xs sm:text-sm lg:text-base xl:text-lg"
                  />
                </div>
              </div>

              <div className="space-y-1 sm:space-y-2">
                <Label htmlFor="password" className="text-xs sm:text-sm lg:text-base xl:text-lg">Password</Label>
                <div className="relative">
                  <Lock className="absolute left-2 sm:left-3 lg:left-4 top-1/2 transform -translate-y-1/2 h-3 w-3 sm:h-4 sm:w-4 lg:h-5 lg:w-5 text-gray-400" />
                  <Input
                    id="password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Create a password"
                    value={formData.password}
                    onChange={handleInputChange}
                    required
                    minLength={6}
                    className="pl-6 sm:pl-8 lg:pl-10 xl:pl-12 pr-6 sm:pr-8 lg:pr-10 xl:pr-12 h-7 sm:h-8 lg:h-9 xl:h-10 text-xs sm:text-sm lg:text-base xl:text-lg"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-2 sm:right-3 lg:right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showPassword ? <EyeOff className="h-3 w-3 sm:h-4 sm:w-4 lg:h-5 lg:w-5" /> : <Eye className="h-3 w-3 sm:h-4 sm:w-4 lg:h-5 lg:w-5" />}
                  </button>
                </div>
              </div>

              {error && (
                <div className="flex items-center space-x-2 text-xs sm:text-sm lg:text-base text-red-600 dark:text-red-400">
                  <AlertCircle className="h-3 w-3 sm:h-4 sm:w-4 lg:h-5 lg:w-5 flex-shrink-0" />
                  <span className="break-words">{error}</span>
                </div>
              )}

              <Button
                type="submit"
                disabled={isLoading}
                className="w-full h-7 sm:h-8 lg:h-9 xl:h-10 text-xs sm:text-sm lg:text-base xl:text-lg"
              >
                {isLoading ? 'Creating Account...' : 'Create Account'}
              </Button>
            </form>

            {/* Phone-only signup option */}
            {formData.phone && (
              <div className="space-y-2">
                <Separator />
                <p className="text-xs sm:text-sm lg:text-base text-gray-600 dark:text-gray-400 text-center">
                  Or sign up with just your phone number
                </p>
                <Button
                  onClick={handlePhoneSignUp}
                  disabled={isLoading || !formData.phone}
                  variant="outline"
                  className="w-full h-7 sm:h-8 lg:h-9 xl:h-10 text-xs sm:text-sm lg:text-base xl:text-lg"
                >
                  <Phone className="w-3 h-3 sm:w-4 sm:h-4 lg:w-5 lg:h-5 mr-2" />
                  Sign up with Phone
                </Button>
              </div>
            )}

            <div className="text-center">
              <p className="text-xs sm:text-sm lg:text-base xl:text-lg text-gray-600 dark:text-gray-400">
                Already have an account?{' '}
                <Link href="/login" className="font-medium text-blue-600 hover:text-blue-500 dark:text-blue-400">
                  Log In
                </Link>
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
