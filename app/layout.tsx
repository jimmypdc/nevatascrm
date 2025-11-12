import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "NevatasCRM - AI-Enhanced CRM with Smart Booking",
  description: "The intelligent CRM solution with built-in Voiceflow chatbot for automatic appointment booking and AI-powered lead management.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <Providers>
          {children}
          {/* Voiceflow Chat Widget - Only load if valid project ID is provided */}
          {process.env.NEXT_PUBLIC_VOICEFLOW_PROJECT_ID && 
           process.env.NEXT_PUBLIC_VOICEFLOW_PROJECT_ID !== 'your-voiceflow-project-id' &&
           /^[0-9a-fA-F]{24}$/.test(process.env.NEXT_PUBLIC_VOICEFLOW_PROJECT_ID) && (
          <script
            type="text/javascript"
            dangerouslySetInnerHTML={{
              __html: `
                (function(d, t) {
                  var v = d.createElement(t), s = d.getElementsByTagName(t)[0];
                  v.onload = function() {
                    try {
                      window.voiceflow.chat.load({
                        verify: { projectID: "${process.env.NEXT_PUBLIC_VOICEFLOW_PROJECT_ID}" },
                        url: 'https://general-runtime.voiceflow.com',
                        versionID: 'production',
                        assistant: {
                          title: 'NevatasCRM Assistant',
                          description: 'Book a meeting or get help with our CRM',
                          color: '#2563eb'
                        }
                      });
                    } catch (error) {
                      console.warn('Failed to load Voiceflow widget:', error);
                    }
                  }
                  v.src = "https://cdn.voiceflow.com/widget/bundle.mjs"; 
                  v.type = "text/javascript"; 
                  s.parentNode.insertBefore(v, s);
                })(document, 'script');
              `,
            }}
          />
          )}
        </Providers>
      </body>
    </html>
  );
}
