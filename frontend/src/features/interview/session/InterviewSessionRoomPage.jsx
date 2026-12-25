import {nextTurn, conversationState} from "../../../interviewer/conversation";
import { useVieNeu } from "./useVieNeu";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Bot, BriefcaseBusiness, CheckCircle2, Loader2, MessageSquare, Mic, MicOff, Square, Video, VideoOff, Volume2 } from "lucide-react";
import {
  createInterviewSession,
  deleteInterviewSession,
  fetchInterviewReport,
  fetchInterviewSession,
  finishInterviewSession,
  generateInterviewQuestions,
  uploadInterviewAnswer,
} from "../../../api";
import { demoEnabled } from "../../../api/demo";
import { Button, FeedbackBanner, SectionCard, StateNoticeCard, StatusBadge } from "../../../components/ui";
import "../../aiInterview/legacy.css";
import { lazy, Suspense } from "react";
const Character = lazy(() => import("../../../interviewer/Character"));

function useQuery() {
  const location = useLocation();
  return useMemo(() => new URLSearchParams(location.search), [location.search]);
}

function buildBlob(chunks, fallbackType) {
  return chunks.length ? new Blob(chunks, { type: chunks[0]?.type || fallbackType }) : null;
}

function resultPath(session) {
  return session?.session_type === "practice"
    ? `/luyen-tap/${session.id}/ket-qua`
    : `/phong-van/${session.id}/ket-qua`;
}

function displayStatus(status) {
  const labels = {
    created: "Đã tạo",
    questions_generated: "Sẵn sàng phỏng vấn",
    in_progress: "Đang phỏng vấn",
    submitted: "Đã nộp",
    transcribing: "Đang chuyển giọng nói",
    evaluating: "Đang đánh giá",
    completed: "Hoàn tất",
    failed: "Thất bại",
  };
  return labels[status] || status || "Sẵn sàng";
}

function getSupportedMimeType(type) {
  if (typeof window === "undefined" || !window.MediaRecorder) return "";
  if (type === "audio") {
    const candidates = [
      "audio/webm;codecs=opus",
      "audio/webm",
      "audio/ogg;codecs=opus",
      "audio/mp4",
      "audio/aac",
      ""
    ];
    for (const candidate of candidates) {
      if (!candidate || MediaRecorder.isTypeSupported(candidate)) {
        return candidate;
      }
    }
  } else if (type === "video") {
    const candidates = [
      "video/webm;codecs=vp9,opus",
      "video/webm;codecs=vp8,opus",
      "video/webm",
      "video/mp4;codecs=avc1,mp4a.40.2",
      "video/mp4",
      ""
    ];
    for (const candidate of candidates) {
      if (!candidate || MediaRecorder.isTypeSupported(candidate)) {
        return candidate;
      }
    }
  }
  return "";
}

const isEnglishText = (text) => {
  if (!text) return false;
  const hasViAccents = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđĐ]/i.test(text);
  if (hasViAccents) return false;
  return /[a-zA-Z]/i.test(text);
};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const getOptimizedAudioConstraints = () => ({
  echoCancellation: true,
  noiseSuppression: true,
  autoGainControl: true,
  channelCount: 1,
  sampleRate: 48000,
  sampleSize: 16,
});

const getInterviewMediaConstraints = (withVideo = true) => ({
  audio: getOptimizedAudioConstraints(),
  video: withVideo
    ? {
        width: { ideal: 1280 },
        height: { ideal: 720 },
        frameRate: { ideal: 24, max: 30 },
      }
    : false,
});

function TypingDots() {
  return (
    <span className="interview-typing-wrap" aria-label="Đang chuyển giọng nói sang văn bản">
      <span className="interview-typing-dot" />
      <span className="interview-typing-dot" />
      <span className="interview-typing-dot" />
    </span>
  );
}

