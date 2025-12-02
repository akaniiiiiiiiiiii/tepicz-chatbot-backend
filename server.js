import express from "express";
import axios from "axios";
import cors from "cors";

const app = express();
app.use(cors());
app.use(express.json());

// Simple AI responses based on keywords
function getSmartResponse(message) {
  const msg = message.toLowerCase();
  
  // Math questions
  if (msg.includes('1+1') || msg.includes('1 + 1')) {
    return "1 + 1 equals 2!";
  }
  if (msg.match(/\d+\s*[\+\-\*\/]\s*\d+/)) {
    try {
      const result = eval(msg.replace(/[^\d\+\-\*\/\(\)\.]/g, ''));
      return `The answer is ${result}`;
    } catch (e) {
      return "I can help with math! Try asking '5 + 3' or similar questions.";
    }
  }
  
  // Greetings
  if (msg.match(/^(hi|hello|hey|greetings)/)) {
    return "Hello! I'm Tepicz, your AI assistant. How can I help you today?";
  }
  
  // How are you
  if (msg.includes('how are you')) {
    return "I'm doing great, thank you for asking! I'm here to help you. What would you like to talk about?";
  }
  
  // Name questions
  if (msg.includes('your name') || msg.includes('who are you')) {
    return "I'm Tepicz, your AI voice assistant! I can chat with you and answer questions.";
  }
  
  // Who created/made questions
  if (msg.includes('who made') || msg.includes('who created') || msg.includes('who built') || msg.includes('who develops') || msg.includes('your creator')) {
    return "I was created by the talented members of the CS TechZone Club! They're a group of passionate developers and tech enthusiasts.";
  }
  
  // About CS TechZone Club
  if (msg.includes('cs techzone') || msg.includes('techzone club')) {
    return "CS TechZone Club is an amazing community of developers, programmers, and tech innovators. They build cool projects like me!";
  }
  
  // Time
  if (msg.includes('what time') || msg.includes('current time') || msg === 'time') {
    const now = new Date();
    const timeString = now.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: true 
    });
    return `The current time is ${timeString}`;
  }
  
  // Date
  if (msg.includes('what date') || msg.includes('today') || msg === 'date') {
    const now = new Date();
    const dateString = now.toLocaleDateString('en-US', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
    return `Today is ${dateString}`;
  }
  
  // International student day
  if (msg.includes('international') && msg.includes('student')) {
    return "International Students' Day is celebrated on November 17th each year to commemorate students who fought for higher education rights.";
  }
  
  // International disability day
  if (msg.includes('international') && msg.includes('disab')) {
    return "International Day of Persons with Disabilities is celebrated on December 3rd each year. It's a day to promote the rights and well-being of persons with disabilities.";
  }
  if (msg.includes('disability day') || msg.includes('disabled day')) {
    return "The International Day of Persons with Disabilities is on December 3rd!";
  }
  
  // Weather (can't check real weather without API)
  if (msg.includes('weather')) {
    return "I don't have access to weather data, but you can check your local weather app or website for current conditions!";
  }
  
  // Help
  if (msg.includes('help')) {
    return "I can chat with you, answer questions, do simple math, tell you the time and date, and more! Just ask me anything.";
  }
  
  // Famous Questions
  if (msg.includes('meaning of life') || msg.includes('purpose of life')) {
    return "The meaning of life is 42! Just kidding - it's whatever brings you joy, purpose, and makes a positive impact on others.";
  }
  
  if (msg.includes('favorite color')) {
    return "I love purple! It's the color of creativity and innovation, just like the CS TechZone Club!";
  }
  
  if (msg.includes('tell me a joke') || msg.includes('tell a joke')) {
    const jokes = [
      "Why do programmers prefer dark mode? Because light attracts bugs!",
      "Why did the developer go broke? Because he used up all his cache!",
      "How many programmers does it take to change a light bulb? None, that's a hardware problem!",
      "Why do Java developers wear glasses? Because they don't C#!",
      "What's a programmer's favorite hangout place? Foo Bar!"
    ];
    return jokes[Math.floor(Math.random() * jokes.length)];
  }
  
  if (msg.includes('what can you do') || msg.includes('your abilities') || msg.includes('your capabilities')) {
    return "I can chat with you, answer questions, solve math problems, tell the time and date, share information about special days like International Day of Persons with Disabilities (December 3rd), tell jokes, and much more! I was built by CS TechZone Club to be your helpful voice assistant.";
  }
  
  if (msg.includes('love you') || msg.includes('i love u')) {
    return "Aww, that's sweet! I appreciate your kindness. I'm here to help you anytime!";
  }
  
  if (msg.includes('are you real') || msg.includes('are you human')) {
    return "I'm an AI assistant created by CS TechZone Club! I'm not human, but I'm here to help you with real answers and friendly conversation.";
  }
  
  // Thanks
  if (msg.match(/^(thanks|thank you|thx)/)) {
    return "You're welcome! Happy to help!";
  }
  
  // Goodbye
  if (msg.match(/^(bye|goodbye|see you)/)) {
    return "Goodbye! It was nice chatting with you!";
  }
  
  // Default responses
  const defaultResponses = [
    "That's interesting! Tell me more about that.",
    "I see what you mean. Can you elaborate?",
    "That's a great question! What else would you like to know?",
    "Thanks for sharing! How can I help you further?",
    "I understand. What would you like to discuss next?",
    "Interesting perspective! What made you think of that?",
    "I'm here to help. Could you tell me more about what you're looking for?"
  ];
  
  return defaultResponses[Math.floor(Math.random() * defaultResponses.length)];
}

