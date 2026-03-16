import { default as axios } from "axios";
import type { History } from "../utils/types";

const apiUrl = import.meta.env.VITE_ENV_GEM_AI_API as string;

export async function postMessage(message: string, token: string) {
  const response = await axios.post(
    apiUrl + "zokou-gem/message",
    {
      textContent: message,
    },
    { headers: { Authorization: "Bearer " + token } },
  );

  console.log(response.data);
  return response.data.data.text as string;
}

export async function getHistory(token: string, openedChatId?: string) {
  const url = new URL(apiUrl + "zokou-gem/history");

  await new Promise((res) => {
    setTimeout(res, 5000);
  });

  if (openedChatId) url.searchParams.append("openedChatId", openedChatId);

  const result = await axios.get(url.href, {
    headers: { Authorization: "Bearer " + token },
  });

  return result.data.data as History;
}
