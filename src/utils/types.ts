export type OnSendMessage = ({
  textContent,
  setTextContent,
}: {
  textContent: string;
  setTextContent: React.Dispatch<React.SetStateAction<string>>;
}) => void;

export type Message = { from: "user" | "ai"; textContent: string };

export type Chat = { id: string; title: string }[];

export type RequestStatus = "pending" | "error" | "success";
