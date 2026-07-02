import React, { createContext, useContext, useEffect, useState } from 'react';

// Common structure required by our Document Intelligence Pipeline
export interface EmailContextData {
  subject: string;
  sender: string;
  recipients: string[];
  body: string;
  bodyText?: string;
  bodyHtml?: string;
  messageId?: string;
  threadId?: string;
  receivedTime?: string;
  attachment: {
    filename: string;
    mimeType: string;
    sizeBytes: number;
    // In a real app we'd need a URL or base64 data to download it.
  } | null;
}

interface EmailProviderContextType {
  emailData: EmailContextData | null;
  loading: boolean;
  error: string | null;
  providerType: 'simulation' | 'sigma';
}

const EmailContext = createContext<EmailProviderContextType>({
  emailData: null,
  loading: true,
  error: null,
  providerType: 'simulation',
});

export const useEmailContext = () => useContext(EmailContext);

// ----------------------------------------------------
// 1. Simulation Provider
// ----------------------------------------------------
const useSimulationProvider = () => {
  const [emailData, setEmailData] = useState<EmailContextData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simulate network delay
    const timer = setTimeout(() => {
      setEmailData({
        subject: "Q3 Project Proposal - FileSense",
        sender: "alice@techcorp.com",
        recipients: ["bob@startup.com"],
        body: "Hi Bob, please find attached the proposal for Q3.",
        attachment: {
          filename: "Project_Proposal_v2_FINAL.pdf",
          mimeType: "application/pdf",
          sizeBytes: 154200,
        },
      });
      setLoading(false);
    }, 500);
    return () => clearTimeout(timer);
  }, []);

  return { emailData, loading, error: null };
};

// ----------------------------------------------------
// 2. Sigma SDK Provider (Official ZET)
// ----------------------------------------------------
import { SigmaAdapter } from './SigmaAdapter';

const useSigmaProvider = () => {
  const [emailData, setEmailData] = useState<EmailContextData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    const initSigma = async () => {
      try {
        const context = await SigmaAdapter.getEmailContext();
        if (isMounted) {
          setEmailData(context);
          setLoading(false);
        }
      } catch (err: any) {
        if (isMounted) {
          setError(err.message || "Failed to initialize Sigma Mail SDK");
          setLoading(false);
        }
      }
    };

    initSigma();

    return () => {
      isMounted = false;
    };
  }, []);

  return { emailData, loading, error };
};

// ----------------------------------------------------
// Exported Adapter
// ----------------------------------------------------
export const EmailProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const isSigmaAvailable = SigmaAdapter.isAvailable();
  
  // Conditionally choose which hook's logic to rely on.
  // We can't conditionally call hooks, so we call both and just select the result.
  const simulationState = useSimulationProvider();
  const sigmaState = useSigmaProvider();

  const currentState = isSigmaAvailable ? { ...sigmaState, providerType: 'sigma' as const } : { ...simulationState, providerType: 'simulation' as const };

  return (
    <EmailContext.Provider value={currentState}>
      {children}
    </EmailContext.Provider>
  );
};
