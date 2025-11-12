import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertTriangle } from "lucide-react";

interface PageProps {
  searchParams: { error?: string };
}

function getErrorMessage(error?: string): { title: string; description: string } {
  switch (error) {
    case "Configuration":
      return {
        title: "Server Configuration Error",
        description: "There is a problem with the server configuration. Please contact support.",
      };
    case "AccessDenied":
      return {
        title: "Access Denied",
        description: "You do not have permission to sign in with this account.",
      };
    case "Verification":
      return {
        title: "Verification Error", 
        description: "The verification link is invalid or has expired. Please request a new one.",
      };
    case "OAuthSignin":
    case "OAuthCallback":
    case "OAuthCreateAccount":
      return {
        title: "OAuth Error",
        description: "There was an error with the OAuth provider. Please try again.",
      };
    case "EmailCreateAccount":
      return {
        title: "Email Account Error",
        description: "Could not create an account with this email. Please try a different method.",
      };
    case "Callback":
      return {
        title: "Authentication Callback Error",
        description: "There was an error during authentication. Please try again.",
      };
    case "OAuthAccountNotLinked":
      return {
        title: "Account Not Linked",
        description: "This account is not linked. Try signing in with a different method or contact support.",
      };
    case "EmailSignin":
      return {
        title: "Email Sign-in Failed",
        description: "Failed to send sign-in email. Please check your email address and try again.",
      };
    case "CredentialsSignin":
      return {
        title: "Invalid Credentials",
        description: "The credentials provided are incorrect. Please check and try again.",
      };
    case "SessionRequired":
      return {
        title: "Authentication Required",
        description: "You must be signed in to access this page.",
      };
    default:
      return {
        title: "Authentication Error",
        description: "An unexpected error occurred during authentication. Please try again.",
      };
  }
}

export default function AuthErrorPage({ searchParams }: PageProps) {
  const error = searchParams.error;
  const { title, description } = getErrorMessage(error);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-red-50 to-white p-4">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <Link href="/">
            <h1 className="text-3xl font-bold text-blue-600 mb-2">NevatasCRM</h1>
          </Link>
        </div>

        <Card>
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-100">
              <AlertTriangle className="h-6 w-6 text-red-600" />
            </div>
            <CardTitle className="text-red-900">{title}</CardTitle>
            <CardDescription>{description}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {error && (
              <div className="rounded-lg bg-red-50 p-3 text-center">
                <p className="text-xs text-red-700 font-mono">Error: {error}</p>
              </div>
            )}

            <div className="space-y-2 text-sm text-gray-600">
              <p><strong>What you can do:</strong></p>
              <ul className="list-disc list-inside space-y-1">
                <li>Try signing in again</li>
                <li>Check your internet connection</li>
                <li>Clear your browser cache</li>
                <li>Use a different browser or device</li>
                {error === "Verification" && (
                  <li>Request a new verification email</li>
                )}
              </ul>
            </div>

            <div className="flex flex-col space-y-3">
              <Link 
                href="/signin" 
                className="w-full bg-blue-600 text-white text-center py-2 px-4 rounded-md hover:bg-blue-700 transition-colors"
              >
                Try signing in again
              </Link>
              
              <Link 
                href="/" 
                className="w-full text-blue-600 text-center py-2 px-4 border border-blue-600 rounded-md hover:bg-blue-50 transition-colors"
              >
                Back to homepage
              </Link>
            </div>

            <div className="text-center text-xs text-gray-500">
              <p>
                If the problem persists, please{" "}
                <Link href="/contact" className="text-blue-600 hover:underline">
                  contact support
                </Link>
                .
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}