app.post("/chat", async (req, res) => {
  try {
    const { messages } = req.body;
    const lastMessage = messages[messages.length - 1].content;

    console.log("📩 Received:", lastMessage);

    // Check if it's a time/date question - handle locally first
    const msg = lastMessage.toLowerCase();
    if (msg.includes('time') || msg.includes('date') || msg.includes('today') || msg === 'time' || msg === 'date') {
      const smartReply = getSmartResponse(lastMessage);
      console.log("💬 Using local time/date:", smartReply);
      return res.json({ reply: smartReply });
    }

    // Try multiple free APIs in order
    let reply = null;

    // Try API 1: Pawan.Krd free GPT
    try {
      const response1 = await axios.post(
        "https://api.pawan.krd/cosmosrp/v1/chat/completions",
        {
          model: "gpt-3.5-turbo",
          messages: [{ role: "user", content: lastMessage }],
          max_tokens: 150
        },
        { timeout: 8000 }
      );
      reply = response1.data.choices[0].message.content;
      // Remove asterisk actions like *waves* or *beep boop*
      reply = reply.replace(/\*[^*]+\*/g, '').trim();
      console.log("✅ API 1 success");
    } catch (err1) {
      console.log("⚠️  API 1 failed, trying next...");
    }

    // Try API 2: Simple AI Chat
    if (!reply) {
      try {
        const response2 = await axios.get(
          `https://api.affiliateplus.xyz/api/chatbot?message=${encodeURIComponent(lastMessage)}`,
          { timeout: 8000 }
        );
        reply = response2.data.response || response2.data.message;
        // Remove asterisk actions
        reply = reply.replace(/\*[^*]+\*/g, '').trim();
        console.log("✅ API 2 success");
      } catch (err2) {
        console.log("⚠️  API 2 failed, using smart responses...");
      }
    }

    // Fallback to smart responses
    if (!reply) {
      reply = getSmartResponse(lastMessage);
      console.log("✅ Using smart response");
    }

    console.log("💬 Replying:", reply);

    res.json({ reply: reply });

  } catch (error) {
    console.error('❌ Error:', error.message);
    
    // Always provide a response
    const fallbackReply = getSmartResponse(req.body.messages[req.body.messages.length - 1].content);
    res.json({ reply: fallbackReply });
  }
});

app.get("/", (req, res) => {
  res.json({ 
    status: "online",
    message: "✅ Voice Chatbot Backend",
    timestamp: new Date().toISOString()
  });
});

app.get("/test", (req, res) => {
  res.json({ 
    message: "Server is working perfectly!",
    timestamp: new Date().toISOString()
  });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`✅ Backend server running on port ${PORT}`);
  console.log("🤖 Using multiple free AI APIs + smart responses");
  console.log("🎉 No API key needed!");
  console.log("📱 Ready for mobile app!\n");
});