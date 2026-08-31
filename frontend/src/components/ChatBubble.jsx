function ChatBubble({ sender, text }) {

    const isUser = sender === "user";

    return (

        <div
            className={`d-flex mb-3 ${
                isUser
                    ? "justify-content-end"
                    : "justify-content-start"
            }`}
        >

            <div
                className={`p-3 rounded-4 shadow ${
                    isUser
                        ? "bg-primary text-white"
                        : "bg-white"
                }`}
                style={{
                    maxWidth: "75%",
                    whiteSpace: "pre-wrap"
                }}
            >

                {text}

            </div>

        </div>

    );

}

export default ChatBubble;
