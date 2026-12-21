import { createContext, useContext } from "react";

export interface PayRequest {
  label: string;
  amount: number;
  onPaid: () => void;
}

/** App-wide actions provided by the shell (announcer, sheets, drawer). */
export interface Ui {
  announce: (message: string) => void;
  pay: (request: PayRequest) => void;
  survey: () => void;
  qr: (placeId: string) => void;
  openDrawer: () => void;
  openOnboarding: () => void;
  notify: () => void;
}

export const UiContext = createContext<Ui | null>(null);
/** Element inside the phone frame where dialogs are portalled. */
export const PortalContext = createContext<HTMLElement | null>(null);

export function useUi(): Ui {
  const ui = useContext(UiContext);
  if (!ui) throw new Error("useUi must be used inside the RIFQ shell");
  return ui;
}
