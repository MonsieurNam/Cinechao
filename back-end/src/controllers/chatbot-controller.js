const { querySqlServer } = require("../services/chatbot-service");

const askChatbot = async (req, res) => {
  try {
    const { message } = req.body;

    if (!message) {
      return res.status(400).json({ message: "Missing message" });
    }

    const result = await querySqlServer(message);
    res.json({ 
      success: true,
      answer: result 
    });
  } catch (err) {
    console.error("ERROR LOG: ", new Date().toLocaleString(), err);
    res.status(500).json({ 
      success: false,
      message: "Internal server error",
      error: err.message
    });
  }
};

module.exports = { askChatbot };
