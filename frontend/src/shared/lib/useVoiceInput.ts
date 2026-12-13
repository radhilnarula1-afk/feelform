"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { apiFetch } from "@/shared/lib/api";

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read audio recording"));
    reader.onloadend = () => resolve(String(reader.result || ""));
    reader.readAsDataURL(blob);
  });
}

export function useVoiceInput(onTranscript: (text: string) => void) {
  const [listening, setListening] = useState(false);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const onTranscriptRef = useRef(onTranscript);
  onTranscriptRef.current = onTranscript;

  const stopTracks = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  }, []);

  const stopListening = useCallback(() => {
    if (recorderRef.current && recorderRef.current.state !== "inactive") {
      recorderRef.current.stop();
    } else {
      stopTracks();
      setListening(false);
    }
  }, [stopTracks]);

  useEffect(() => {
    return () => {
      try {
        if (recorderRef.current && recorderRef.current.state !== "inactive") {
          recorderRef.current.stop();
        }
      } catch {
        // ignore cleanup errors
      }
      stopTracks();
    };
  }, [stopTracks]);

  const toggleListening = useCallback(async () => {
    if (listening) {
      stopListening();
      return;
    }

    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      toast.error("Microphone recording is not supported in this browser.");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];

      const mimeType = MediaRecorder.isTypeSupported("audio/webm")
        ? "audio/webm"
        : "audio/mp4";
      const recorder = new MediaRecorder(stream, { mimeType });
      recorderRef.current = recorder;

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      recorder.onstop = async () => {
        setListening(false);
        stopTracks();
        const blob = new Blob(chunksRef.current, { type: mimeType });
        chunksRef.current = [];
        if (blob.size < 400) return;

        const toastId = toast.loading("Transcribing with Groq Whisper...");
        try {
          const audioBase64 = await blobToBase64(blob);
          const res = await apiFetch<{ text: string }>("/ai/transcribe", {
            method: "POST",
            body: JSON.stringify({ audio_base64: audioBase64, mime_type: mimeType }),
          });
          toast.dismiss(toastId);
          if (res.text) {
            onTranscriptRef.current(res.text);
          } else {
            toast.info("No speech detected.");
          }
        } catch (err) {
          toast.dismiss(toastId);
          toast.error(err instanceof Error ? err.message : "Voice transcription failed");
        }
      };

      recorder.start();
      setListening(true);
      toast.info("Listening... click the mic again when done.");
    } catch {
      stopTracks();
      setListening(false);
      toast.error("Microphone access denied.");
    }
  }, [listening, stopListening, stopTracks]);

  return { listening, toggleListening, stopListening };
}
