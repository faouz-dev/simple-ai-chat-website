export type OnSendMessage = ({
  textContent,
  setTextContent,
}: {
  textContent: string;
  setTextContent: React.Dispatch<React.SetStateAction<string>>;
}) => void;

export type Message = { from: "user" | "ai"; textContent: string };

export type History = {
  history: { id: string; text: string }[];
  chat?: { role: "user" | "ai"; text: string }[];
};

export type RequestStatus = "pending" | "error" | "success";
