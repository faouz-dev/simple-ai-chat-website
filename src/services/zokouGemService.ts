import { default as axios } from "axios";

export async function postMessage(message: string, token: string) {
  const response = await axios.post(
    "http://localhost:3000/api/v1/zokou-gem/message",
    {
      textContent: message,
    },
    { headers: { Authorization: "Bearer " + token } },
  );

  console.log(response.data);
  return response.data.data.text as string;
}
