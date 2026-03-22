import { default as axios } from "axios";
import type { Chat, Message } from "../utils/types";

const apiUrl = import.meta.env.VITE_ENV_GEM_AI_API as string;

export async function postMessage(
  { message, chatId }: { message: string; chatId?: string },
  token: string,
) {
  const response = await axios.post(
    apiUrl + "zokou-gem/message",
    {
      textContent: message,
      chatId,
    },
    { headers: { Authorization: "Bearer " + token } },
  );

  console.log(response.data);
  return response.data.data as { textContent: string; chat?: Chat };
}

export async function getHistory(token: string) {
  const url = new URL(apiUrl + "zokou-gem/history");

  await new Promise((res) => {
    setTimeout(res, 5000);
  });

  // if (openedChatId) url.searchParams.append("openedChatId", openedChatId);

  const result = await axios.get(url.href, {
    headers: { Authorization: "Bearer " + token },
  });

  return result.data.data as Chat[];
}

export async function getChatMessageHistory(chatId: string, token: string) {
  const response = await axios.get(
    apiUrl + "zokou-gem/load-chat-message?id=" + chatId,
    {
      headers: {
        Authorization: "Bearer " + token,
      },
    },
  );

  return response.data.data as Message[];
}
