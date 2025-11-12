import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle, Mail } from "lucide-react";

interface PageProps {
  searchParams: { email?: string };
}

export default function VerifyRequestPage({ searchParams }: PageProps) {
  const email = searchParams.email;

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-blue-50 to-white p-4">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <Link href="/">
            <h1 className="text-3xl font-bold text-blue-600 mb-2">NevatasCRM</h1>
          </Link>
        </div>

        <Card>
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-green-100">
              <CheckCircle className="h-6 w-6 text-green-600" />
            </div>
            <CardTitle>Check your email</CardTitle>
            <CardDescription>
              We&apos;ve sent a sign-in link to your email address.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-lg bg-blue-50 p-4 text-center">
              <Mail className="mx-auto h-6 w-6 text-blue-600 mb-2" />
              <p className="text-sm text-blue-900">
                {email ? (
                  <>
                    A sign-in link has been sent to{" "}
                    <span className="font-medium">{email}</span>
                  </>
                ) : (
                  "A sign-in link has been sent to your email address"
                )}
              </p>
            </div>

            <div className="space-y-2 text-sm text-gray-600">
              <p>
                <strong>Next steps:</strong>
              </p>
              <ol className="list-decimal list-inside space-y-1">
                <li>Check your email inbox</li>
                <li>Click the &quot;Sign In&quot; button in the email</li>
                <li>You&apos;ll be automatically signed in</li>
              </ol>
            </div>

            <div className="text-xs text-gray-500 text-center">
              <p>Didn&apos;t receive the email? Check your spam folder.</p>
              <p>The link will expire in 24 hours for security.</p>
            </div>

            <div className="text-center">
              <Link 
                href="/signin" 
                className="text-sm text-blue-600 hover:text-blue-800 hover:underline"
              >
                Back to sign in
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}