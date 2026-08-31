import { useState } from "react";
import { useParams } from "react-router-dom";
import api from "../services/api";

import ChatBubble from "../components/ChatBubble";

import {
    FaMicrophone,
    FaPaperPlane,
    FaStop,
    FaTrash
} from "react-icons/fa";

function VoiceAssistant() {

    const { id } = useParams();

    const [question, setQuestion] = useState("");

    const [messages, setMessages] = useState([]);

    const [loading, setLoading] = useState(false);

    const [listening, setListening] = useState(false);

    //-------------------------------------------------
    // Remove Markdown before speaking
    //-------------------------------------------------

    function cleanText(text) {

        return text
            .replace(/#{1,6}\s?/g, "")
            .replace(/\*\*/g, "")
            .replace(/\*/g, "")
            .replace(/`/g, "")
            .replace(/_/g, "")
            .replace(/>/g, "")
            .replace(/•/g, "")
            .replace(/\n/g, ". ");
    }

    //-------------------------------------------------
    // Ask AI
    //-------------------------------------------------

    async function askAI(text = question) {

        if (text.trim() === "") return;

        try {

            setLoading(true);

            const response = await api.post(

                `/assistant/${id}`,

                {
                    question: text
                }

            );

            setMessages((prev) => [

                ...prev,

                {
                    sender: "user",
                    text: text
                },

                {
                    sender: "ai",
                    text: response.data.answer
                }

            ]);

            const speech = new SpeechSynthesisUtterance(

                cleanText(response.data.answer)

            );

            speech.lang = "en-US";

            speech.rate = 0.9;

            speech.pitch = 1;

            speech.volume = 1;

            window.speechSynthesis.cancel();

            window.speechSynthesis.speak(speech);

            setQuestion("");

        }

        catch (error) {

            console.log(error);

            alert("Unable to contact AI.");

        }

        finally {

            setLoading(false);

        }

    }

    //-------------------------------------------------
    // Voice Recognition
    //-------------------------------------------------

    function startListening() {

        if (!("webkitSpeechRecognition" in window)) {

            alert("Speech Recognition not supported.");

            return;

        }

        const recognition = new window.webkitSpeechRecognition();

        recognition.lang = "en-US";

        recognition.interimResults = false;

        recognition.maxAlternatives = 1;

        recognition.start();

        setListening(true);

        recognition.onresult = (event) => {

            const text = event.results[0][0].transcript;

            setQuestion(text);

            askAI(text);

        };

        recognition.onend = () => {

            setListening(false);

        };

        recognition.onerror = () => {

            setListening(false);

        };

    }

    //-------------------------------------------------
    // Stop Speaking
    //-------------------------------------------------

    function stopSpeaking() {

        window.speechSynthesis.cancel();

    }

    //-------------------------------------------------
    // Clear Chat
    //-------------------------------------------------

    function clearChat() {

        stopSpeaking();

        setMessages([]);

    }

    return (

        <div className="container mt-4">

            <div className="card shadow">

                <div className="card-header bg-primary text-white">

                    <h3>🤖 MediLens AI Assistant</h3>

                    <small>Your Personal Medical Assistant</small>

                </div>

                <div
                    className="card-body"
                    style={{
                        height: "450px",
                        overflowY: "auto",
                        background: "#eef7ff"
                    }}
                >

                    {

                        messages.length === 0 &&

                        <div className="text-center text-muted mt-5">

                            <h5>

                                👋 Hello!

                            </h5>

                            <p>

                                Ask me anything about your medical report.

                            </p>

                        </div>

                    }

                    {

                        messages.map((msg, index) => (

                            <ChatBubble

                                key={index}

                                sender={msg.sender}

                                text={msg.text}

                            />

                        ))

                    }

                    {

                        loading &&

                        <div className="text-primary">

                            🤖 Thinking...

                        </div>

                    }

                </div>

                <div className="card-footer">

                    <textarea

                        className="form-control"

                        rows="3"

                        placeholder="Type your question..."

                        value={question}

                        onChange={(e) =>
                            setQuestion(e.target.value)
                        }

                    />

                    <br />

                    <div className="d-flex gap-2">

                        <button

                            className="btn btn-primary"

                            onClick={() => askAI()}

                        >

                            <FaPaperPlane />

                        </button>

                        <button

                            className={`btn ${
                                listening
                                    ? "btn-danger"
                                    : "btn-success"
                            }`}

                            onClick={startListening}

                        >

                            <FaMicrophone />

                        </button>

                        <button

                            className="btn btn-warning"

                            onClick={stopSpeaking}

                        >

                            <FaStop />

                        </button>

                        <button

                            className="btn btn-secondary"

                            onClick={clearChat}

                        >

                            <FaTrash />

                        </button>

                    </div>

                </div>

            </div>

        </div>

    );

}

export default VoiceAssistant;
