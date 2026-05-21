import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from 'react';

type FirstInstallTourContextValue = {
  isTourBlocking: boolean;
  setTourBlocking: (blocking: boolean) => void;
};

const FirstInstallTourContext =
  createContext<FirstInstallTourContextValue | null>(null);

export function FirstInstallTourProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isTourBlocking, setIsTourBlocking] = useState(false);

  const setTourBlocking = useCallback((blocking: boolean) => {
    setIsTourBlocking(blocking);
  }, []);

  const value = useMemo(
    () => ({
      isTourBlocking,
      setTourBlocking,
    }),
    [isTourBlocking, setTourBlocking],
  );

  return (
    <FirstInstallTourContext.Provider value={value}>
      {children}
    </FirstInstallTourContext.Provider>
  );
}

export function useFirstInstallTour(): FirstInstallTourContextValue {
  const ctx = useContext(FirstInstallTourContext);
  if (!ctx) {
    throw new Error(
      'useFirstInstallTour must be used within FirstInstallTourProvider',
    );
  }
  return ctx;
}
