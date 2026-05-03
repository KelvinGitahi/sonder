import { useEffect, useState } from "react";
import { StreamChat } from "stream-chat";
import {
  Chat,
  Channel,
  ChannelHeader,
  ChannelList,
  MessageInput,
  MessageList,
  Thread,
  Window,
} from "stream-chat-react";
import "stream-chat-react/dist/css/v2/index.css";
import "./chat.css";

import { useChatToken } from "../hooks/useChat";
import { useAuth } from "@/features/auth";

export function ChatInterface() {
  const { user } = useAuth();
  const { data: tokenData, isLoading, isError } = useChatToken();
  const [chatClient, setChatClient] = useState<StreamChat | null>(null);

  useEffect(() => {
    if (!tokenData || !user) return;

    const client = StreamChat.getInstance(tokenData.stream_api_key);

    const connectUser = async () => {
      try {
        await client.connectUser(
          {
            id: tokenData.user_id,
            name: user.display_name || "Anonymous",
          },
          tokenData.token
        );
        setChatClient(client);
      } catch (error) {
        console.error("Failed to connect to chat:", error);
      }
    };

    connectUser();

    return () => {
      client.disconnectUser();
      setChatClient(null);
    };
  }, [tokenData, user]);

  if (isLoading || !chatClient) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <svg className="h-8 w-8 animate-spin text-primary" viewBox="0 0 24 24" fill="none">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          <p className="text-sm text-muted-foreground animate-pulse">Connecting to secure comms...</p>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <div className="text-center bg-destructive/10 border border-destructive p-6 rounded-2xl">
          <p className="text-destructive font-medium">Failed to establish secure connection.</p>
          <p className="text-sm text-destructive/80 mt-2">Please try again later.</p>
        </div>
      </div>
    );
  }

  // Filter for channels where the current user is a member
  const filters = { members: { $in: [tokenData.user_id] } };
  const sort = { last_message_at: -1 };

  return (
    <div className="h-[calc(100vh-8rem)] w-full max-w-6xl mx-auto bg-card border border-border rounded-2xl overflow-hidden shadow-2xl flex animate-in fade-in zoom-in-95 duration-500">
      <Chat client={chatClient} theme="str-chat__theme-dark">
        <div className="w-1/3 border-r border-border hidden md:block">
          <ChannelList 
            filters={filters} 
            sort={sort as any} 
            options={{ state: true, presence: true, limit: 10 }} 
          />
        </div>
        <div className="flex-1 h-full">
          <Channel>
            <Window>
              <ChannelHeader />
              <MessageList />
              <MessageInput focus />
            </Window>
            <Thread />
          </Channel>
        </div>
      </Chat>
    </div>
  );
}
