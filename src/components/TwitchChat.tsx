import { useEffect, useState } from "react";
import tmi from "tmi.js";

type Message = {
  user: string;
  text: string;
};

export function TwitchChat() {
  const [messages, setMessages] = useState<Message[]>([]);

  useEffect(() => {
    const client = new tmi.Client({
      channels: ["gabsffz"],
    });

    client.connect();

    client.on("message", (_channel, tags, message) => {
      setMessages((prev) => [
        ...prev.slice(-25),
        {
          user: tags["display-name"] || "user",
          text: message,
        },
      ]);
    });

    return () => {
      client.disconnect();
    };
  }, []);

  return (
    <section className="glass rounded-3xl p-5 h-155 overflow-hidden flex flex-col">
      <div className="mb-4">
        <div className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Chat ao vivo</div>

        <h3 className="text-lg font-semibold tracking-tight mt-1">Twitch Chat</h3>
      </div>

      <div className="flex-1 overflow-y-auto space-y-3 pr-2">
        {messages.map((msg, i) => (
          <div key={i} className="bg-white/5 border border-white/5 rounded-2xl px-4 py-3">
            <span className="font-semibold text-purple-400">{msg.user}</span>

            <span className="text-white/90 ml-2">{msg.text}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
