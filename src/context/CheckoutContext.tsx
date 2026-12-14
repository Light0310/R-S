import React, { createContext, useCallback, useContext, useState } from 'react';
import { Language } from '../types';

export type PlanId = 'trial' | '1month' | '6months' | '12months';

export interface CheckoutOpenOptions {
  planId?: PlanId;
  devices?: 1 | 2;
  currencySymbol?: string;
  currencyCode?: string;
  contextNote?: string;
}

interface CheckoutContextValue {
  isOpen: boolean;
  options: CheckoutOpenOptions;
  openCheckout: (opts?: CheckoutOpenOptions) => void;
  closeCheckout: () => void;
  currentLang: Language;
  setCurrentLang: (lang: Language) => void;
}

const CheckoutContext = createContext<CheckoutContextValue | null>(null);

export function CheckoutProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [options, setOptions] = useState<CheckoutOpenOptions>({ planId: '12months', devices: 1 });
  const [currentLang, setCurrentLang] = useState<Language>('en');

  const openCheckout = useCallback((opts?: CheckoutOpenOptions) => {
    setOptions({
      planId: opts?.planId || '12months',
      devices: opts?.devices || 1,
      currencySymbol: opts?.currencySymbol || '€',
      currencyCode: opts?.currencyCode || 'EUR',
      contextNote: opts?.contextNote,
    });
    setIsOpen(true);
  }, []);

  const closeCheckout = useCallback(() => setIsOpen(false), []);

  return (
    <CheckoutContext.Provider
      value={{
        isOpen,
        options,
        openCheckout,
        closeCheckout,
        currentLang,
        setCurrentLang,
      }}
    >
      {children}
    </CheckoutContext.Provider>
  );
}

export function useCheckout() {
  const ctx = useContext(CheckoutContext);
  if (!ctx) {
    throw new Error('useCheckout must be used within CheckoutProvider');
  }
  return ctx;
}
