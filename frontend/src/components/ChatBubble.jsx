import { FiCpu, FiUser, FiVolume2 } from "react-icons/fi";
import { useLanguage } from "../context/LanguageContext";

function ChatBubble({ sender, text, timestamp, onReplay }) {
  const isUser = sender === "user";
  const { t } = useLanguage();

  return (
    <div className={`chat-row ${isUser ? "chat-row-user" : "chat-row-ai"}`}>
      {!isUser && (
        <div className="chat-avatar chat-avatar-ai" aria-hidden="true">
          <FiCpu />
        </div>
      )}

      <div className={`chat-bubble ${isUser ? "chat-bubble-user" : "chat-bubble-ai"}`}>
        <div className="chat-bubble-text">{text}</div>

        <div className="chat-bubble-meta">
          {timestamp && <span>{timestamp}</span>}
          {!isUser && onReplay && (
            <button
              type="button"
              className="chat-replay-btn"
              onClick={() => onReplay(text)}
              title={t("replayAudio")}
            >
              <FiVolume2 />
              <span>{t("replayAudio")}</span>
            </button>
          )}
        </div>
      </div>

      {isUser && (
        <div className="chat-avatar chat-avatar-user" aria-hidden="true">
          <FiUser />
        </div>
      )}
    </div>
  );
}

export default ChatBubble;
