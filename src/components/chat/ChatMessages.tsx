import { useEffect, useRef, memo, useCallback, useMemo } from "react";
import { sanitizeInput } from "@/lib/validation";

type Message = {
  id: string;
  role: "user" | "assistant";
  content: string;
  created_at: string;
};

interface ChatMessagesProps {
  messages: Message[];
  loading: boolean;
}

// Memoized message bubble component for performance
const MessageBubble = memo(({ message }: { message: Message }) => {
  const isUser = message.role === "user";

  // Parse content for images
  const contentParts = useMemo(() => {
    if (!message.content.includes("[Image:") && !message.content.includes("[Generated Image:")) {
      return null;
    }
    return message.content.split(/(\[(?:Generated )?Image: [^\]]+\])/);
  }, [message.content]);

  const renderContent = useCallback(() => {
    if (!contentParts) {
      return (
        <p className="text-sm whitespace-pre-wrap leading-relaxed">
          {message.content}
        </p>
      );
    }

    return (
      <div className="space-y-2">
        {contentParts.map((part, idx) => {
          const imageMatch = part.match(/\[(?:Generated )?Image: ([^\]]+)\]/);
          if (imageMatch) {
            return (
              <img
                key={`${message.id}-img-${idx}`}
                src={imageMatch[1]}
                alt="Image attachment in conversation"
                className="rounded-lg max-w-full shadow-lg hover:scale-105 transition-transform"
                loading="lazy"
              />
            );
          }
          return part ? (
            <p key={`${message.id}-text-${idx}`} className="text-sm whitespace-pre-wrap">
              {part}
            </p>
          ) : null;
        })}
      </div>
    );
  }, [contentParts, message.content, message.id]);

  return (
    <div
      className={`flex ${isUser ? "justify-end" : "justify-start"}`}
      role="listitem"
    >
      <div
        className={`max-w-[80%] rounded-2xl px-4 py-3 shadow-md transition-all hover:shadow-lg ${
          isUser
            ? "bg-gradient-to-br from-primary to-secondary text-white"
            : "bg-card border border-border"
        }`}
        aria-label={`${isUser ? "Your message" : "Jessica's response"}`}
      >
        {renderContent()}
        <span className="sr-only">
          Sent at {new Date(message.created_at).toLocaleString()}
        </span>
      </div>
    </div>
  );
});

MessageBubble.displayName = "MessageBubble";

// Loading indicator component
const TypingIndicator = memo(() => (
  <div
    className="flex justify-start"
    role="status"
    aria-label="Jessica is typing"
  >
    <div className="bg-card border border-border rounded-2xl px-4 py-3 shadow-lg">
      <div className="flex items-center gap-2">
        <div className="flex gap-1" aria-hidden="true">
          <div className="w-2 h-2 rounded-full bg-primary animate-bounce" />
          <div className="w-2 h-2 rounded-full bg-primary animate-bounce [animation-delay:0.2s]" />
          <div className="w-2 h-2 rounded-full bg-primary animate-bounce [animation-delay:0.4s]" />
        </div>
        <span className="text-xs text-muted-foreground animate-pulse">
          Jessica is thinking...
        </span>
      </div>
    </div>
  </div>
));

TypingIndicator.displayName = "TypingIndicator";

const ChatMessages = ({ messages, loading }: ChatMessagesProps) => {
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, loading]);

  // Announce new messages to screen readers
  useEffect(() => {
    if (messages.length > 0) {
      const lastMessage = messages[messages.length - 1];
      if (lastMessage.role === "assistant") {
        // Create a live region announcement for screen readers
        const announcement = document.createElement("div");
        announcement.setAttribute("role", "status");
        announcement.setAttribute("aria-live", "polite");
        announcement.setAttribute("aria-atomic", "true");
        announcement.className = "sr-only";
        announcement.textContent = `Jessica says: ${lastMessage.content.substring(0, 100)}${lastMessage.content.length > 100 ? "..." : ""}`;
        document.body.appendChild(announcement);

        // Remove after announcement
        setTimeout(() => {
          document.body.removeChild(announcement);
        }, 1000);
      }
    }
  }, [messages]);

  return (
    <div
      ref={containerRef}
      className="flex-1 overflow-y-auto p-4 space-y-4"
      role="log"
      aria-label="Chat messages"
      aria-live="polite"
      aria-relevant="additions"
    >
      {messages.length === 0 && !loading && (
        <div className="text-center text-muted-foreground py-8" role="status">
          <p>No messages yet. Start a conversation with Jessica!</p>
        </div>
      )}

      <div role="list" aria-label="Message history">
        {messages.map((msg) => (
          <MessageBubble key={msg.id} message={msg} />
        ))}
      </div>

      {loading && <TypingIndicator />}

      <div ref={messagesEndRef} aria-hidden="true" />
    </div>
  );
};

export default memo(ChatMessages);
