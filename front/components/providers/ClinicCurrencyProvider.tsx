"use client";

import React, { createContext, useContext } from "react";
import { selectIsAuthenticated } from "@/features/auth/authSelectors";
import { useAppSelector } from "@/redux/hooks";
import { useGetMyClinicQuery } from "@/services/api/clinicApi";

interface ClinicCurrency {
  currency: string;
  currencySymbol: string;
}

const DEFAULT_CURRENCY: ClinicCurrency = {
  currency: "EGP",
  currencySymbol: "ج.م",
};

const ClinicCurrencyContext = createContext<ClinicCurrency>(DEFAULT_CURRENCY);

export function useClinicCurrency() {
  return useContext(ClinicCurrencyContext);
}

export default function ClinicCurrencyProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const { data } = useGetMyClinicQuery(undefined, { skip: !isAuthenticated });
  const clinic = data?.data;
  const value = {
    currency: clinic?.currency || DEFAULT_CURRENCY.currency,
    currencySymbol: clinic?.currencySymbol || DEFAULT_CURRENCY.currencySymbol,
  };

  return (
    <ClinicCurrencyContext.Provider value={value}>
      {children}
    </ClinicCurrencyContext.Provider>
  );
}
