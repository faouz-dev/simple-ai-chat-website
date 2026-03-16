import { useEffect, useState, type ReactNode } from "react";
import { tokenContext } from "./tokenContext";

export function TokenContextProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | undefined>(
    localStorage.getItem("token") ?? undefined,
  );
  const decodedToken = token
    ? JSON.parse(atob(token.split(".")[1]))
    : undefined;

  // LoadTokenIfProvided
  useEffect(() => {
    const url = new URL(window.location.href);
    if (url.searchParams.get("token")) {
      const replaceUrl = new URL(window.location.href);
      window.history.replaceState({}, "", replaceUrl.origin);
      localStorage.setItem("token", url.searchParams.get("token")!);
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setToken(url.searchParams.get("token")!);
    }
  }, []);

  return (
    <tokenContext.Provider
      value={{
        token,
        decodedToken,
        setToken: (token: string) => {
          localStorage.setItem("token", token);
          setToken(token);
        },
      }}
    >
      {children}
    </tokenContext.Provider>
  );
}
