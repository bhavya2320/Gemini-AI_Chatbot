

const API_KEY = "YOUR_API_KEY_HERE";

// Gemini AI Chatbot





// Use the model recommended in your API error
const MODEL = "gemini-3.5-flash-lite";
const form = document.getElementById("chatForm");
const input = document.getElementById("userInput");
const messages = document.getElementById("messages");
const sendBtn = document.getElementById("sendBtn");

let chatHistory = [];
let isSending = false;

form.addEventListener("submit", async function(event) {

    event.preventDefault();

    const message = input.value.trim();

    if (!message || isSending) return;

    if (API_KEY === "YOUR_API_KEY_HERE") {
        alert("Please enter your Gemini API key!");
        return;
    }

    isSending = true;
    sendBtn.disabled = true;

    // Display user message
    const userMsg = document.createElement("p");
    userMsg.className = "user";
    userMsg.textContent = "You: " + message;
    messages.appendChild(userMsg);

    input.value = "";

    // Display loading message
    const botMsg = document.createElement("p");
    botMsg.className = "bot";
    botMsg.textContent = "Bot: Thinking...";
    messages.appendChild(botMsg);

    messages.scrollTop = messages.scrollHeight;

    const newHistory = [
        ...chatHistory,
        {
            role: "user",
            parts: [{ text: message }]
        }
    ];

    try {

        const response = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`,
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json",
                    "x-goog-api-key": API_KEY
                },

                body: JSON.stringify({
                    contents: newHistory,
                    generationConfig: {
                        maxOutputTokens: 1024
                    }
                }),

                signal: AbortSignal.timeout(120000)
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.error?.message || "API request failed"
            );
        }

        const answer = data.candidates?.[0]?.content?.parts
            ?.map(part => part.text || "")
            .join("");

        if (!answer) {
            throw new Error("No answer received from Gemini.");
        }

        botMsg.textContent = "Bot: " + answer;

        // Save successful conversation
        chatHistory = [
            ...newHistory,
            {
                role: "model",
                parts: [{ text: answer }]
            }
        ];

    }

    catch(error) {

        console.error(error);

        if (error.name === "TimeoutError") {
            botMsg.textContent =
                "Bot: Request timed out. Please try again.";
        }
        else if (error.name === "AbortError") {
            botMsg.textContent =
                "Bot: Request cancelled. Please try again.";
        }
        else {
            botMsg.textContent =
                "Bot: " + error.message;
        }

    }

    finally {

        isSending = false;
        sendBtn.disabled = false;
        input.focus();

        messages.scrollTop = messages.scrollHeight;

    }

});
