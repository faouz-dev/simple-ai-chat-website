import { default as axios, AxiosError } from "axios";
import type { Chat, Message } from "../utils/types";

const apiUrl = import.meta.env.VITE_ENV_GEM_AI_API as string;

export async function postMessage(
  {
    message,
    chatId,
    history,
  }: { message: string; chatId?: string; history?: Message[] },
  token?: string,
) {
  try {
    const response = await axios.post(
      apiUrl + "zokou-gem/message",
      {
        textContent: message,
        chatId,
        history: history
          ? history?.map((h) => ({ from: h.from, text: h.textContent }))
          : undefined,
      },
      { headers: token ? { Authorization: "Bearer " + token } : undefined },
    );

    console.log(response.data);
    if (!response.data.success) throw new Error(response.data.message);
    return response.data.data as { textContent: string; chat?: Chat };
  } catch (error) {
    if (error instanceof AxiosError) {
      throw "An Excepted error occured";
    } else {
      throw (error as Error).message;
    }
  }
}

export async function getHistory(token: string) {
  try {
    const url = new URL(apiUrl + "zokou-gem/history");

    // if (openedChatId) url.searchParams.append("openedChatId", openedChatId);
    const result = await axios.get(url.href, {
      headers: { Authorization: "Bearer " + token },
    });
    if (!result.data.success) throw new Error(result.data.message);
    return result.data.data as Chat[];
  } catch (error) {
    if (error instanceof AxiosError) {
      throw "An Excepted error occured";
    } else {
      throw (error as Error).message;
    }
  }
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
  if (!response.data.success) throw new Error(response.data.message);
  return response.data.data as Message[];
}
