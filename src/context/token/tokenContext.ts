import { createContext } from "react";

export const tokenContext = createContext<
  | undefined
  | {
      token: string | undefined;
      decodedToken: { uuid: string } | undefined;
      setToken: (token: string) => void;
    }
>(undefined);
