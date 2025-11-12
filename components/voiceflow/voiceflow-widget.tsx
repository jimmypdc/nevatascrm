"use client";

import { useEffect } from "react";

interface VoiceflowWidgetProps {
  /** Voiceflow project ID */
  projectId: string;
  /** Runtime endpoint URL */
  runtimeEndpoint?: string;
  /** Widget configuration */
  config?: {
    /** Primary brand color */
    color?: string;
    /** Widget position */
    position?: "bottom-right" | "bottom-left" | "top-right" | "top-left";
    /** Widget size */
    size?: "small" | "medium" | "large";
    /** Auto-open widget */
    autoOpen?: boolean;
    /** Launch message */
    launchMessage?: string;
  };
  /** User context to pass to chatbot */
  userContext?: {
    /** User's timezone */
    timezone?: string;
    /** Current page URL */
    pageUrl?: string;
    /** UTM parameters */
    utm?: {
      source?: string;
      medium?: string;
      campaign?: string;
    };
  };
}

interface VoiceflowConfig {
  verify: { projectID: string };
  url: string;
  versionID: string;
  assistant?: {
    stylesheet?: string;
  };
  launch?: {
    message?: string;
  };
  render?: {
    mode: string;
    target: HTMLElement | null;
  };
  session?: {
    persist?: boolean;
    userID?: string;
  };
  user?: Record<string, string | number | boolean>;
}

interface VoiceflowInteractionPayload {
  type: string;
  payload: Record<string, unknown> | string;
}

declare global {
  interface Window {
    voiceflow?: {
      chat: {
        load: (config: VoiceflowConfig) => void;
        open: () => void;
        close: () => void;
        interact: (payload: VoiceflowInteractionPayload) => void;
      };
    };
  }
}

export function VoiceflowWidget({
  projectId,
  runtimeEndpoint = "https://general-runtime.voiceflow.com",
  config = {},
  userContext = {}
}: VoiceflowWidgetProps) {
  useEffect(() => {
    // Validate project ID format (24-character hex string)
    const isValidProjectId = /^[0-9a-fA-F]{24}$/.test(projectId);
    
    if (!isValidProjectId) {
      console.warn('Voiceflow widget not loaded: Invalid project ID format. Expected 24-character hex string.');
      return;
    }

    // Don't load if already loaded
    if (window.voiceflow) {
      return;
    }

    // Create script element
    const script = document.createElement("script");
    script.src = "https://cdn.voiceflow.com/widget/bundle.mjs";
    script.type = "text/javascript";
    script.async = true;

    // Configure the widget once loaded
    script.onload = () => {
      if (window.voiceflow) {
        const widgetConfig = {
          verify: { projectID: projectId },
          url: runtimeEndpoint,
          versionID: "production",
          assistant: {
            stylesheet: `
              .vfrc-chat--container {
                z-index: 9999;
              }
              .vfrc-launcher {
                background-color: ${config.color || "#3B82F6"};
                box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
              }
              .vfrc-launcher:hover {
                background-color: ${config.color || "#2563EB"};
              }
            `,
          },
          launch: {
            message: config.launchMessage || "Hi! I'm here to help you schedule a meeting. How can I assist you?",
          },
          render: {
            mode: "embedded",
            target: null,
          },
          session: {
            persist: true,
            // Pass user context to the session
            userID: userContext.pageUrl ? btoa(userContext.pageUrl).slice(0, 16) : undefined,
          },
          // Custom user context
          user: {
            timezone: userContext.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone,
            pageUrl: userContext.pageUrl || window.location.href,
            ...userContext.utm,
          }
        };

        window.voiceflow.chat.load(widgetConfig);

        // Auto-open if configured
        if (config.autoOpen && window.voiceflow) {
          setTimeout(() => {
            window.voiceflow?.chat.open();
          }, 1000);
        }
      }
    };

    // Add to document
    document.head.appendChild(script);

    // Cleanup function
    return () => {
      // Remove script if component unmounts
      if (script.parentNode) {
        script.parentNode.removeChild(script);
      }
    };
  }, [projectId, runtimeEndpoint, config, userContext]);

  // Component doesn't render anything visible
  return null;
}

// Hook for interacting with the Voiceflow widget
export function useVoiceflowWidget() {
  const open = () => {
    if (window.voiceflow) {
      window.voiceflow.chat.open();
    }
  };

  const close = () => {
    if (window.voiceflow) {
      window.voiceflow.chat.close();
    }
  };

  const sendMessage = (message: string) => {
    if (window.voiceflow) {
      window.voiceflow.chat.interact({
        type: "text",
        payload: message,
      });
    }
  };

  const sendEvent = (event: string, payload?: Record<string, unknown>) => {
    if (window.voiceflow) {
      window.voiceflow.chat.interact({
        type: "intent",
        payload: {
          intent: { name: event },
          entities: payload || {},
        },
      });
    }
  };

  return {
    open,
    close,
    sendMessage,
    sendEvent,
    isLoaded: !!window.voiceflow,
  };
}