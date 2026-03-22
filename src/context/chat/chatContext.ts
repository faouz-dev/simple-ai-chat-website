import { createContext } from "react";
import type { Chat, RequestStatus } from "../../utils/types";

export default createContext<
  | {
      chatId: string;
      setChatId: (id: string) => void;
      chatHistory: Chat[] | null;
      historyRequestStatus: RequestStatus;
      initNewChat: (chat: Chat) => void;
      onNewChat: (call: () => void) => () => void;
    }
  | undefined
>(undefined);
