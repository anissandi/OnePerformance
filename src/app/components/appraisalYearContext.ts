import React, { createContext, useContext } from "react";

export interface AppraisalYearContextValue {
  selectedYear: string;
  setSelectedYear: (yr: string) => void;
  activeYear: string;
  availableYears: string[];
  isHistoricalYear: boolean;
  isActiveCycleClosed: boolean;
  isHeaderCollapsed: boolean;
  setIsHeaderCollapsed: React.Dispatch<React.SetStateAction<boolean>>;
  toggleHeaderCollapsed: () => void;
}

export const AppraisalYearContext = createContext<AppraisalYearContextValue>({
  selectedYear: "2026",
  setSelectedYear: () => {},
  activeYear: "2026",
  availableYears: ["2026"],
  isHistoricalYear: false,
  isActiveCycleClosed: false,
  isHeaderCollapsed: false,
  setIsHeaderCollapsed: () => {},
  toggleHeaderCollapsed: () => {},
});

export function useSelectedAppraisalYear() {
  return useContext(AppraisalYearContext);
}
