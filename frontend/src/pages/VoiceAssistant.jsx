import { useState, useRef } from "react";
import { useParams } from "react-router-dom";
import api from "../services/api";
import ChatBubble from "../components/ChatBubble";

import {
    FaMicrophone,
    FaPaperPlane,
    FaStop,
    FaTrash,
    FaLanguage
} from "react-icons/fa";

function VoiceAssistant() {

    const { id } = useParams();

    const [question, setQuestion] = useState("");
    const [messages, setMessages] = useState([]);
    const [loading, setLoading] = useState(false);
    const [listening, setListening] = useState(false);
    const [language, setLanguage] = useState("English");
    const [speaking, setSpeaking] = useState(false);

    const recognitionRef = useRef(null);

    // ==================================================
    // LANGUAGE SETTINGS
    // ==================================================

    const languageSettings = {

        English: {
            speech: "en-US",
            placeholder: "Ask something about your medical report..."
        },

        Tamil: {
            speech: "ta-IN",
            placeholder: "உங்கள் மருத்துவ அறிக்கை பற்றி கேளுங்கள்..."
        },

        Hindi: {
            speech: "hi-IN",
            placeholder: "अपनी मेडिकल रिपोर्ट के बारे में पूछें..."
        },

        Telugu: {
            speech: "te-IN",
            placeholder: "మీ వైద్య నివేదిక గురించి అడగండి..."
        },

        Malayalam: {
            speech: "ml-IN",
            placeholder: "നിങ്ങളുടെ മെഡിക്കൽ റിപ്പോർട്ടിനെക്കുറിച്ച് ചോദിക്കൂ..."
        }
    };


    // ==================================================
    // CLEAN AI TEXT BEFORE SPEAKING
    // ==================================================

    function cleanText(text) {

        if (!text) return "";

        let cleaned = text;

        // Remove markdown headings
        cleaned = cleaned.replace(/^#{1,6}\s*/gm, "");

        // Remove bold
        cleaned = cleaned.replace(/\*\*(.*?)\*\*/g, "$1");

        // Remove italic
        cleaned = cleaned.replace(/\*(.*?)\*/g, "$1");

        // Remove inline code
        cleaned = cleaned.replace(/`(.*?)`/g, "$1");

        // Remove markdown links
        cleaned = cleaned.replace(
            /\[([^\]]+)\]\([^)]+\)/g,
            "$1"
        );

        // Remove bullet points
        cleaned = cleaned.replace(/^\s*[-*•]\s*/gm, "");

        // Remove numbered list formatting
        cleaned = cleaned.replace(/^\s*\d+\.\s*/gm, "");

        // Remove blockquotes
        cleaned = cleaned.replace(/^>\s*/gm, "");

        // Remove horizontal lines
        cleaned = cleaned.replace(/^[-*_]{3,}$/gm, "");

        // Replace new lines with pauses
        cleaned = cleaned.replace(/\n+/g, ". ");

        // Remove extra spaces
        cleaned = cleaned.replace(/\s+/g, " ");

        return cleaned.trim();
    }


    // ==================================================
    // STOP AI SPEAKING
    // ==================================================

    function stopSpeaking() {

        if ("speechSynthesis" in window) {

            window.speechSynthesis.cancel();

            setSpeaking(false);
        }
    }


    // ==================================================
    // SPEAK AI RESPONSE
    // ==================================================

    function speakAnswer(text) {

        if (!("speechSynthesis" in window)) {

            alert(
                "Text-to-speech is not supported in this browser."
            );

            return;
        }

        // Stop previous speech
        window.speechSynthesis.cancel();

        const cleanedText = cleanText(text);

        if (!cleanedText) return;

        const speech =
            new SpeechSynthesisUtterance(cleanedText);

        speech.lang =
            languageSettings[language].speech;

        speech.rate = 0.88;
        speech.pitch = 1;
        speech.volume = 1;

        const voices =
            window.speechSynthesis.getVoices();

        const languageCode =
            languageSettings[language]
                .speech
                .split("-")[0]
                .toLowerCase();

        const matchingVoice =
            voices.find(
                (voice) =>
                    voice.lang &&
                    voice.lang
                        .toLowerCase()
                        .startsWith(languageCode)
            );

        if (matchingVoice) {
            speech.voice = matchingVoice;
        }

        speech.onstart = () => {
            setSpeaking(true);
        };

        speech.onend = () => {
            setSpeaking(false);
        };

        speech.onerror = () => {
            setSpeaking(false);
        };

        window.speechSynthesis.speak(speech);
    }


    // ==================================================
    // ASK AI
    // ==================================================

    async function askAI(text = question) {

        if (!text || text.trim() === "") {
            return;
        }

        try {

            setLoading(true);

            // Stop previous speech
            stopSpeaking();

            const response = await api.post(
                `/assistant/${id}`,
                {
                    question: text,
                    language: language
                }
            );

            const aiAnswer =
                response.data.answer;

            // Add user + AI messages
            setMessages((previousMessages) => [

                ...previousMessages,

                {
                    sender: "user",
                    text: text
                },

                {
                    sender: "ai",
                    text: aiAnswer
                }

            ]);

            // Speak AI answer
            speakAnswer(aiAnswer);

            // Clear input
            setQuestion("");

        }

        catch (error) {

            console.log("AI Error:", error);

            setMessages((previousMessages) => [

                ...previousMessages,

                {
                    sender: "ai",
                    text:
                        "Sorry, I was unable to contact the AI assistant."
                }

            ]);

        }

        finally {

            setLoading(false);
        }
    }


    // ==================================================
    // VOICE INPUT
    // ==================================================

    function startListening() {

        if (!("webkitSpeechRecognition" in window)) {

            alert(
                "Speech recognition is not supported. Please use Google Chrome."
            );

            return;
        }

        // If already listening → STOP
        if (listening && recognitionRef.current) {

            recognitionRef.current.stop();

            setListening(false);

            return;
        }

        const recognition =
            new window.webkitSpeechRecognition();

        recognitionRef.current = recognition;

        recognition.lang =
            languageSettings[language].speech;

        recognition.interimResults = false;

        recognition.maxAlternatives = 1;

        recognition.onstart = () => {

            setListening(true);
        };

        recognition.onresult = (event) => {

            const text =
                event.results[0][0].transcript;

            setQuestion(text);

            // Automatically ask AI
            askAI(text);
        };

        recognition.onend = () => {

            setListening(false);

            recognitionRef.current = null;
        };

        recognition.onerror = (error) => {

            console.log(
                "Speech recognition error:",
                error
            );

            setListening(false);

            recognitionRef.current = null;
        };

        recognition.start();
    }


    // ==================================================
    // STOP LISTENING
    // ==================================================

    function stopListening() {

        if (recognitionRef.current) {

            recognitionRef.current.stop();

            recognitionRef.current = null;
        }

        setListening(false);
    }


    // ==================================================
    // CLEAR CHAT
    // ==================================================

    function clearChat() {

        stopSpeaking();

        stopListening();

        setMessages([]);

        setQuestion("");
    }


    // ==================================================
    // QUICK QUESTIONS
    // ==================================================

    function quickQuestion(text) {

        setQuestion(text);

        askAI(text);
    }


    // ==================================================
    // CHANGE LANGUAGE
    // ==================================================

    function changeLanguage(event) {

        stopSpeaking();

        stopListening();

        setLanguage(event.target.value);
    }


    // ==================================================
    // UI
    // ==================================================

    return (

        <div className="container mt-4 mb-5">

            <div className="card shadow-lg border-0">


                {/* =====================================
                    HEADER
                ===================================== */}

                <div
                    className="card-header bg-primary text-white p-3"
                    style={{
                        borderRadius: "8px 8px 0 0"
                    }}
                >

                    <div className="d-flex justify-content-between align-items-center">

                        <div>

                            <h3 className="mb-1">

                                🤖 MediLens AI Assistant

                            </h3>

                            <small>

                                Understand your medical report
                                in simple language

                            </small>

                        </div>


                        {/* LANGUAGE */}

                        <div className="d-flex align-items-center">

                            <FaLanguage
                                className="me-2"
                                size={22}
                            />

                            <select
                                className="form-select form-select-sm"
                                style={{
                                    width: "140px"
                                }}
                                value={language}
                                onChange={changeLanguage}
                            >

                                <option value="English">
                                    English
                                </option>

                                <option value="Tamil">
                                    தமிழ்
                                </option>

                                <option value="Hindi">
                                    हिन्दी
                                </option>

                                <option value="Telugu">
                                    తెలుగు
                                </option>

                                <option value="Malayalam">
                                    മലയാളം
                                </option>

                            </select>

                        </div>

                    </div>

                </div>


                {/* =====================================
                    CHAT AREA
                ===================================== */}

                <div
                    className="card-body"
                    style={{
                        height: "450px",
                        overflowY: "auto",
                        background: "#f5f9ff"
                    }}
                >

                    {/* EMPTY STATE */}

                    {messages.length === 0 && (

                        <div
                            className="text-center text-muted mt-4"
                        >

                            <div
                                style={{
                                    fontSize: "55px"
                                }}
                            >
                                🩺
                            </div>

                            <h4>

                                Hello! 👋

                            </h4>

                            <p>

                                I can understand your medical
                                report and explain the important
                                points in simple language.

                            </p>

                            <p className="small">

                                Language:

                                {" "}

                                <strong>
                                    {language}
                                </strong>

                            </p>


                            {/* QUICK QUESTIONS */}

                            <div className="d-flex flex-wrap justify-content-center gap-2 mt-3">

                                <button
                                    className="btn btn-outline-primary btn-sm"
                                    onClick={() =>
                                        quickQuestion(
                                            "Analyze my complete medical report and give me a very short overall health summary. Mention only the most important abnormal findings, important good findings, and what I should do next. Do not read the entire report."
                                        )
                                    }
                                >

                                    📋 Health Summary

                                </button>


                                <button
                                    className="btn btn-outline-danger btn-sm"
                                    onClick={() =>
                                        quickQuestion(
                                            "Analyze my complete medical report and tell me only the 2 to 4 most important findings that need attention. Explain them in very simple language. Do not list the whole report."
                                        )
                                    }
                                >

                                    ⚠️ Important Findings

                                </button>


                                <button
                                    className="btn btn-outline-success btn-sm"
                                    onClick={() =>
                                        quickQuestion(
                                            "Look at my complete medical report and tell me only the most important healthy or normal findings. Do not list every normal test."
                                        )
                                    }
                                >

                                    ✅ Good News

                                </button>


                                <button
                                    className="btn btn-outline-warning btn-sm"
                                    onClick={() =>
                                        quickQuestion(
                                            "Based on my complete medical report, give me only 2 or 3 simple general things I should do next. Do not repeat the report."
                                        )
                                    }
                                >

                                    💡 What Should I Do?

                                </button>

                            </div>

                        </div>

                    )}


                    {/* MESSAGES */}

                    {messages.map((msg, index) => (

                        <ChatBubble
                            key={index}
                            sender={msg.sender}
                            text={msg.text}
                        />

                    ))}


                    {/* LOADING */}

                    {loading && (

                        <div className="text-primary mt-3">

                            🤖 MediLens AI is analyzing
                            your report...

                        </div>

                    )}

                </div>


                {/* =====================================
                    QUICK ACTIONS
                ===================================== */}

                <div className="px-3 pt-3">

                    <div className="d-flex flex-wrap gap-2">

                        <button
                            className="btn btn-outline-primary btn-sm"
                            onClick={() =>
                                quickQuestion(
                                    "Give me a very short overall health summary based on my complete medical report. Mention only the important points."
                                )
                            }
                        >
                            📋 Summary
                        </button>


                        <button
                            className="btn btn-outline-danger btn-sm"
                            onClick={() =>
                                quickQuestion(
                                    "Tell me the most important abnormal findings in my medical report and explain them simply."
                                )
                            }
                        >
                            ⚠️ Concerns
                        </button>


                        <button
                            className="btn btn-outline-success btn-sm"
                            onClick={() =>
                                quickQuestion(
                                    "Tell me the important good or healthy findings in my medical report."
                                )
                            }
                        >
                            ✅ Good News
                        </button>


                        <button
                            className="btn btn-outline-warning btn-sm"
                            onClick={() =>
                                quickQuestion(
                                    "Give me 2 or 3 simple general health suggestions based on my medical report."
                                )
                            }
                        >
                            🥗 Advice
                        </button>

                    </div>

                </div>


                {/* =====================================
                    INPUT
                ===================================== */}

                <div className="card-footer bg-white">

                    <textarea
                        className="form-control"
                        rows="3"
                        placeholder={
                            languageSettings[language]
                                .placeholder
                        }
                        value={question}
                        onChange={(e) =>
                            setQuestion(e.target.value)
                        }
                    />

                    <br />


                    <div className="d-flex gap-2">


                        {/* SEND */}

                        <button
                            className="btn btn-primary"
                            onClick={() => askAI()}
                            disabled={
                                loading ||
                                question.trim() === ""
                            }
                            title="Ask AI"
                        >

                            <FaPaperPlane />

                        </button>


                        {/* MICROPHONE */}

                        <button
                            className={`btn ${
                                listening
                                    ? "btn-danger"
                                    : "btn-success"
                            }`}
                            onClick={startListening}
                            disabled={loading}
                            title={
                                listening
                                    ? "Stop listening"
                                    : "Speak"
                            }
                        >

                            {listening ? (
                                <FaStop />
                            ) : (
                                <FaMicrophone />
                            )}

                        </button>


                        {/* STOP AI VOICE */}

                        <button
                            className="btn btn-warning"
                            onClick={stopSpeaking}
                            title="Stop AI speaking"
                            disabled={!speaking}
                        >

                            <FaStop />

                        </button>


                        {/* CLEAR */}

                        <button
                            className="btn btn-secondary"
                            onClick={clearChat}
                            title="Clear conversation"
                        >

                            <FaTrash />

                        </button>

                    </div>


                    {/* STATUS */}

                    <div className="mt-2">

                        {listening && (

                            <small className="text-danger">

                                🎤 Listening...

                            </small>

                        )}

                        {speaking && (

                            <small className="text-primary ms-3">

                                🔊 AI is speaking...

                            </small>

                        )}

                    </div>


                    {/* DISCLAIMER */}

                    <small className="text-muted d-block mt-2">

                        ⚠️ MediLens AI provides educational
                        information only. It does not replace
                        professional medical advice or diagnosis.

                    </small>

                </div>

            </div>

        </div>
    );
}

export default VoiceAssistant;
