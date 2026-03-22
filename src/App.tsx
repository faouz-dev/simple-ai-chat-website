import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ChatPage } from "./page/ChatPage";
import { TokenContextProvider } from "./context/token/TokenContextProvider";
import { ChatContextProvider } from "./context/chat/ChatContextProvider";

const queryClient = new QueryClient();

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TokenContextProvider>
        <ChatContextProvider>
          <ChatPage />;
        </ChatContextProvider>
      </TokenContextProvider>
    </QueryClientProvider>
  );
}

export default App;
