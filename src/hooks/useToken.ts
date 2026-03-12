import { useState } from "react";

export function useToken() {
  const [token, setToken] = useState<string | undefined>(
    localStorage.getItem("token") ?? undefined,
  );
  const decodedToken = token
    ? JSON.parse(atob(token.split(".")[1]))
    : undefined;

  return {
    token,
    decodedToken,
    setToken: (token: string) => {
      localStorage.setItem("token", token);
      setToken(token);
    },
  };
}
