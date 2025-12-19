import { memo, useCallback, useRef, useEffect } from "react";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Send } from "lucide-react";
import VoiceInput from "./VoiceInput";
import ImageUpload from "./ImageUpload";
import { MAX_MESSAGE_LENGTH } from "@/lib/constants";

interface ChatInputProps {
  input: string;
  loading: boolean;
  onInputChange: (value: string) => void;
  onSend: () => void;
  onImageUploaded?: (url: string) => void;
}

const ChatInput = memo(({
  input,
  loading,
  onInputChange,
  onSend,
  onImageUploaded
}: ChatInputProps) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Focus textarea on mount
  useEffect(() => {
    if (!loading && textareaRef.current) {
      textareaRef.current.focus();
    }
  }, [loading]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (input.trim() && !loading) {
        onSend();
      }
    }
  }, [input, loading, onSend]);

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    // Enforce max length
    if (value.length <= MAX_MESSAGE_LENGTH) {
      onInputChange(value);
    }
  }, [onInputChange]);

  const handleVoiceTranscript = useCallback((transcript: string) => {
    onInputChange(transcript);
    // Focus the textarea after voice input
    textareaRef.current?.focus();
  }, [onInputChange]);

  const handleImageUpload = useCallback((url: string) => {
    onImageUploaded?.(url);
  }, [onImageUploaded]);

  const handleSendClick = useCallback(() => {
    if (input.trim() && !loading) {
      onSend();
    }
  }, [input, loading, onSend]);

  const isOverLimit = input.length > MAX_MESSAGE_LENGTH * 0.9;
  const canSend = input.trim().length > 0 && !loading;

  return (
    <div
      className="bg-card/80 backdrop-blur-sm border-t border-border p-4"
      role="form"
      aria-label="Message input form"
    >
      <div className="max-w-4xl mx-auto flex gap-2">
        {/* Action buttons */}
        <div className="flex gap-2 shrink-0" role="toolbar" aria-label="Message actions">
          <VoiceInput
            onTranscript={handleVoiceTranscript}
            disabled={loading}
          />
          <ImageUpload
            onImageUploaded={handleImageUpload}
            disabled={loading}
          />
        </div>

        {/* Text input */}
        <div className="flex-1 relative">
          <Textarea
            ref={textareaRef}
            value={input}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            placeholder="Message Jessica..."
            className="resize-none min-h-[60px] max-h-[200px] pr-16"
            disabled={loading}
            aria-label="Message input"
            aria-describedby="char-count"
            maxLength={MAX_MESSAGE_LENGTH}
          />
          {input.length > 0 && (
            <span
              id="char-count"
              className={`absolute bottom-2 right-2 text-xs ${
                isOverLimit ? "text-destructive" : "text-muted-foreground"
              }`}
              aria-live="polite"
            >
              {input.length}/{MAX_MESSAGE_LENGTH}
            </span>
          )}
        </div>

        {/* Send button */}
        <Button
          onClick={handleSendClick}
          disabled={!canSend}
          className="bg-gradient-to-br from-primary to-secondary hover:opacity-90 transition-opacity h-[60px] px-6 shrink-0"
          aria-label="Send message"
          aria-busy={loading}
        >
          <Send className="w-5 h-5" aria-hidden="true" />
        </Button>
      </div>

      {/* Keyboard hint */}
      <p className="sr-only">
        Press Enter to send your message. Press Shift+Enter for a new line.
      </p>
    </div>
  );
});

ChatInput.displayName = "ChatInput";

export default ChatInput;
