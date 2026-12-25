import { stream } from "../../../interviewer/audio";
import { useCallback, useEffect, useRef, useState } from "react";

const api = (import.meta.env.VITE_AI_SERVICE_URL || "/ai-api").replace(/\/$/, "") + "/api/v1/tts";
const storageKey = "interview.voice.vieneu.v3";
const unavailable = "Không kết nối được VieNeu. Kiểm tra dịch vụ AI hoặc chọn eSpeak NG.";

export function useVieNeu(setSpeaking) {
  const [voices, setVoices] = useState([]);
  const [selectedVoice, select] = useState(() => {
    try { return localStorage.getItem(storageKey) || "Hải Đăng"; }
    catch { return "Hải Đăng"; }
  });
  const [loading, setLoading] = useState(true);
  const [catalogError, setCatalogError] = useState("");
  const [error, setError] = useState("");
  const [generating, setGenerating] = useState(false);
  const [attempt, retry] = useState(0);
  const current = useRef(null);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setCatalogError("");
    fetch(api + "/voices", { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error();
        const result = await response.json();
        if (!result.voices?.length) throw new Error();
        if (controller.signal.aborted) return;
        setVoices(result.voices);
        select(previous => previous === "default" || result.voices.some(v => v.id === previous)
          ? previous : result.default);
      })
      .catch(() => {
        if (!controller.signal.aborted && !import.meta.env.DEV) {
          setCatalogError(unavailable);
        }
      })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [attempt]);

  const stop = useCallback(() => {
    const job = current.current;
    if (job) {
      current.current = null;
      job.controller.abort();
    }
    setGenerating(false);
    setSpeaking(false);
    setError("");
  }, [setSpeaking]);

  useEffect(() => () => { current.current?.controller.abort(); current.current = null; }, []);

  const play = async (text, voice = selectedVoice, rate = 1) => {
    stop();
    const job = { controller: new AbortController(), rate };
    current.current = job;
    setGenerating(true);
    try {
      const native = voice.startsWith("espeak") || voice === "default";
      await stream(job, api, text, native ? "espeak" : voice, voice.split(":")[1] || "vi",
        (speaking, waiting = false) => {
          if (current.current !== job) return;
          setGenerating(waiting);
          setSpeaking(speaking);
        });
      if (current.current === job) stop();
    } catch (reason) {
      if (current.current !== job) return;
      stop();
      if (typeof window !== "undefined" && "speechSynthesis" in window && text) {
        try {
          window.speechSynthesis.cancel();
          const utterance = new SpeechSynthesisUtterance(text);
          utterance.lang = "vi-VN";
          utterance.rate = rate;
          utterance.onstart = () => setSpeaking(true);
          utterance.onend = () => setSpeaking(false);
          utterance.onerror = () => setSpeaking(false);
          window.speechSynthesis.speak(utterance);
          return;
        } catch {
          // Ignore browser TTS fallback error
        }
      }
      if (!import.meta.env.DEV) {
        setError(reason.name === "NotAllowedError"
          ? "Trình duyệt chặn phát tự động. Nhấn nút loa để nghe lại."
          : "Không tạo được âm thanh cho câu này. Kiểm tra dịch vụ AI và thử lại.");
      }
    }
  };

  function choose(id) {
    select(id);
    try { localStorage.setItem(storageKey, id); } catch { /* Keep the in-memory selection. */ }
  }

  return { current, voices, selectedVoice, choose, loading, generating, error, catalogError,
    retry: () => retry(n => n + 1), play, stop };
}
