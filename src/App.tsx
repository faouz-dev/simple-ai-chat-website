import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ChatPage } from "./page/ChatPage";
import { TokenContextProvider } from "./context/token/TokenContextProvider";

const queryClient = new QueryClient();

function App() {
  return (
    <TokenContextProvider>
      <QueryClientProvider client={queryClient}>
        <ChatPage />;
      </QueryClientProvider>
    </TokenContextProvider>
  );
}

export default App;
