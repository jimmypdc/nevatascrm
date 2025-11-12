"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Mail, Chrome } from "lucide-react";

export function SignInForm() {

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Sign In</CardTitle>
        <CardDescription>
          Choose your preferred sign-in method
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="p-4 bg-muted rounded-lg">
          <h3 className="font-semibold text-sm mb-2">Authentication Setup Required</h3>
          <p className="text-sm text-muted-foreground mb-3">
            To enable authentication, you need to configure your environment variables:
          </p>
          <ul className="text-xs text-muted-foreground space-y-1">
            <li>• Set <code>NEXTAUTH_SECRET</code> to a random string</li>
            <li>• Configure Google OAuth credentials</li>
            <li>• Set up Resend API key for email authentication</li>
          </ul>
        </div>
        
        <Button
          disabled={true}
          className="w-full"
          variant="outline"
        >
          <Chrome className="mr-2 h-4 w-4" />
          Continue with Google (Not Configured)
        </Button>
        
        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-background px-2 text-muted-foreground">
              Or continue with
            </span>
          </div>
        </div>

        <Button
          disabled={true}
          className="w-full"
        >
          <Mail className="mr-2 h-4 w-4" />
          Continue with Email (Not Configured)
        </Button>
      </CardContent>
    </Card>
  );
}