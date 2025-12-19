import { useState, useRef, useCallback, useEffect, memo } from "react";
import { Button } from "@/components/ui/button";
import { Mic, MicOff, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { SpeechRecognition, SpeechRecognitionEvent, SpeechRecognitionErrorEvent } from "@/types/speech-recognition";

interface VoiceInputProps {
  onTranscript: (text: string) => void;
  disabled?: boolean;
}

// Check for browser support
const getSpeechRecognition = (): SpeechRecognition | null => {
  if (typeof window === "undefined") return null;

  const SpeechRecognitionClass = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (SpeechRecognitionClass) {
    return new SpeechRecognitionClass();
  }
  return null;
};

const VoiceInput = memo(({ onTranscript, disabled }: VoiceInputProps) => {
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSupported, setIsSupported] = useState(true);
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const { toast } = useToast();

  // Check for speech recognition support on mount
  useEffect(() => {
    const recognition = getSpeechRecognition();
    setIsSupported(recognition !== null);
    if (recognition) {
      recognitionRef.current = recognition;
    }

    return () => {
      // Cleanup on unmount
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          // Ignore errors during cleanup
        }
      }
    };
  }, []);

  const startRecording = useCallback(async () => {
    try {
      // Request microphone permission first
      await navigator.mediaDevices.getUserMedia({ audio: true });

      const recognition = getSpeechRecognition();
      if (!recognition) {
        toast({
          title: "Not Supported",
          description: "Voice input is not supported in your browser. Please try Chrome or Edge.",
          variant: "destructive",
        });
        return;
      }

      recognitionRef.current = recognition;
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = "en-US";

      recognition.onresult = (event: SpeechRecognitionEvent) => {
        const transcript = event.results[0][0].transcript;
        onTranscript(transcript);
        setIsRecording(false);
        setIsProcessing(false);

        toast({
          title: "Voice captured",
          description: `"${transcript.substring(0, 50)}${transcript.length > 50 ? "..." : ""}"`,
        });
      };

      recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
        console.error("Speech recognition error:", event.error);

        let errorMessage = "Could not process voice input";
        switch (event.error) {
          case "no-speech":
            errorMessage = "No speech detected. Please try again.";
            break;
          case "audio-capture":
            errorMessage = "No microphone detected.";
            break;
          case "not-allowed":
            errorMessage = "Microphone access denied. Please allow microphone access.";
            break;
          case "network":
            errorMessage = "Network error. Please check your connection.";
            break;
        }

        toast({
          title: "Voice Input Error",
          description: errorMessage,
          variant: "destructive",
        });

        setIsRecording(false);
        setIsProcessing(false);
      };

      recognition.onend = () => {
        setIsRecording(false);
      };

      recognition.start();
      setIsRecording(true);

      toast({
        title: "Listening...",
        description: "Speak now. Click the button again to stop.",
      });
    } catch (error) {
      console.error("Error starting recording:", error);

      let errorMessage = "Could not access microphone";
      if (error instanceof DOMException) {
        if (error.name === "NotAllowedError") {
          errorMessage = "Microphone access denied. Please allow microphone access in your browser settings.";
        } else if (error.name === "NotFoundError") {
          errorMessage = "No microphone found. Please connect a microphone.";
        }
      }

      toast({
        title: "Microphone Error",
        description: errorMessage,
        variant: "destructive",
      });
    }
  }, [onTranscript, toast]);

  const stopRecording = useCallback(() => {
    if (recognitionRef.current && isRecording) {
      try {
        recognitionRef.current.stop();
        setIsProcessing(true);
      } catch {
        setIsRecording(false);
        setIsProcessing(false);
      }
    }
  }, [isRecording]);

  const toggleRecording = useCallback(() => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  }, [isRecording, startRecording, stopRecording]);

  // Don't render if not supported
  if (!isSupported) {
    return null;
  }

  const buttonLabel = isRecording
    ? "Stop recording"
    : isProcessing
      ? "Processing voice..."
      : "Start voice input";

  return (
    <Button
      onClick={toggleRecording}
      disabled={disabled || isProcessing}
      variant={isRecording ? "destructive" : "ghost"}
      size="icon"
      className="shrink-0"
      aria-label={buttonLabel}
      aria-pressed={isRecording}
      title={buttonLabel}
    >
      {isProcessing ? (
        <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
      ) : isRecording ? (
        <MicOff className="w-5 h-5" aria-hidden="true" />
      ) : (
        <Mic className="w-5 h-5" aria-hidden="true" />
      )}
      <span className="sr-only">{buttonLabel}</span>
    </Button>
  );
});

VoiceInput.displayName = "VoiceInput";

export default VoiceInput;
