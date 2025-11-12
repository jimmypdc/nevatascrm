import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Bot, Calendar, Users, BarChart3, Brain, CheckCircle } from "lucide-react";
import { VoiceflowWidget } from "@/components/voiceflow/voiceflow-widget";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      {/* Navigation */}
      <nav className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold text-blue-600">NevatasCRM</h1>
            </div>
            <div className="flex items-center space-x-4">
              <Link href="/book">
                <Button variant="outline">Book a Demo</Button>
              </Link>
              <Link href="/signin">
                <Button>Sign In</Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center">
          <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
            AI-Enhanced CRM with
            <span className="text-blue-600"> Smart Booking</span>
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
            Transform your sales process with intelligent lead management, automated appointment booking, 
            and AI-powered insights that help you close more deals faster.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/book">
              <Button size="lg" className="w-full sm:w-auto">
                <Calendar className="mr-2 h-5 w-5" />
                Schedule a Demo
              </Button>
            </Link>
            <Link href="/signin">
              <Button size="lg" variant="outline" className="w-full sm:w-auto">
                Start Free Trial
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            Everything You Need to Grow Your Business
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            From lead capture to deal closure, our AI-powered CRM streamlines every step of your sales process.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <Card>
            <CardHeader>
              <Bot className="h-10 w-10 text-blue-600 mb-2" />
              <CardTitle>Smart Chatbot Booking</CardTitle>
              <CardDescription>
                AI chatbot automatically captures leads and books appointments directly into your calendar
              </CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <Users className="h-10 w-10 text-blue-600 mb-2" />
              <CardTitle>Contact Management</CardTitle>
              <CardDescription>
                Organize contacts, companies, and deals with smart tagging and lead scoring
              </CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <Brain className="h-10 w-10 text-blue-600 mb-2" />
              <CardTitle>AI-Powered Insights</CardTitle>
              <CardDescription>
                Get AI suggestions for next actions, email drafts, and meeting summaries
              </CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <Calendar className="h-10 w-10 text-blue-600 mb-2" />
              <CardTitle>Seamless Scheduling</CardTitle>
              <CardDescription>
                Integrated calendar with Google Calendar sync and automated confirmations
              </CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <BarChart3 className="h-10 w-10 text-blue-600 mb-2" />
              <CardTitle>Pipeline Management</CardTitle>
              <CardDescription>
                Visual pipeline tracking with deal stages and probability scoring
              </CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <CheckCircle className="h-10 w-10 text-blue-600 mb-2" />
              <CardTitle>Task Automation</CardTitle>
              <CardDescription>
                Automated task creation, reminders, and follow-ups via email and SMS
              </CardDescription>
            </CardHeader>
          </Card>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-blue-600 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold mb-4">
            Ready to Transform Your Sales Process?
          </h2>
          <p className="text-xl mb-8 opacity-90">
            Join thousands of sales teams already using NevatasCRM to close more deals.
          </p>
          <Link href="/book">
            <Button size="lg" variant="secondary">
              <Calendar className="mr-2 h-5 w-5" />
              Book Your Demo Now
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h3 className="text-2xl font-bold text-blue-400 mb-4">NevatasCRM</h3>
            <p className="text-gray-400">
              AI-Enhanced CRM with Smart Booking
            </p>
          </div>
        </div>
      </footer>
      
      {/* Voiceflow Chatbot Widget - Only render if valid project ID */}
      {process.env.NEXT_PUBLIC_VOICEFLOW_PROJECT_ID && 
       process.env.NEXT_PUBLIC_VOICEFLOW_PROJECT_ID !== 'your-voiceflow-project-id' &&
       /^[0-9a-fA-F]{24}$/.test(process.env.NEXT_PUBLIC_VOICEFLOW_PROJECT_ID) && (
      <VoiceflowWidget
        projectId={process.env.NEXT_PUBLIC_VOICEFLOW_PROJECT_ID}
        config={{
          color: "#3B82F6",
          position: "bottom-right",
          launchMessage: "Hi! I'm here to help you schedule a meeting with our team. How can I assist you today?",
        }}
        userContext={{
          timezone: "America/New_York",
          pageUrl: "/",
          utm: {
            source: "website",
            medium: "chatbot",
            campaign: "homepage",
          },
        }}
      />
      )}
    </div>
  );
}
