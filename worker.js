export default {
  async fetch(request, env) {
    if (request.method === "POST") {
      const update = await request.json();
      if (update.message && update.message.text) {
        const chatId = update.message.chat.id;
        const userText = update.message.text;

        const apiResponse = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${env.GEMINI_API_KEY}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              contents: [{ parts: [{ text: userText }] }]
            })
          }
        );

        const data = await apiResponse.json();
        const botReply =
          data?.candidates?.[0]?.content?.parts?.[0]?.text ||
          `API Error: ${data?.error?.message || JSON.stringify(data)}`;

        await fetch(`https://api.telegram.org/bot${env.BOT_TOKEN}/sendMessage`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            chat_id: chatId,
            text: botReply
          })
        });
      }
    }
    return new Response("OK");
  }
};
