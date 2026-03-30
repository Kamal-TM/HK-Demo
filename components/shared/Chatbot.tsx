




'use client';

import React, { useEffect } from 'react';

/**
 * Zoho SalesIQ Chat Component
 * 
 * This component initializes and manages Zoho SalesIQ chat integration.
 * The Zoho SalesIQ script must be loaded in your layout (see app/layout.tsx)
 */

// Extend Window interface to include Zoho SalesIQ
declare global {
  interface Window {
    $zoho: {
      salesiq: {
        widgetcode: string;
        values: Record<string, unknown>;
        ready: () => void;
        visitor: {
          setting: (data: {
            name?: string;
            email?: string;
            phone?: string;
            country?: string;
            [key: string]: unknown;
          }) => void;
        };
        floatwindow: {
          visible: (action: 'show' | 'hide') => void;
        };
      };
    };
  }
}

export default function Chatbot() {
  useEffect(() => {
    // Initialize Zoho SalesIQ when component mounts
    initializeZohoChatbot();
  }, []);

  const initializeZohoChatbot = () => {
    // Check if Zoho SalesIQ is already loaded
    if (typeof window !== 'undefined' && window.$zoho && window.$zoho.salesiq) {
      try {
        // Optionally configure Zoho SalesIQ
        window.$zoho.salesiq.visitor.setting(
          {
            'name': 'Home Konnect',
            'email': '',
            'phone': '',
            'country': 'India',
          }
        );
      } catch (error) {
        console.log('Zoho SalesIQ already initialized or configured');
      }
    } else {
      if (typeof window !== 'undefined') {
        console.warn('Zoho SalesIQ script not loaded yet. Make sure to add the script to your layout.');
      }
    }
  };

  const invokeChat = () => {
    if (typeof window !== 'undefined' && window.$zoho && window.$zoho.salesiq) {
      try {
        window.$zoho.salesiq.floatwindow.visible('show');
      } catch (error) {
        console.error('Error invoking Zoho SalesIQ chat:', error);
      }
    } else {
      console.error('Zoho SalesIQ is not loaded yet.');
    }
  };

  // No UI needed - Zoho SalesIQ handles its own floating button
  // This component just ensures initialization
  return null;
}
