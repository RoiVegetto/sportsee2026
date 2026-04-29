import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import type { UserProfile } from "../mocks/sportSeeMock";

export interface WeekRange {
  startWeek: string;
  endWeek: string;
}

interface AppState {
  isAuthenticated: boolean;
  userProfile: UserProfile | null;
  weekRange: WeekRange;
}

interface AppContextValue extends AppState {
  setWeekRange: (weekRange: WeekRange) => void;
  setAuthState: (isAuthenticated: boolean, userProfile?: UserProfile | null) => void;
}

interface AppProviderProps {
  children: ReactNode;
  initialState: {
    isAuthenticated: boolean;
    userProfile: UserProfile | null;
  };
}

const AppContext = createContext<AppContextValue | null>(null);

function toIsoDate(value: Date): string {
  return value.toISOString().split("T")[0];
}

function getDefaultWeekRange(referenceDate = new Date()): WeekRange {
  const endDate = new Date(referenceDate);
  const startDate = new Date(referenceDate);
  startDate.setDate(startDate.getDate() - 6);

  return {
    startWeek: toIsoDate(startDate),
    endWeek: toIsoDate(endDate),
  };
}

export function AppProvider({ children, initialState }: AppProviderProps) {
  const [isAuthenticated, setIsAuthenticated] = useState(initialState.isAuthenticated);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(initialState.userProfile);
  const [weekRange, setWeekRange] = useState<WeekRange>(getDefaultWeekRange());

  const setAuthState = useCallback(
    (nextIsAuthenticated: boolean, nextUserProfile: UserProfile | null = null) => {
      setIsAuthenticated(nextIsAuthenticated);
      setUserProfile(nextIsAuthenticated ? nextUserProfile : null);
    },
    [],
  );

  const value = useMemo<AppContextValue>(
    () => ({
      isAuthenticated,
      userProfile,
      weekRange,
      setWeekRange,
      setAuthState,
    }),
    [isAuthenticated, userProfile, weekRange, setAuthState],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppContext(): AppContextValue {
  const context = useContext(AppContext);

  if (!context) {
    throw new Error("useAppContext must be used within AppProvider");
  }

  return context;
}
