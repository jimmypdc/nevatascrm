import { Metadata } from "next";
import { BookingForm } from "@/components/booking/booking-form";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Book a Demo - NevatasCRM",
  description: "Schedule a personalized demo of NevatasCRM",
};

export default function BookPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <nav className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link href="/" className="flex items-center">
              <h1 className="text-2xl font-bold text-blue-600">NevatasCRM</h1>
            </Link>
            <Link href="/signin" className="text-blue-600 hover:text-blue-800">
              Sign In
            </Link>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Schedule Your Demo
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            See how NevatasCRM can transform your sales process. Book a personalized demo 
            and discover how our AI-powered features can help you close more deals.
          </p>
        </div>

        <div className="bg-white rounded-lg shadow-lg p-8">
          <BookingForm />
        </div>
      </div>
    </div>
  );
}