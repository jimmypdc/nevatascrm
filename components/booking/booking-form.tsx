"use client";

import { useState, useEffect } from "react";
import { Calendar, Clock, User, Mail, Phone, Building2, MessageSquare, CheckCircle, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { BookingRequest, BookingResponse } from "@/lib/validation/booking";

interface TimeSlot {
  start: Date;
  end: Date;
  available: boolean;
}

interface BookingFormData {
  name: string;
  email: string;
  phone: string;
  companyName: string;
  message: string;
  intent: string;
}

export function BookingForm() {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [selectedSlot, setSelectedSlot] = useState<TimeSlot | null>(null);
  const [availableSlots, setAvailableSlots] = useState<TimeSlot[]>([]);
  const [formData, setFormData] = useState<BookingFormData>({
    name: "",
    email: "",
    phone: "",
    companyName: "",
    message: "",
    intent: "",
  });
  const [loading, setLoading] = useState(false);
  const [bookingResult, setBookingResult] = useState<BookingResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Generate available time slots for the selected date
  useEffect(() => {
    generateTimeSlots(selectedDate);
  }, [selectedDate]);

  const generateTimeSlots = (date: Date) => {
    const slots: TimeSlot[] = [];
    const dayOfWeek = date.getDay();
    
    // Skip weekends
    if (dayOfWeek === 0 || dayOfWeek === 6) {
      setAvailableSlots([]);
      return;
    }

    // Business hours: 9 AM to 5 PM
    for (let hour = 9; hour < 17; hour++) {
      for (let minute = 0; minute < 60; minute += 30) {
        const start = new Date(date);
        start.setHours(hour, minute, 0, 0);
        
        const end = new Date(start);
        end.setMinutes(end.getMinutes() + 30);
        
        // Skip slots that are in the past
        const now = new Date();
        const minAdvanceTime = new Date(now.getTime() + 2 * 60 * 60 * 1000);
        
        if (start > minAdvanceTime) {
          slots.push({
            start,
            end,
            available: true, // TODO: Check actual availability
          });
        }
      }
    }
    
    setAvailableSlots(slots);
  };

  const handleDateChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const date = new Date(event.target.value);
    setSelectedDate(date);
    setSelectedSlot(null);
  };

  const handleSlotSelect = (slot: TimeSlot) => {
    setSelectedSlot(slot);
  };

  const handleInputChange = (field: keyof BookingFormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedSlot) {
      setError('Please select a time slot');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const bookingRequest: BookingRequest = {
        name: formData.name,
        email: formData.email,
        phone: formData.phone || undefined,
        companyName: formData.companyName || undefined,
        message: formData.message || undefined,
        intent: formData.intent || undefined,
        preferredStart: selectedSlot.start.toISOString(),
        durationMinutes: 30,
        source: 'manual',
      };

      const response = await fetch('/api/booking', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(bookingRequest),
      });

      const result: BookingResponse = await response.json();

      if (result.confirmed) {
        setBookingResult(result);
      } else {
        setError(result.error || 'Booking failed');
      }
    } catch (err) {
      console.error('Booking error:', err);
      setError('Network error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  if (bookingResult?.confirmed) {
    return (
      <Card>
        <CardHeader className="text-center">
          <div className="mx-auto w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mb-4">
            <CheckCircle className="w-6 h-6 text-green-600" />
          </div>
          <CardTitle className="text-2xl">Booking Confirmed!</CardTitle>
          <CardDescription>
            Your meeting has been successfully scheduled.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="bg-green-50 border border-green-200 rounded-lg p-4 space-y-2">
            <div className="flex items-center space-x-2">
              <Calendar className="w-4 h-4 text-green-600" />
              <span className="font-medium">
                {bookingResult.startsAt && formatDate(new Date(bookingResult.startsAt))}
              </span>
            </div>
            <div className="flex items-center space-x-2">
              <Clock className="w-4 h-4 text-green-600" />
              <span>
                {bookingResult.startsAt && formatTime(new Date(bookingResult.startsAt))} - {bookingResult.endsAt && formatTime(new Date(bookingResult.endsAt))} ET
              </span>
            </div>
            <div className="flex items-center space-x-2">
              <User className="w-4 h-4 text-green-600" />
              <span>{formData.name}</span>
            </div>
            <div className="flex items-center space-x-2">
              <Mail className="w-4 h-4 text-green-600" />
              <span>{formData.email}</span>
            </div>
          </div>
          
          <div className="text-center space-y-4">
            <p className="text-sm text-gray-600">
              A confirmation email has been sent to your inbox with calendar details.
            </p>
            
            {bookingResult.calendarUrl && (
              <Button asChild>
                <a href={bookingResult.calendarUrl} target="_blank" rel="noopener noreferrer">
                  Add to Calendar
                </a>
              </Button>
            )}
            
            <div className="pt-4">
              <Button variant="outline" onClick={() => window.location.reload()}>
                Book Another Meeting
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      {/* Calendar and Time Selection */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Calendar className="w-5 h-5" />
            <span>Select Date & Time</span>
          </CardTitle>
          <CardDescription>
            Choose your preferred date and available time slot.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Date Picker */}
          <div>
            <Label htmlFor="date">Select Date</Label>
            <Input
              id="date"
              type="date"
              value={selectedDate.toISOString().split('T')[0]}
              onChange={handleDateChange}
              min={new Date().toISOString().split('T')[0]}
              className="mt-1"
            />
            <p className="text-xs text-gray-500 mt-1">
              Business hours: Monday - Friday, 9:00 AM - 5:00 PM ET
            </p>
          </div>

          {/* Time Slots */}
          <div>
            <Label>Available Times</Label>
            {availableSlots.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <Clock className="w-8 h-8 mx-auto mb-2 opacity-50" />
                <p>No available slots for this date</p>
                <p className="text-xs">Please select a weekday</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2 mt-2 max-h-64 overflow-y-auto">
                {availableSlots.map((slot, index) => (
                  <Button
                    key={index}
                    variant={selectedSlot === slot ? "default" : "outline"}
                    size="sm"
                    onClick={() => handleSlotSelect(slot)}
                    disabled={!slot.available}
                    className="justify-start"
                  >
                    {formatTime(slot.start)}
                  </Button>
                ))}
              </div>
            )}
          </div>

          {selectedSlot && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
              <div className="flex items-center space-x-2 text-blue-800">
                <Clock className="w-4 h-4" />
                <span className="font-medium">
                  {formatTime(selectedSlot.start)} - {formatTime(selectedSlot.end)} ET
                </span>
              </div>
              <p className="text-sm text-blue-600 mt-1">
                {formatDate(selectedSlot.start)}
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Contact Information Form */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <User className="w-5 h-5" />
            <span>Your Information</span>
          </CardTitle>
          <CardDescription>
            Tell us about yourself and your needs.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="name">
                Full Name <span className="text-red-500">*</span>
              </Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => handleInputChange('name', e.target.value)}
                placeholder="Enter your full name"
                required
              />
            </div>

            <div>
              <Label htmlFor="email">
                Email Address <span className="text-red-500">*</span>
              </Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => handleInputChange('email', e.target.value)}
                placeholder="Enter your email"
                required
              />
            </div>

            <div>
              <Label htmlFor="phone">Phone Number</Label>
              <Input
                id="phone"
                type="tel"
                value={formData.phone}
                onChange={(e) => handleInputChange('phone', e.target.value)}
                placeholder="Enter your phone number"
              />
            </div>

            <div>
              <Label htmlFor="company">Company Name</Label>
              <Input
                id="company"
                value={formData.companyName}
                onChange={(e) => handleInputChange('companyName', e.target.value)}
                placeholder="Enter your company name"
              />
            </div>

            <div>
              <Label htmlFor="intent">Meeting Purpose</Label>
              <select
                id="intent"
                value={formData.intent}
                onChange={(e) => handleInputChange('intent', e.target.value)}
                className="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <option value="">What would you like to discuss?</option>
                <option value="demo">Product Demo</option>
                <option value="consultation">Sales Consultation</option>
                <option value="support">Technical Support</option>
                <option value="partnership">Partnership Discussion</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div>
              <Label htmlFor="message">Additional Information</Label>
              <Textarea
                id="message"
                value={formData.message}
                onChange={(e) => handleInputChange('message', e.target.value)}
                placeholder="Tell us more about your needs or any specific questions..."
                rows={3}
              />
            </div>

            {error && (
              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <Button
              type="submit"
              className="w-full"
              disabled={loading || !selectedSlot || !formData.name || !formData.email}
            >
              {loading ? 'Booking...' : 'Confirm Booking'}
            </Button>

            <p className="text-xs text-gray-500 text-center">
              By booking this meeting, you agree to receive email confirmations and calendar invites.
            </p>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}