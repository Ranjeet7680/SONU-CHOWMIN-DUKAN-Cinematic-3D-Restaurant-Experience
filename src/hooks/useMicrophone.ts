"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type MicPermissionState =
  | "idle"
  | "requesting"
  | "granted"
  | "denied"
  | "unsupported";

export function useMicrophone() {
  const streamRef = useRef<MediaStream | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [permission, setPermission] = useState<MicPermissionState>("idle");
  const [muted, setMuted] = useState(false);

  const stopMicrophone = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setStream(null);
    setMuted(false);
  }, []);

  const requestMicrophone = useCallback(async (): Promise<MediaStream | null> => {
    if (
      typeof navigator === "undefined" ||
      !navigator.mediaDevices ||
      !navigator.mediaDevices.getUserMedia
    ) {
      setPermission("unsupported");
      return null;
    }

    setPermission("requesting");
    try {
      const media = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
      streamRef.current = media;
      setStream(media);
      setPermission("granted");
      setMuted(false);
      return media;
    } catch {
      setPermission("denied");
      return null;
    }
  }, []);

  const toggleMute = useCallback(() => {
    if (!streamRef.current) return;
    const nextMuted = !muted;
    streamRef.current.getAudioTracks().forEach((t) => {
      t.enabled = !nextMuted;
    });
    setMuted(nextMuted);
  }, [muted]);

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
    };
  }, []);

  return {
    stream,
    permission,
    muted,
    requestMicrophone,
    stopMicrophone,
    toggleMute,
  };
}
