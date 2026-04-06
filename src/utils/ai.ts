import axios from "axios";

export const askAI = async (prompt: string) => {
  try {
    const response = await axios.post(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        model: "openai/gpt-3.5-turbo",
        messages: [
          {
            role: "user",
            content: prompt,
          },
        ],
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
          "Content-Type": "application/json",
          "HTTP-Referer": "http://localhost:3000",
          "X-Title": "whatsapp-ai-system",
        },
      }
    );

    return response.data.choices[0].message.content;

  } catch (error: any) {
    console.error(" ERROR REAL:", error.response?.data);
    throw error;
  }
};