export default function InterviewSessionRoomPage() {
  const { sessionId } = useParams();
  const query = useQuery();
  const navigate = useNavigate();
  const [session, setSession] = useState(null);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");
  const [currentIndex, setCurrentIndex] = useState(0);
  const [stream, setStream] = useState(null);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingStartedAt, setRecordingStartedAt] = useState(0);
  const [isUploadingAnswer, setIsUploadingAnswer] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [mediaMode, setMediaMode] = useState("audio+video");
  const recorderRef = useRef(null);
  const recordedChunksRef = useRef([]);
  const audioRecorderRef = useRef(null);
  const videoRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const videoChunksRef = useRef([]);
  const isFinishingRef = useRef(false);

  const [isCameraMuted, setIsCameraMuted] = useState(false);
  const [isMicMuted, setIsMicMuted] = useState(false);
  const [micActivityLevel, setMicActivityLevel] = useState(0);

  // Callback ref to bind user's camera feed to video element reliably
  const videoRefCallback = useCallback((el) => {
    if (el) {
      if (el.srcObject !== stream) {
        el.srcObject = stream;
      }
      el.play().catch((err) => console.warn("Video play failed:", err));
    }
  }, [stream]);

  // Audio Context analysis for visualizer
  useEffect(() => {
    if (!stream || isMicMuted) {
      setMicActivityLevel(0);
      return;
    }
    
    let audioCtx = null;
    let source = null;
    let analyser = null;
    let animationFrameId = null;

    try {
      const audioTracks = stream.getAudioTracks();
      if (audioTracks.length === 0) return;

      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      audioCtx = new AudioContextClass();
      analyser = audioCtx.createAnalyser();
      analyser.fftSize = 64;
      
      source = audioCtx.createMediaStreamSource(stream);
      source.connect(analyser);

      const bufferLength = analyser.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);

      const updateLevel = () => {
        if (audioCtx && audioCtx.state === "suspended") {
          audioCtx.resume().catch(() => null);
        }
        analyser.getByteFrequencyData(dataArray);
        let sum = 0;
        for (let i = 0; i < bufferLength; i++) {
          sum += dataArray[i];
        }
        const average = sum / bufferLength;
        const level = Math.min(100, Math.round((average / 128) * 100));
        setMicActivityLevel(level);

        animationFrameId = requestAnimationFrame(updateLevel);
      };

      updateLevel();
    } catch (e) {
      console.warn("Failed to initialize audio analyser:", e);
    }

    return () => {
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
      if (source) source.disconnect();
      if (audioCtx && audioCtx.state !== "closed") audioCtx.close();
    };
  }, [stream, isMicMuted]);

  useEffect(() => {
    const handleUnload = () => {
      if (session?.session_type === "practice" && session?.id && !isFinishingRef.current) {
        deleteInterviewSession({ sessionId: session.id }).catch(() => null);
      }
    };
    window.addEventListener("beforeunload", handleUnload);
    return () => {
      window.removeEventListener("beforeunload", handleUnload);
      if (session?.session_type === "practice" && session?.id && !isFinishingRef.current) {
        deleteInterviewSession({ sessionId: session.id }).catch(() => null);
      }
    };
  }, [session?.id, session?.session_type]);

  // Custom loading screen states
  const [loadingProgress, setLoadingProgress] = useState(10);
  const [step1Status, setStep1Status] = useState("active");
  const [step1Subtitle, setStep1Subtitle] = useState("Đang tải dữ liệu phòng...");
  const [step2Status, setStep2Status] = useState("pending");
  const [step2Subtitle, setStep2Subtitle] = useState("Đang chờ...");
  const [step3Status, setStep3Status] = useState("pending");
  const [step3Subtitle, setStep3Subtitle] = useState("Đang chờ...");
  const [showEnterButton, setShowEnterButton] = useState(false);
  const [realtimeText, setRealtimeText] = useState("");
  const [localTranscripts, setLocalTranscripts] = useState({});
  const recognitionRef = useRef(null);
  const accumulatedTranscriptRef = useRef("");
  const currentSessionFinalRef = useRef("");
  const isRecordingRef = useRef(false);
  const messagesEndRef = useRef(null);
  const [lastSpokenIndex, setLastSpokenIndex] = useState(-1);
  const [mediaError, setMediaError] = useState("");
  const [sttStatus, setSttStatus] = useState("");
  const [isAiSpeaking, setIsAiSpeaking] = useState(false);
  const [transcribingQuestionId, setTranscribingQuestionId] = useState(null);

  const voicePlayer = useVieNeu(setIsAiSpeaking);
  const { selectedVoice } = voicePlayer;
  const keyboardSoundTimerRef = useRef(null);
  const keyboardAudioContextRef = useRef(null);

  const stopSpeaking = voicePlayer.stop;

  const playKeyboardClick = useCallback(() => {
    if (typeof window === "undefined") return;
    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return;
      const audioCtx = keyboardAudioContextRef.current || new AudioContextClass();
      keyboardAudioContextRef.current = audioCtx;
      if (audioCtx.state === "suspended") {
        audioCtx.resume().catch(() => null);
      }

      const oscillator = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      oscillator.type = "square";
      oscillator.frequency.value = 1100 + Math.random() * 450;
      gain.gain.setValueAtTime(0.0001, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.035, audioCtx.currentTime + 0.003);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.035);
      oscillator.connect(gain);
      gain.connect(audioCtx.destination);
      oscillator.start();
      oscillator.stop(audioCtx.currentTime + 0.04);
    } catch (error) {
      console.warn("Keyboard click sound failed:", error);
    }
  }, []);

  const startKeyboardSound = useCallback(() => {
    if (keyboardSoundTimerRef.current) return;
    playKeyboardClick();
    keyboardSoundTimerRef.current = window.setInterval(() => {
      playKeyboardClick();
    }, 120);
  }, [playKeyboardClick]);

  const stopKeyboardSound = useCallback(() => {
    if (keyboardSoundTimerRef.current) {
      window.clearInterval(keyboardSoundTimerRef.current);
      keyboardSoundTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (transcribingQuestionId) {
      startKeyboardSound();
    } else {
      stopKeyboardSound();
    }
    return () => stopKeyboardSound();
  }, [startKeyboardSound, stopKeyboardSound, transcribingQuestionId]);

  const speakText = (text) => {
    if (text) voicePlayer.play(text, isEnglishText(text) ? "espeak:en-us" : selectedVoice);
  };

  const questions = session?.questions || [];
  const currentQuestion = questions[currentIndex] || null;
  const answeredQuestionIds = new Set((session?.answers || []).map((item) => item.question_id));
  const isFinished = ["evaluating", "completed", "failed"].includes(session?.status);

  // Cancel speech on unmount
  useEffect(() => {
    return () => {
      stopSpeaking();
      stopKeyboardSound();
      if (keyboardAudioContextRef.current?.state !== "closed") {
        keyboardAudioContextRef.current?.close?.().catch(() => null);
      }
    };
  }, [stopKeyboardSound]);

  const [characterReady, setCharacterReady] = useState(false);
  useEffect(() => {
    if (!characterReady || status !== "ready" || isRecording || isFinished) return;
    const turn = nextTurn(questions, session?.answers, currentIndex, lastSpokenIndex, isEnglishText);
    if (turn) {
      speakText(turn.text);
      setLastSpokenIndex(turn.id);
    }
  }, [characterReady, currentIndex, status, questions, session?.answers, isFinished, isRecording, lastSpokenIndex]);

  useEffect(() => {
    let cancelled = false;
    let progressTimer = null;
    
    async function boot() {
      const jobPostingId = query.get("jobPostingId");
      const cvDocumentId = query.get("cvDocumentId");
      if (!sessionId && (!jobPostingId || !cvDocumentId)) {
        setStatus("error");
        setError("Thiếu thông tin phiên phỏng vấn.");
        return;
      }
      
      setLoadingProgress(15);
      setStep1Status("active");
      setStep1Subtitle("Đang tải dữ liệu phòng...");
      
      try {
        const created = sessionId
          ? await fetchInterviewSession({ sessionId })
          : await createInterviewSession({ jobPostingId, cvDocumentId });
          
        if (!sessionId && created?.id) {
          navigate(`/phong-van/${created.id}/phong`, { replace: true });
        }
        
        if (cancelled) return;
        
        setStep1Status("done");
        setStep1Subtitle("Phòng đã sẵn sàng");
        setStep2Status("active");
        setStep2Subtitle("Đang sinh kịch bản câu hỏi...");
        setLoadingProgress(45);

        let currentProg = 45;
        progressTimer = setInterval(() => {
          currentProg = Math.min(currentProg + Math.floor(Math.random() * 3) + 1, 80);
          setLoadingProgress(currentProg);
        }, 400);

        const withQuestions = created?.questions?.length
          ? created
          : await generateInterviewQuestions({ sessionId: created.id });

        if (progressTimer) clearInterval(progressTimer);
        
        if (cancelled) return;
        
        setStep2Status("done");
        setStep2Subtitle("Kịch bản đã sẵn sàng");
        setStep3Status("active");
        setStep3Subtitle("Đang kết nối camera & micro...");
        setLoadingProgress(85);

        try {
          const nextStream = await navigator.mediaDevices.getUserMedia(getInterviewMediaConstraints(true));
          setStream(nextStream);
          setMediaMode("audio+video");
          setMediaError("");
        } catch (e) {
          try {
            const audioOnly = await navigator.mediaDevices.getUserMedia(getInterviewMediaConstraints(false));
            setStream(audioOnly);
            setMediaMode("audio-only");
            setMediaError("");
          } catch (errMedia) {
            console.warn("Could not get media stream:", errMedia);
            setMediaError("Không thể truy cập camera hoặc micro. Vui lòng cấp quyền thiết bị hoặc kiểm tra kết nối HTTPS.");
          }
        }
        
        setStep3Status("done");
        setStep3Subtitle("Thiết bị đã kết nối");
        setLoadingProgress(100);
        
        if (!cancelled) {
          setSession(withQuestions);
          setShowEnterButton(true);
        }
      } catch (err) {
        if (progressTimer) clearInterval(progressTimer);
        if (!cancelled) {
          setStatus("error");
          setError(err?.message || "Không thể mở phòng phỏng vấn.");
        }
      }
    }
    boot();
    return () => {
      cancelled = true;
      if (progressTimer) clearInterval(progressTimer);
    };
  }, [sessionId, query, navigate]);



  useEffect(
    () => () => {
      stream?.getTracks?.().forEach((track) => track.stop());
    },
    [stream],
  );

  useEffect(() => {
    return () => {
      stopSpeechRecognition();
    };
  }, []);

  const ensureMedia = async () => {
    if (stream) return stream;
    try {
      const nextStream = await navigator.mediaDevices.getUserMedia(getInterviewMediaConstraints(true));
      setStream(nextStream);
      setMediaMode("audio+video");
      setMediaError("");
      return nextStream;
    } catch {
      try {
        const audioOnly = await navigator.mediaDevices.getUserMedia(getInterviewMediaConstraints(false));
        setStream(audioOnly);
        setMediaMode("audio-only");
        setMediaError("");
        return audioOnly;
      } catch (e) {
        setMediaError("Không thể truy cập camera hoặc micro. Vui lòng cấp quyền thiết bị hoặc kiểm tra kết nối HTTPS.");
        throw e;
      }
    }
  };

  const startRecording = async () => {
    try {
      setError("");
      stopSpeaking();
      recordedChunksRef.current = [];
      audioChunksRef.current = [];
      videoChunksRef.current = [];

      let activeStream = null;
      try {
        activeStream = await ensureMedia();
      } catch (mediaErr) {
        if (!demoEnabled) {
          console.warn("Fallback to text answer mode (no microphone):", mediaErr);
        }
        activeStream = null;
      }

      if (activeStream) {
        // Apply current mute states on the fresh active stream tracks
        activeStream.getAudioTracks().forEach((track) => {
          track.enabled = !isMicMuted;
        });
        activeStream.getVideoTracks().forEach((track) => {
          track.enabled = !isCameraMuted;
        });

        const hasVideo = activeStream.getVideoTracks().length > 0;
        const audioMimeType = getSupportedMimeType("audio");
        const videoMimeType = getSupportedMimeType("video");
        const audioTracks = activeStream.getAudioTracks();

        if (audioTracks.length && !isMicMuted) {
          const audioStream = new MediaStream(audioTracks);
          const audioRecorder = new MediaRecorder(
            audioStream,
            audioMimeType ? { mimeType: audioMimeType } : undefined
          );
          audioRecorder.ondataavailable = (event) => {
            if (event.data?.size) audioChunksRef.current.push(event.data);
          };
          audioRecorderRef.current = audioRecorder;

          let videoRecorder = null;
          if (hasVideo) {
            videoRecorder = new MediaRecorder(
              activeStream,
              videoMimeType ? { mimeType: videoMimeType } : undefined
            );
            videoRecorder.ondataavailable = (event) => {
              if (event.data?.size) videoChunksRef.current.push(event.data);
            };
            videoRecorderRef.current = videoRecorder;
            recorderRef.current = videoRecorder;
          } else {
            videoRecorderRef.current = null;
            recorderRef.current = audioRecorder;
          }

          audioRecorder.start(1000);
          if (videoRecorder) {
            videoRecorder.start(1000);
          }
        } else {
          audioRecorderRef.current = null;
          videoRecorderRef.current = null;
        }
      } else {
        audioRecorderRef.current = null;
        videoRecorderRef.current = null;
      }

      setRecordingStartedAt(Date.now());
      setIsRecording(true);

      // Initialize Web Speech API for real-time transcription feedback
      isRecordingRef.current = true;
      accumulatedTranscriptRef.current = "";
      currentSessionFinalRef.current = "";
      setRealtimeText("");

      if (typeof window !== "undefined" && (window.SpeechRecognition || window.webkitSpeechRecognition)) {
        setSttStatus("Đang khởi động...");
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

        if (!recognitionRef.current) {
          const rec = new SpeechRecognition();
          rec.continuous = true;
          rec.interimResults = true;
          rec.maxAlternatives = 3;

          rec.onstart = () => {
            console.log("[STT] SpeechRecognition active. Listening for voice input...");
            setSttStatus("Đang lắng nghe...");
          };

          rec.onresult = (event) => {
            setSttStatus("Đang nhận diện...");
            let sessionFinal = "";
            let sessionInterim = "";
            for (let i = 0; i < event.results.length; ++i) {
              const result = event.results[i];
              if (result.isFinal) {
                sessionFinal += result[0].transcript;
              } else {
                sessionInterim += result[0].transcript;
              }
            }
            currentSessionFinalRef.current = sessionFinal;
            setRealtimeText(accumulatedTranscriptRef.current + (accumulatedTranscriptRef.current && (sessionFinal || sessionInterim) ? " " : "") + sessionFinal + sessionInterim);
          };

          rec.onerror = (err) => {
            console.warn("[STT] SpeechRecognition error:", err);
            if (err.error === "no-speech") {
              console.log("[STT] Silence timeout (no-speech). Restarting engine...");
              return;
            }
            let errMsg = err.error || "Không rõ";
            if (err.error === "not-allowed") {
              errMsg = "not-allowed (Chưa cho phép Mic hoặc website không chạy trên localhost/HTTPS)";
            } else if (err.error === "network") {
              errMsg = "network (Lỗi kết nối tới cloud speech của Google)";
            }
            setSttStatus("Lỗi: " + errMsg);
          };

          rec.onend = () => {
            console.log("[STT] SpeechRecognition session ended.");
            if (currentSessionFinalRef.current) {
              accumulatedTranscriptRef.current += (accumulatedTranscriptRef.current ? " " : "") + currentSessionFinalRef.current;
            }
            currentSessionFinalRef.current = "";

            if (isRecordingRef.current) {
              setSttStatus("Đang khởi động lại...");
              setTimeout(() => {
                if (isRecordingRef.current) {
                  try {
                    recognitionRef.current.start();
                  } catch (e) {
                    console.warn("[STT] Failed to restart SpeechRecognition:", e);
                  }
                }
              }, 300);
            } else {
              setSttStatus("Đã dừng.");
            }
          };

          recognitionRef.current = rec;
        }

        // Apply dynamic language setting before starting
        const isEng = isEnglishText(currentQuestion?.question_text);
        recognitionRef.current.lang = isEng ? "en-US" : "vi-VN";
        console.log(`[STT] SpeechRecognition starting. Language: ${recognitionRef.current.lang} | Question: "${currentQuestion?.question_text || ""}"`);

        const tryStart = (retries = 3) => {
          try {
            recognitionRef.current.start();
          } catch (e) {
            console.warn(`[STT] Failed to start SpeechRecognition (retries left: ${retries}):`, e);
            if (retries > 0) {
              try {
                recognitionRef.current.abort();
              } catch (abortErr) {}
              
              setTimeout(() => {
                if (isRecordingRef.current) {
                  tryStart(retries - 1);
                }
              }, 200);
            } else {
              setSttStatus("Lỗi khởi chạy: " + e.message);
            }
          }
        };
        tryStart();
      } else {
        setSttStatus("Trình duyệt không hỗ trợ Web Speech API. Vui lòng dùng Chrome/Edge.");
      }
    } catch (err) {
      console.error("Failed to start recording:", err);
      setError(`Không thể bắt đầu ghi âm/ghi hình: ${err.message || err}`);
      setIsRecording(false);
    }
  };

  const stopRecorder = (recorder) =>
    new Promise((resolve) => {
      if (!recorder || recorder.state === "inactive") {
        resolve();
        return;
      }
      recorder.onstop = () => resolve();
      recorder.stop();
    });

  const stopSpeechRecognition = () => {
    isRecordingRef.current = false;
    setSttStatus("Đã dừng.");
    if (recognitionRef.current) {
      try {
        recognitionRef.current.abort();
      } catch (e) {}
    }
  };

  const waitForAnswerTranscript = async ({ questionId, answerId }) => {
    let latestSession = null;
    for (let attempt = 0; attempt < 40; attempt += 1) {
      latestSession = await fetchInterviewReport({ sessionId: session.id });
      const answer = (latestSession?.answers || []).find((item) =>
        answerId ? item.id === answerId : item.question_id === questionId
      );
      if (
        answer?.transcript ||
        answer?.transcription_status === "completed" ||
        answer?.transcription_status === "failed" ||
        answer?.transcription_status === "skipped"
      ) {
        return latestSession;
      }
      await sleep(attempt < 8 ? 900 : 1500);
    }
    return latestSession || fetchInterviewReport({ sessionId: session.id });
  };

  const stopAndUpload = async () => {
    if (!currentQuestion) return;
    setError("");
    setIsUploadingAnswer(true);
    setTranscribingQuestionId(currentQuestion.id);
    setSttStatus("Đang chuyển giọng nói sang văn bản...");
    setUploadProgress(0);
    const clientTranscript = realtimeText?.trim() || "";
    
    // Save the final real-time text to localTranscripts map before clearing it
    if (realtimeText) {
      setLocalTranscripts(prev => ({
        ...prev,
        [currentQuestion.id]: realtimeText
      }));
    }
    
    stopSpeechRecognition();
    try {
      await Promise.all([
        stopRecorder(audioRecorderRef.current),
        stopRecorder(videoRecorderRef.current),
      ]);
      setIsRecording(false);

      const hasVideo = stream?.getVideoTracks().length > 0;
      let audioBlob = buildBlob(audioChunksRef.current, "audio/webm");
      const videoBlob = hasVideo ? buildBlob(videoChunksRef.current, "video/webm") : null;
      if (!audioBlob || audioBlob.size <= 0) {
        if (demoEnabled || clientTranscript) {
          audioBlob = new Blob([clientTranscript || "demo-answer"], { type: "audio/webm" });
        } else {
          throw new Error("Không ghi được âm thanh. Bạn có thể nhập câu trả lời bằng văn bản hoặc kiểm tra microphone.");
        }
      }
      const durationSeconds = recordingStartedAt ? (Date.now() - recordingStartedAt) / 1000 : null;

      const uploadedAnswer = await uploadInterviewAnswer({
        sessionId: session.id,
        questionId: currentQuestion.id,
        audioBlob,
        videoBlob,
        durationSeconds,
        clientTranscript,
        onProgress: (progress) => {
          setUploadProgress(progress);
        },
      });
      setUploadProgress(100);
      const refreshed = await waitForAnswerTranscript({
        questionId: currentQuestion.id,
        answerId: uploadedAnswer?.id,
      });
      setSession(refreshed);
      setRealtimeText("");
      const readyAnswer = (refreshed?.answers || []).find((item) =>
        uploadedAnswer?.id ? item.id === uploadedAnswer.id : item.question_id === currentQuestion.id
      );
      const isTranscriptReady =
        readyAnswer?.transcript ||
        ["completed", "failed", "skipped"].includes(readyAnswer?.transcription_status);
      if (!isTranscriptReady) {
        setError("Hệ thống vẫn đang chuyển giọng nói sang văn bản. Vui lòng chờ thêm một chút trước khi sang câu tiếp theo.");
        return;
      }
      await sleep(650);
      if (currentIndex < questions.length - 1) setCurrentIndex((value) => value + 1);
    } catch (err) {
      console.error("Upload error:", err);
      setError(err?.message || "Không thể tải câu trả lời lên hệ thống.");
    } finally {
      setTranscribingQuestionId(null);
      setIsUploadingAnswer(false);
    }
  };

  const finish = async () => {
    setStatus("finishing");
    isFinishingRef.current = true;
    try {
      await finishInterviewSession({ sessionId: session.id });
      navigate(resultPath(session), { replace: true });
    } catch (err) {
      isFinishingRef.current = false;
      setStatus("ready");
      setError(err?.message || "Không thể kết thúc phỏng vấn.");
    }
  };

  const chatMessages = useMemo(() => {
    const msgs = [];
    questions.forEach((q, index) => {
      if (index <= currentIndex) {
        msgs.push({
          id: `q-${q.id}`,
          sender: "agent",
          text: q.question_text,
          category: q.category,
        });

        const ans = (session?.answers || []).find((a) => a.question_id === q.id);
        if (ans) {
          let displayText = ans.transcript;
          let isTyping = false;
          if (!displayText) {
            if (["pending", "processing"].includes(ans.transcription_status)) {
              displayText = "...";
              isTyping = true;
            } else if (ans.transcription_status === "failed") {
              displayText = "Không thể chuyển đổi âm thanh.";
            } else {
              displayText = "...";
              isTyping = true;
            }
          }
          msgs.push({
            id: `a-${ans.id}`,
            sender: "candidate",
            text: displayText,
            isTyping,
          });
        } else if (index === currentIndex && transcribingQuestionId === q.id) {
          msgs.push({
            id: "current-transcribing",
            sender: "candidate",
            text: "...",
            isTyping: true,
          });
        } else if (index === currentIndex && isRecording) {
          msgs.push({
            id: "current-recording",
            sender: "candidate",
            text: realtimeText || "...",
            isLive: true,
            isTyping: !realtimeText,
          });
        }
      }
    });
    return msgs;
  }, [questions, currentIndex, session?.answers, isRecording, realtimeText, sttStatus, localTranscripts, transcribingQuestionId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages]);

  if (status === "loading") {
    const steps = [
      { title: "Khởi tạo phòng phỏng vấn", status: step1Status },
      { title: "Sinh bộ câu hỏi theo hồ sơ", status: step2Status },
      { title: "Kết nối camera & microphone", status: step3Status },
    ];

    const handleEnterRoom = () => {
      stopSpeaking();
      setStatus("ready");
    };

    const handleBack = () => {
      const isPractice = session?.session_type === "practice" || window.location.pathname.includes("/luyen-tap/");
      const targetId = session?.id || sessionId;
      if (isPractice && targetId) {
        deleteInterviewSession({ sessionId: targetId }).catch(() => null);
      }
      navigate(isPractice ? "/luyen-tap/tao-moi" : "/viec-lam");
    };

    return (
      <main
        className="min-h-screen grid place-items-center p-4 sm:p-6 text-[var(--color-text)]"
        style={{
          background:
            "radial-gradient(ellipse 90% 360px at 50% -60px, rgba(37, 99, 235, 0.16), transparent 72%), var(--color-bg)",
        }}
      >
        <article className="w-full max-w-lg rounded-3xl border border-[var(--color-border)] bg-[var(--color-surface)] p-7 sm:p-8 shadow-lg space-y-6">
          <header className="flex items-center gap-4">
            <span className="grid h-13 w-13 shrink-0 place-items-center rounded-2xl bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
              <BriefcaseBusiness className="h-6 w-6" />
            </span>
            <div className="min-w-0">
              <h1 className="text-xl font-extrabold tracking-tight text-[var(--color-text)]">
                {showEnterButton ? "Phòng phỏng vấn đã sẵn sàng" : "Đang chuẩn bị phòng phỏng vấn"}
              </h1>
              {session?.job_posting?.title || session?.practice_config?.target_role ? (
                <p className="mt-0.5 truncate text-sm font-medium text-[var(--color-text-muted)]">
                  {session?.job_posting?.title || session?.practice_config?.target_role}
                </p>
              ) : null}
            </div>
          </header>

          {mediaError ? (
            <FeedbackBanner tone="warning" compact message={mediaError} />
          ) : showEnterButton ? (
            <FeedbackBanner
              tone="success"
              compact
              title="Thiết lập hoàn tất"
              message="Phòng phỏng vấn, bộ câu hỏi và thiết bị của bạn đã sẵn sàng."
            />
          ) : null}

          <div className="space-y-2.5">
            {steps.map((item) => {
              const isDone = item.status === "done";
              const isActive = item.status === "active";
              return (
                <div
                  key={item.title}
                  className={`flex items-center justify-between rounded-2xl border px-4 py-3 text-sm font-semibold transition ${
                    isDone
                      ? "border-emerald-500/25 bg-emerald-500/8 text-[var(--color-text)]"
                      : isActive
                        ? "border-[var(--color-primary-border)] bg-[var(--color-primary-soft)] text-[var(--color-primary)]"
                        : "border-[var(--color-border)] bg-[var(--color-surface-muted)] text-[var(--color-text-muted)]"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    {isDone ? (
                      <CheckCircle2 className="h-5 w-5 shrink-0 text-[var(--color-success)]" />
                    ) : isActive ? (
                      <Loader2 className="h-5 w-5 shrink-0 animate-spin text-[var(--color-primary)]" />
                    ) : (
                      <Bot className="h-5 w-5 shrink-0 opacity-60" />
                    )}
                    <span>{item.title}</span>
                  </div>
                  <span
                    className={`h-2 w-2 rounded-full ${
                      isDone
                        ? "bg-[var(--color-success)]"
                        : isActive
                          ? "bg-[var(--color-primary)]"
                          : "bg-[var(--color-border)]"
                    }`}
                  />
                </div>
              );
            })}
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="text-[var(--color-text-muted)]">
                {loadingProgress < 100 ? "Đang thiết lập..." : "Hoàn tất 100%"}
              </span>
              <span className="text-[var(--color-primary)] tabular-nums">{loadingProgress}%</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--color-surface-muted)]">
              <div
                className="h-full rounded-full bg-[var(--color-primary)] transition-all duration-300"
                style={{ width: `${loadingProgress}%` }}
              />
            </div>
          </div>

          {showEnterButton && (
            <section className="space-y-3 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-4">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="interviewer-voice"
                  className="inline-flex items-center gap-2 text-xs font-bold text-[var(--color-text)]"
                >
                  <Volume2 size={15} className="text-[var(--color-primary)]" /> Giọng người phỏng vấn
                </label>
                <button
                  type="button"
                  onClick={() => {
                    if (voicePlayer.generating || isAiSpeaking) stopSpeaking();
                    else speakText("Xin chào, bạn đã sẵn sàng cho buổi phỏng vấn chưa?");
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-primary-border)] bg-[var(--color-surface)] px-3 py-1 text-xs font-bold text-[var(--color-primary)] transition hover:bg-[var(--color-primary-soft)] cursor-pointer"
                >
                  {voicePlayer.generating || isAiSpeaking ? <Square size={12} /> : <Volume2 size={14} />}
                  {voicePlayer.generating ? "Dừng tạo" : isAiSpeaking ? "Dừng nghe" : "Nghe thử"}
                </button>
              </div>

              <select
                id="interviewer-voice"
                value={selectedVoice}
                onChange={(event) => {
                  stopSpeaking();
                  voicePlayer.choose(event.target.value);
                }}
                className="ds-input w-full px-3 py-2 text-sm font-semibold"
              >
                {!voicePlayer.voices.length && selectedVoice !== "default" && (
                  <option value={selectedVoice}>VieNeu · {selectedVoice}</option>
                )}
                {voicePlayer.voices.length > 0 && (
                  <optgroup label="VieNeu v3 Turbo · Tiếng Việt">
                    {voicePlayer.voices.map(({ id, label }) => (
                      <option key={id} value={id}>
                        {label}
                      </option>
                    ))}
                  </optgroup>
                )}
                <option value="default">eSpeak NG · Việt / Anh</option>
              </select>

              {voicePlayer.catalogError ? (
                <div role="alert" className="text-xs text-[var(--color-danger)]">
                  {voicePlayer.catalogError}{" "}
                  <button
                    type="button"
                    onClick={voicePlayer.retry}
                    className="font-bold underline cursor-pointer"
                  >
                    Tải lại
                  </button>
                </div>
              ) : null}
              {voicePlayer.error ? (
                <div role="alert" className="text-xs text-[var(--color-danger)]">
                  {voicePlayer.error}
                </div>
              ) : null}
            </section>
          )}

          <footer className="flex items-center justify-end gap-3 border-t border-[var(--color-border)] pt-4">
            <Button variant="primary" onClick={handleEnterRoom} disabled={!showEnterButton}>
              Vào phòng phỏng vấn
            </Button>
          </footer>
        </article>
      </main>
    );
  }

  if (status === "error") {
    return (
      <main className="grid min-h-screen place-items-center bg-[var(--color-bg)] p-6">
        <StateNoticeCard
          tone="error"
          title="Không thể mở phòng phỏng vấn"
          message={error}
          onBack={() => navigate("/viec-lam")}
          backLabel="Quay lại danh sách việc làm"
        />
      </main>
    );
  }

  const candidateInitial = session?.candidate_user?.name
    ? session.candidate_user.name.charAt(0).toUpperCase()
    : "B";
  const hasLiveVideo = Boolean(stream && stream.getVideoTracks().length > 0 && !isCameraMuted);

  return (
    <main
      className="interview-studio-neutral min-h-screen lg:h-screen lg:overflow-hidden flex flex-col text-[var(--studio-text)] p-3 sm:p-4"
      style={{
        background:
          "linear-gradient(180deg, var(--studio-bg) 0%, var(--studio-warm) 100%)",
      }}
    >
      <div className="mx-auto flex w-full max-w-[1440px] flex-1 min-h-0 flex-col gap-3.5">
        {/* Studio Topbar: Title + Question Stepper + Finish CTA */}
        <header className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3 shadow-xs">
          <div className="flex min-w-0 items-center gap-3">
            <Button
              variant="outline"
              size="sm"
              onClick={async () => {
                const isPractice = session?.session_type === "practice" || window.location.pathname.includes("/luyen-tap/");
                const targetId = session?.id || sessionId;
                if (isPractice && targetId) {
                  deleteInterviewSession({ sessionId: targetId }).catch(() => null);
                }
                navigate(isPractice ? "/luyen-tap/tao-moi" : "/viec-lam");
              }}
            >
              <ArrowLeft size={15} /> Thoát
            </Button>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="truncate text-base font-extrabold tracking-tight text-[var(--color-text)]">
                  {session?.job_posting?.title || session?.practice_config?.target_role || "Phỏng vấn AI"}
                </h1>
                <StatusBadge status={isFinished ? "active" : "reviewing"}>
                  {displayStatus(session?.status)}
                </StatusBadge>
              </div>
            </div>
          </div>

          {/* Inline Question Pill Stepper */}
          <div className="flex items-center gap-1.5 overflow-x-auto py-0.5">
            {questions.map((question, index) => {
              const isCurrent = index === currentIndex;
              const isAnswered = answeredQuestionIds.has(question.id);
              return (
                <div
                  key={question.id}
                  className={`flex h-8 min-w-[34px] items-center justify-center rounded-full px-2.5 text-xs font-bold transition-all ${
                    isCurrent
                      ? "bg-[var(--color-primary)] text-white shadow-sm"
                      : isAnswered
                        ? "bg-emerald-500/12 text-[var(--color-success)] border border-emerald-500/30"
                        : "bg-[var(--color-surface-muted)] text-[var(--color-text-muted)] border border-[var(--color-border)]"
                  }`}
                  title={`Câu ${index + 1}`}
                >
                  {isAnswered && !isCurrent ? "✓" : index + 1}
                </div>
              );
            })}
          </div>

          <Button
            variant="secondary"
            size="sm"
            onClick={finish}
            isLoading={status === "finishing"}
            disabled={!session?.answers?.length || isRecording || isUploadingAnswer || session?.status === "completed"}
          >
            <CheckCircle2 size={15} /> Nộp & Chấm điểm
          </Button>
        </header>

        {error ? (
          <FeedbackBanner
            tone="error"
            compact
            message={error}
            onDismiss={() => setError("")}
          />
        ) : null}

        {typeof window !== "undefined" &&
          !window.location.protocol.startsWith("https") &&
          window.location.hostname !== "localhost" &&
          window.location.hostname !== "127.0.0.1" && (
            <FeedbackBanner
              tone="warning"
              compact
              title="Kết nối HTTP mạng nội bộ"
              message="Vui lòng mở qua localhost hoặc HTTPS để trình duyệt cấp quyền Camera & Micro."
            />
          )}

        {/* Main Studio Grid */}
        <div className="grid flex-1 min-h-0 gap-3.5 lg:grid-cols-[1fr_390px]">
          {/* Left Column: Current Question Banner + Dual Video/Avatar Stage + Control Dock */}
          <div className="flex min-h-0 flex-col gap-3.5">
            {/* Current Question Spotlight Card */}
            {currentQuestion ? (
              <section className="flex items-start justify-between gap-3 rounded-2xl border border-[var(--color-primary-border)] bg-[var(--color-surface)] px-5 py-3.5 shadow-xs">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-[var(--color-primary)] px-2.5 py-0.5 text-xs font-bold text-white">
                      Câu {currentIndex + 1}/{questions.length}
                    </span>
                    {isAiSpeaking ? (
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--color-primary)]">
                        <span className="h-2 w-2 animate-ping rounded-full bg-[var(--color-primary)]" />
                        Đang đọc câu hỏi
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-2 text-sm sm:text-base font-bold leading-relaxed text-[var(--color-text)]">
                    {currentQuestion.question_text}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={isRecording}
                  onClick={() => speakText(currentQuestion.question_text)}
                  title="Nghe lại câu hỏi"
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-muted)] text-[var(--color-primary)] transition hover:bg-[var(--color-primary-soft)] disabled:opacity-40 cursor-pointer"
                >
                  <Volume2 size={17} />
                </button>
              </section>
            ) : null}

            {/* Dual Stage: AI Interviewer & Candidate Camera */}
            <div className="grid flex-1 min-h-[280px] grid-cols-1 gap-3.5 md:grid-cols-2">
              {/* Stage 1: AI Interviewer */}
              <section className="relative flex min-h-[250px] flex-col overflow-hidden rounded-3xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-xs">
                <div className="flex flex-1 min-h-0 items-center justify-center overflow-hidden">
                  <Suspense fallback="Đang tải nhân vật…">
                    <Character player={voicePlayer.current} onReady={() => setCharacterReady(true)}
                      state={conversationState({ recording: isRecording, speaking: isAiSpeaking,
                        finished: isFinished, busy: voicePlayer.generating || isUploadingAnswer,
                        turn: lastSpokenIndex })} />
                  </Suspense>
                </div>

                {voicePlayer.error ? (
                  <p
                    role="alert"
                    className="absolute inset-x-3 top-3 rounded-lg bg-rose-50 px-3 py-1.5 text-xs font-medium text-rose-700 border border-rose-200"
                  >
                    {voicePlayer.error}
                  </p>
                ) : null}

                {/* Light Frosted Nameplate */}
                <div className="absolute bottom-3.5 left-3.5 z-20 inline-flex items-center gap-2 rounded-full border border-slate-200/90 bg-white/90 px-3.5 py-1.5 shadow-sm backdrop-blur-md">
                  <span className="relative grid h-6 w-6 place-items-center rounded-full bg-blue-600 text-white">
                    <Bot size={13} />
                    {isAiSpeaking ? (
                      <span className="absolute inset-0 animate-ping rounded-full bg-blue-500/40" />
                    ) : null}
                  </span>
                  <span className="text-xs font-bold text-[var(--studio-text)]">Người phỏng vấn AI</span>
                </div>

                {/* Speaking Status Pill */}
                <div className="absolute right-3.5 top-3.5 z-20 rounded-full border border-[var(--studio-border)] bg-[var(--studio-surface)]/95 px-3.5 py-1.5 text-xs font-semibold shadow-xs backdrop-blur-md">
                  {voicePlayer.generating ? (
                    <span className="text-[var(--primary)]">Đang chuẩn bị câu hỏi tiếp theo…</span>
                  ) : isAiSpeaking ? (
                    <span className="text-[var(--primary)]">Người phỏng vấn đang nói</span>
                  ) : (
                    <span className="text-[var(--studio-muted)]">Đang lắng nghe bạn</span>
                  )}
                </div>
              </section>

              {/* Stage 2: Candidate Camera (Neutral Studio Backdrop — never darkens video) */}
              <section
                className="relative flex min-h-[250px] flex-col items-center justify-center overflow-hidden rounded-3xl border border-[var(--studio-border)] shadow-xs"
                style={{
                  background: "var(--studio-warm)",
                }}
              >
                <video
                  ref={videoRefCallback}
                  autoPlay
                  muted
                  playsInline
                  className={`h-full w-full object-cover ${!hasLiveVideo ? "hidden" : ""}`}
                />

                {!hasLiveVideo && (
                  <div className="flex flex-col items-center gap-3 p-6 text-center">
                    <div className="grid h-20 w-20 place-items-center rounded-full border-2 border-white bg-blue-600 text-2xl font-extrabold text-white shadow-md">
                      {candidateInitial}
                    </div>
                    <span className="rounded-full bg-white/80 px-3 py-1 text-xs font-semibold text-slate-600 border border-slate-200/70">
                      {mediaError ? "Chưa kết nối camera" : "Camera đang tắt"}
                    </span>
                  </div>
                )}

                {/* Light Frosted Candidate Nameplate with Reactive Mic Ring */}
                <div className="absolute bottom-3.5 left-3.5 z-20 inline-flex items-center gap-2 rounded-full border border-slate-200/90 bg-white/90 px-3.5 py-1.5 shadow-sm backdrop-blur-md">
                  <div
                    className={`relative grid h-6 w-6 place-items-center rounded-full ${
                      isMicMuted ? "bg-rose-100 text-rose-600" : "bg-emerald-100 text-emerald-700"
                    }`}
                  >
                    {isMicMuted ? (
                      <MicOff size={13} />
                    ) : (
                      <>
                        <Mic size={13} className="relative z-10" />
                        {micActivityLevel > 5 ? (
                          <span
                            className="absolute rounded-full bg-emerald-500/25 transition-all duration-75"
                            style={{
                              width: `${24 + (micActivityLevel / 100) * 14}px`,
                              height: `${24 + (micActivityLevel / 100) * 14}px`,
                            }}
                          />
                        ) : null}
                      </>
                    )}
                  </div>
                  <span className="max-w-[140px] truncate text-xs font-bold text-slate-800">
                    {session?.candidate_user?.name || "Bạn"}
                  </span>
                </div>

                {isRecording ? (
                  <div className="absolute right-3.5 top-3.5 z-20 inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-white/95 px-3 py-1 text-xs font-bold text-rose-600 shadow-xs">
                    <span className="h-2 w-2 animate-pulse rounded-full bg-rose-600" />
                    Đang ghi âm
                  </div>
                ) : null}
              </section>
            </div>

            {/* Light Studio Control Dock */}
            <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] px-5 py-3.5 shadow-xs">
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    if (stream) {
                      stream.getAudioTracks().forEach((track) => {
                        track.enabled = !track.enabled;
                      });
                      setIsMicMuted((prev) => !prev);
                    }
                  }}
                  className={`flex h-11 w-11 items-center justify-center rounded-xl border transition cursor-pointer ${
                    isMicMuted
                      ? "border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100"
                      : "border-[var(--color-border)] bg-[var(--color-surface-muted)] text-[var(--color-text)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
                  }`}
                  title={isMicMuted ? "Bật Microphone" : "Tắt Microphone"}
                >
                  {isMicMuted ? <MicOff size={18} /> : <Mic size={18} />}
                </button>

                <button
                  type="button"
                  onClick={async () => {
                    if (stream) {
                      const nextMuted = !isCameraMuted;
                      setIsCameraMuted(nextMuted);
                      if (nextMuted) {
                        stream.getVideoTracks().forEach((track) => track.stop());
                        const audioTracks = stream.getAudioTracks();
                        setStream(new MediaStream(audioTracks));
                      } else {
                        try {
                          const newMediaStream = await navigator.mediaDevices.getUserMedia(
                            getInterviewMediaConstraints(true),
                          );
                          stream.getTracks().forEach((t) => t.stop());
                          newMediaStream.getAudioTracks().forEach((track) => {
                            track.enabled = !isMicMuted;
                          });
                          setStream(newMediaStream);
                          setMediaError("");
                        } catch (err) {
                          console.error("Lỗi khi mở lại camera:", err);
                          setMediaError("Không thể bật lại camera. Vui lòng kiểm tra quyền thiết bị.");
                        }
                      }
                    }
                  }}
                  className={`flex h-11 w-11 items-center justify-center rounded-xl border transition cursor-pointer ${
                    isCameraMuted
                      ? "border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100"
                      : "border-[var(--color-border)] bg-[var(--color-surface-muted)] text-[var(--color-text)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
                  }`}
                  title={isCameraMuted ? "Bật Camera" : "Tắt Camera"}
                >
                  {isCameraMuted ? <VideoOff size={18} /> : <Video size={18} />}
                </button>
              </div>

              {isUploadingAnswer ? (
                <div className="flex min-w-[200px] flex-1 max-w-sm items-center gap-3">
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-[var(--color-surface-muted)]">
                    <div
                      className="h-full rounded-full bg-[var(--color-primary)] transition-all duration-300"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                  <span className="text-xs font-bold text-[var(--color-primary)] tabular-nums">
                    {uploadProgress}%
                  </span>
                </div>
              ) : null}

              {isRecording && !isUploadingAnswer ? (
                <div className="flex min-w-[220px] flex-1">
                  <input
                    type="text"
                    value={realtimeText}
                    onChange={(e) => setRealtimeText(e.target.value)}
                    placeholder="Nói qua micro hoặc nhập trực tiếp câu trả lời của bạn tại đây..."
                    className="ds-input h-11 w-full text-sm"
                  />
                </div>
              ) : null}

              <div className="flex items-center gap-2.5">
                {!isRecording ? (
                  <Button
                    variant="primary"
                    onClick={startRecording}
                    disabled={isFinished || !currentQuestion || isUploadingAnswer}
                  >
                    <Mic size={16} /> Bắt đầu trả lời
                  </Button>
                ) : (
                  <button
                    type="button"
                    onClick={stopAndUpload}
                    disabled={isUploadingAnswer}
                    className="inline-flex min-h-[2.5rem] items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700 disabled:opacity-60 cursor-pointer"
                  >
                    <Square size={14} /> Dừng &amp; Gửi câu trả lời
                  </button>
                )}
              </div>
            </section>
          </div>

          {/* Right Column: Clean Real-Time Conversation Stream */}
          <aside className="flex min-h-[320px] lg:min-h-0 flex-col rounded-3xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-xs">
            <div className="mb-3.5 flex items-center justify-between border-b border-[var(--color-border)] pb-3">
              <h2 className="text-base font-bold text-[var(--color-text)]">Hội thoại trực tiếp</h2>
              {isRecording ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/12 px-2.5 py-1 text-xs font-bold text-[var(--color-success)]">
                  <span className="h-2 w-2 animate-ping rounded-full bg-emerald-500" />
                  Đang nghe
                </span>
              ) : (
                <span className="rounded-full bg-[var(--color-surface-muted)] px-2.5 py-1 text-xs font-semibold text-[var(--color-text-muted)]">
                  Sẵn sàng
                </span>
              )}
            </div>

            <div className="flex flex-1 min-h-0 flex-col gap-3 overflow-y-auto pr-1">
              {chatMessages.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center p-6 text-center">
                  <MessageSquare className="mb-2 h-8 w-8 text-[var(--color-text-muted)] opacity-60" />
                  <p className="text-sm font-medium text-[var(--color-text-muted)]">
                    Nhấn &ldquo;Bắt đầu trả lời&rdquo; để ghi nhận câu trả lời của bạn.
                  </p>
                </div>
              ) : (
                chatMessages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex max-w-[88%] flex-col ${
                      msg.sender === "agent" ? "self-start" : "self-end"
                    }`}
                  >
                    <div
                      className={`mb-1 flex items-center gap-1.5 ${
                        msg.sender === "agent" ? "justify-start" : "justify-end"
                      }`}
                    >
                      <span className="text-[11px] font-bold text-[var(--color-text-muted)]">
                        {msg.sender === "agent" ? "Người phỏng vấn" : "Bạn"}
                      </span>
                      {msg.sender === "agent" && (
                        <button
                          type="button"
                          disabled={isRecording}
                          onClick={() => speakText(msg.text)}
                          className="rounded p-0.5 text-[var(--color-text-muted)] hover:text-[var(--color-primary)] cursor-pointer"
                          title="Nghe lại"
                        >
                          <Volume2 size={13} />
                        </button>
                      )}
                    </div>

                    <div
                      className={`rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                        msg.sender === "agent"
                          ? "rounded-tl-xs border border-[var(--color-border)] bg-[var(--color-surface-muted)] font-medium text-[var(--color-text)]"
                          : msg.isLive
                            ? "rounded-tr-xs border border-emerald-500/25 bg-emerald-500/10 font-medium text-[var(--color-success)]"
                            : "rounded-tr-xs bg-[var(--color-primary)] font-medium text-white shadow-xs"
                      }`}
                    >
                      {msg.isTyping ? (
                        <span className="inline-flex items-center gap-2 py-1">
                          <TypingDots />
                        </span>
                      ) : (
                        msg.text
                      )}
                    </div>
                  </div>
                ))
              )}
              <div ref={messagesEndRef} />
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}

