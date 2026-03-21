import { createContext } from "react";

export default createContext<
  | {
      chatId: string;
      setChatId: (id: string) => void;
    }
  | undefined
>(undefined);
