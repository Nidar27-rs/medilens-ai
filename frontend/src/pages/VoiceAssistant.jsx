import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import {
  FiCpu,
  FiGlobe,
  FiMic,
  FiSend,
  FiShield,
  FiSquare,
  FiTrash2,
  FiVolume2,
  FiVolumeX,
} from "react-icons/fi";
import api from "../services/api";
import ChatBubble from "../components/ChatBubble";
import { useLanguage } from "../context/LanguageContext";
import { useToast } from "../context/ToastContext";

function cleanSpeechText(text) {
  if (!text) return "";
  return text
    .replace(/^#{1,6}\s*/gm, "")
    .replace(/\*\*(.*?)\*\*/g, "$1")
    .replace(/\*(.*?)\*/g, "$1")
    .replace(/`(.*?)`/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/^\s*[-*•]\s*/gm, "")
    .replace(/^\s*\d+\.\s*/gm, "")
    .replace(/^>\s*/gm, "")
    .replace(/^[-*_]{3,}$/gm, "")
    .replace(/\n+/g, ". ")
    .replace(/\s+/g, " ")
    .trim();
}

function VoiceAssistant() {
  const { id: routePatientId } = useParams();
  const [searchParams] = useSearchParams();
  const routeReportId = searchParams.get("reportId") || "";
  const navigate = useNavigate();

  const { language, setLanguage, languageMeta, supportedLanguages, t } =
    useLanguage();
  const { showToast } = useToast();

  const [patients, setPatients] = useState([]);
  const [selectedPatientId, setSelectedPatientId] = useState(
    routePatientId || ""
  );
  const [patientReports, setPatientReports] = useState([]);
  const [selectedReportId, setSelectedReportId] = useState(routeReportId);

  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [voices, setVoices] = useState([]);

  const recognitionRef = useRef(null);
  const chatEndRef = useRef(null);

  const speechRecognitionSupported =
    typeof window !== "undefined" &&
    Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
  const speechSynthesisSupported =
    typeof window !== "undefined" && "speechSynthesis" in window;

  useEffect(() => {
    if (routePatientId) {
      setSelectedPatientId(routePatientId);
    }
  }, [routePatientId]);

  useEffect(() => {
    if (routeReportId) {
      setSelectedReportId(routeReportId);
    }
  }, [routeReportId]);

  // Load browser TTS voices reliably
  useEffect(() => {
    if (!speechSynthesisSupported) return undefined;
    const loadVoices = () => {
      setVoices(window.speechSynthesis.getVoices() || []);
    };
    loadVoices();
    window.speechSynthesis.addEventListener("voiceschanged", loadVoices);
    return () => {
      window.speechSynthesis.removeEventListener("voiceschanged", loadVoices);
    };
  }, [speechSynthesisSupported]);

  // Cleanup active voice/recognition on unmount
  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore
        }
      }
      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Scroll to bottom when messages update
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  // Load all patients for context selector
  useEffect(() => {
    async function fetchPatients() {
      try {
        const res = await api.get("/patients");
        const list = Array.isArray(res.data) ? res.data : [];
        setPatients(list);
        if (!routePatientId && list.length > 0 && !selectedPatientId) {
          setSelectedPatientId(list[0]._id);
        }
      } catch (err) {
        console.error("Failed to load patients:", err);
      }
    }
    fetchPatients();
  }, [routePatientId, selectedPatientId]);

  // Load reports for selected patient
  useEffect(() => {
    async function fetchPatientReports() {
      if (!selectedPatientId) {
        setPatientReports([]);
        return;
      }
      try {
        const res = await api.get(`/patient/${selectedPatientId}/reports`);
        const list = Array.isArray(res.data) ? res.data : [];
        setPatientReports(list);
        if (
          routeReportId &&
          list.some((item) => item._id === routeReportId)
        ) {
          setSelectedReportId(routeReportId);
        } else {
          setSelectedReportId("");
        }
      } catch (err) {
        console.error("Failed to load patient reports:", err);
        setPatientReports([]);
      }
    }
    fetchPatientReports();
  }, [selectedPatientId, routeReportId]);

  const stopSpeaking = useCallback(() => {
    if (speechSynthesisSupported) {
      window.speechSynthesis.cancel();
    }
    setSpeaking(false);
  }, [speechSynthesisSupported]);

  const speakAnswer = useCallback(
    (text) => {
      if (!speechSynthesisSupported) {
        showToast(t("ttsUnsupported"), "warning");
        return;
      }

      window.speechSynthesis.cancel();
      const cleaned = cleanSpeechText(text);
      if (!cleaned) return;

      const utterance = new SpeechSynthesisUtterance(cleaned);
      utterance.lang = languageMeta.speechLocale;
      utterance.rate = 0.92;
      utterance.pitch = 1;

      const langPrefix = languageMeta.htmlLang.toLowerCase();
      const availableVoices =
        voices.length > 0 ? voices : window.speechSynthesis.getVoices();
      const match = availableVoices.find(
        (v) => v.lang && v.lang.toLowerCase().startsWith(langPrefix)
      );
      if (match) {
        utterance.voice = match;
      }

      utterance.onstart = () => setSpeaking(true);
      utterance.onend = () => setSpeaking(false);
      utterance.onerror = () => setSpeaking(false);

      window.speechSynthesis.speak(utterance);
    },
    [languageMeta, showToast, speechSynthesisSupported, t, voices]
  );

  async function askAI(overrideText) {
    const queryText = (overrideText ?? question).trim();
    if (!queryText) return;

    if (!selectedPatientId) {
      showToast(t("assistantNoPatientHint"), "warning");
      return;
    }

    stopSpeaking();

    const userMsg = {
      sender: "user",
      text: queryText,
      timestamp: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };

    const historyPayload = messages.slice(-6).map((m) => ({
      sender: m.sender,
      text: m.text,
    }));

    setMessages((prev) => [...prev, userMsg]);
    if (overrideText === undefined) {
      setQuestion("");
    }
    setLoading(true);

    try {
      const response = await api.post(`/assistant/${selectedPatientId}`, {
        question: queryText,
        language,
        report_id: selectedReportId || null,
        history: historyPayload,
      });

      const aiAnswer = response.data?.answer || "No response received.";
      const aiMsg = {
        sender: "ai",
        text: aiAnswer,
        timestamp: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      };

      setMessages((prev) => [...prev, aiMsg]);

      if (autoSpeak && speechSynthesisSupported) {
        speakAnswer(aiAnswer);
      }
    } catch (err) {
      console.error("Assistant error:", err);
      const fallbackError =
        err.response?.data?.detail ||
        "Unable to contact MediLens AI right now. Please try again.";
      setMessages((prev) => [
        ...prev,
        {
          sender: "ai",
          text: fallbackError,
          timestamp: new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
        },
      ]);
      showToast(fallbackError, "error");
    } finally {
      setLoading(false);
    }
  }

  function toggleListening() {
    if (!speechRecognitionSupported) {
      showToast(t("speechUnsupported"), "warning");
      return;
    }

    if (listening && recognitionRef.current) {
      recognitionRef.current.stop();
      setListening(false);
      return;
    }

    stopSpeaking();

    const SpeechRecognitionClass =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognitionClass();
    recognitionRef.current = recognition;
    recognition.lang = languageMeta.speechLocale;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => setListening(true);

    recognition.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript?.trim();
      if (transcript) {
        setQuestion(transcript);
        askAI(transcript);
      } else {
        showToast(t("micNoSpeechError"), "warning");
      }
    };

    recognition.onerror = (event) => {
      setListening(false);
      recognitionRef.current = null;
      if (event.error === "not-allowed" || event.error === "service-not-allowed") {
        showToast(t("micPermissionError"), "error");
      } else if (event.error === "no-speech") {
        showToast(t("micNoSpeechError"), "warning");
      } else if (event.error !== "aborted") {
        showToast(t("micGenericError"), "error");
      }
    };

    recognition.onend = () => {
      setListening(false);
      recognitionRef.current = null;
    };

    try {
      recognition.start();
    } catch (err) {
      console.error("Failed to start speech recognition:", err);
      setListening(false);
      showToast(t("micGenericError"), "error");
    }
  }

  function clearChat() {
    stopSpeaking();
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
    }
    setListening(false);
    setMessages([]);
    setQuestion("");
  }

  function handlePatientChange(nextId) {
    setSelectedPatientId(nextId);
    setSelectedReportId("");
    setMessages([]);
    if (nextId) {
      navigate(`/assistant/${nextId}`, { replace: true });
    } else {
      navigate("/assistant", { replace: true });
    }
  }

  const quickPrompts = [
    { label: t("quickQ1Label"), prompt: t("quickQ1Prompt") },
    { label: t("quickQ2Label"), prompt: t("quickQ2Prompt") },
    { label: t("quickQ3Label"), prompt: t("quickQ3Prompt") },
    { label: t("quickQ4Label"), prompt: t("quickQ4Prompt") },
  ];

  return (
    <div className="ml-page">
      <header className="ml-page-header">
        <div>
          <div className="ml-eyebrow">
            <FiMic />
            <span>{t("assistantEyebrow")}</span>
          </div>
          <h1>{t("assistantTitle")}</h1>
          <p>{t("assistantSubtitle")}</p>
        </div>

        <div className="assistant-header-controls">
          <button
            type="button"
            className={`ml-btn ml-btn-sm ${
              autoSpeak ? "ml-btn-teal" : "ml-btn-ghost"
            }`}
            onClick={() => {
              if (autoSpeak) stopSpeaking();
              setAutoSpeak((prev) => !prev);
            }}
          >
            {autoSpeak ? <FiVolume2 /> : <FiVolumeX />}
            <span>{t("autoSpeakLabel")}</span>
          </button>

          <button
            type="button"
            className="ml-btn ml-btn-ghost ml-btn-sm"
            onClick={clearChat}
          >
            <FiTrash2 />
            <span>{t("clearChat")}</span>
          </button>
        </div>
      </header>

      <section className="ml-glass-card assistant-shell">
        {/* Context Bar */}
        <div className="assistant-context-bar">
          <div className="assistant-context-field">
            <label htmlFor="assistant-patient">{t("selectPatientContext")}</label>
            <select
              id="assistant-patient"
              className="ml-select"
              value={selectedPatientId}
              onChange={(e) => handlePatientChange(e.target.value)}
            >
              <option value="">{t("selectPatientOption")}</option>
              {patients.map((pat) => (
                <option key={pat._id} value={pat._id}>
                  {pat.name} ({pat.age}, {pat.gender})
                </option>
              ))}
            </select>
          </div>

          <div className="assistant-context-field">
            <label htmlFor="assistant-report">{t("selectReportContext")}</label>
            <select
              id="assistant-report"
              className="ml-select"
              value={selectedReportId}
              onChange={(e) => setSelectedReportId(e.target.value)}
              disabled={!selectedPatientId || patientReports.length === 0}
            >
              <option value="">{t("latestReportOption")}</option>
              {patientReports.map((rep) => (
                <option key={rep._id} value={rep._id}>
                  {rep.filename} (
                  {rep.uploaded_at
                    ? new Date(rep.uploaded_at).toLocaleDateString()
                    : "N/A"}
                  )
                </option>
              ))}
            </select>
          </div>

          <div className="assistant-context-field">
            <label htmlFor="assistant-lang">
              <FiGlobe /> {t("languageLabel")}
            </label>
            <select
              id="assistant-lang"
              className="ml-select"
              value={language}
              onChange={(e) => {
                stopSpeaking();
                setLanguage(e.target.value);
              }}
            >
              {supportedLanguages.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.nativeLabel} ({lang.code})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Chat Messages Area */}
        <div className="assistant-chat-area">
          {messages.length === 0 ? (
            <div className="assistant-welcome">
              <div className="assistant-welcome-icon">
                <FiCpu />
              </div>
              <h3>{t("assistantWelcomeTitle")}</h3>
              <p>{t("assistantWelcomeDesc")}</p>
              {!selectedPatientId && (
                <span className="ml-badge ml-badge-cyan">
                  {t("assistantNoPatientHint")}
                </span>
              )}

              <div className="assistant-quick-grid">
                {quickPrompts.map((item) => (
                  <button
                    type="button"
                    key={item.label}
                    className="ml-chip-btn"
                    onClick={() => askAI(item.prompt)}
                    disabled={!selectedPatientId || loading}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <>
              {messages.map((msg, idx) => (
                <ChatBubble
                  key={`${msg.sender}-${idx}`}
                  sender={msg.sender}
                  text={msg.text}
                  timestamp={msg.timestamp}
                  onReplay={
                    msg.sender === "ai" ? (txt) => speakAnswer(txt) : undefined
                  }
                />
              ))}

              {loading && (
                <div className="assistant-thinking">
                  <span className="assistant-pulse" />
                  <span>{t("aiThinkingStatus")}</span>
                </div>
              )}
              <div ref={chatEndRef} />
            </>
          )}
        </div>

        {/* Quick Prompts Bar when chat is active */}
        {messages.length > 0 && (
          <div className="assistant-quick-strip">
            {quickPrompts.map((item) => (
              <button
                type="button"
                key={item.label}
                className="ml-chip-btn ml-chip-btn-sm"
                onClick={() => askAI(item.prompt)}
                disabled={!selectedPatientId || loading}
              >
                {item.label}
              </button>
            ))}
          </div>
        )}

        {/* Composer */}
        <div className="assistant-composer">
          <textarea
            className="ml-textarea"
            rows={2}
            placeholder={t("assistantPlaceholder")}
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                askAI();
              }
            }}
          />

          <div className="assistant-composer-actions">
            <div className="assistant-status-indicators">
              {listening && (
                <span className="status-pill status-pill-danger">
                  ● {t("listeningStatus")}
                </span>
              )}
              {speaking && (
                <span className="status-pill status-pill-cyan">
                  ● {t("speakingStatus")}
                </span>
              )}
              {!speechRecognitionSupported && (
                <span className="assistant-hint-text">
                  {t("speechUnsupported")}
                </span>
              )}
            </div>

            <div className="ml-row-actions">
              <button
                type="button"
                className={`ml-btn ${
                  listening ? "ml-btn-danger" : "ml-btn-teal"
                }`}
                onClick={toggleListening}
                disabled={loading}
                title={listening ? t("stopMic") : t("startMic")}
              >
                {listening ? <FiSquare /> : <FiMic />}
                <span>{listening ? t("stopMic") : t("startMic")}</span>
              </button>

              {speaking && (
                <button
                  type="button"
                  className="ml-btn ml-btn-outline"
                  onClick={stopSpeaking}
                >
                  <FiSquare />
                  <span>{t("stopSpeaking")}</span>
                </button>
              )}

              <button
                type="button"
                className="ml-btn ml-btn-primary"
                onClick={() => askAI()}
                disabled={loading || !question.trim()}
              >
                <FiSend />
                <span>{t("sendMessage")}</span>
              </button>
            </div>
          </div>

          <div className="ml-safety-banner mt-2">
            <FiShield />
            <span>{t("medicalDisclaimerShort")}</span>
          </div>
        </div>
      </section>
    </div>
  );
}

export default VoiceAssistant;
