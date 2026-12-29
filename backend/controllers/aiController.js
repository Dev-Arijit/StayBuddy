const { GoogleGenAI } = require("@google/genai");
const Property = require("../models/Property");

let ai;
try {
  ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
} catch (e) {
  console.warn("Gemini AI SDK init warning:", e.message);
}

/*
  GENERATE PROPERTY DESCRIPTION
  Owner only — takes property details and returns an AI-written listing description
*/
exports.generateDescription = async (req, res) => {
  try {
    if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === "your_gemini_api_key_here") {
      return res.status(500).json({ success: false, message: "Gemini API key is not configured. Please add your key to the .env file." });
    }

    const { title, location, price, capacity, amenities, type } = req.body;

    if (!title && !location) {
      return res.status(400).json({
        success: false,
        message: "Please provide at least a title or location to generate a description.",
      });
    }

    const amenitiesStr = amenities && amenities.length > 0 ? amenities.join(", ") : "Not specified";

    const prompt =
      "You are a real estate copywriter specializing in student accommodation. " +
      "Write an engaging, warm, and professional property listing description (3-4 sentences max, around 60-80 words).\n\n" +
      "Property details:\n" +
      "- Title: " + (title || "Not specified") + "\n" +
      "- Location: " + (location || "Not specified") + "\n" +
      "- Monthly Rent: Rs." + (price || "Not specified") + "\n" +
      "- Room Type: " + (capacity || "Not specified") + "\n" +
      "- Property Type: " + (type || "Room") + "\n" +
      "- Amenities: " + amenitiesStr + "\n\n" +
      "Guidelines:\n" +
      "- Highlight the most appealing features for students\n" +
      "- Mention proximity to campus or student life if location is given\n" +
      "- Keep the tone welcoming and professional\n" +
      "- Do NOT use emojis, hashtags, or excessive punctuation\n" +
      "- Do NOT include the price or title in the description (they are shown separately)\n" +
      "- Write in second person (you will love, your new home)\n" +
      "- Return ONLY the description text, no headers or labels";

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
    });

    const description = response.text.trim();

    res.json({
      success: true,
      message: "Description generated successfully",
      data: { description },
    });
  } catch (error) {
    console.error("AI generateDescription error:", error.message);
    res.status(500).json({
      success: false,
      message: "Failed to generate description: " + error.message,
    });
  }
};

/*
  CHAT WITH AI
  Public — conversational assistant with property database context
  Returns both an AI text reply AND matching property data for card rendering
*/
exports.chatWithAI = async (req, res) => {
  try {
    if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === "your_gemini_api_key_here") {
      return res.status(500).json({ success: false, message: "Gemini API key is not configured. Please add your key to the .env file." });
    }

    const { message, history } = req.body;

    if (!message || !message.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please provide a message.",
      });
    }

    // Fetch all available properties for context (RAG-style)
    const properties = await Property.find({ available: true })
      .select("title location price capacity type amenities description images")
      .populate("owner", "name")
      .lean();

    const propertyLines = properties.map(function (p, i) {
      var amenStr = p.amenities && p.amenities.length > 0 ? p.amenities.join(", ") : "None listed";
      var ownerName = p.owner ? p.owner.name : "N/A";
      return (
        (i + 1) + '. "' + p.title + '" (ID: ' + p._id + ') — Location: ' + p.location +
        ", Rent: Rs." + p.price + "/mo, Type: " + p.capacity +
        " (" + p.type + "), Amenities: " + amenStr +
        ", Owner: " + ownerName
      );
    });

    var propertyContext = propertyLines.join("\n");

    // Build conversation history for context continuity
    var conversationParts = (history || []).slice(-6).map(function (msg) {
      var role = msg.role === "user" ? "Student" : "Assistant";
      return role + ": " + msg.content;
    });
    var conversationHistory = conversationParts.join("\n");

    var systemPrompt =
      'You are "StayBuddy AI", a friendly and knowledgeable student accommodation assistant for the StayBuddy platform.\n\n' +
      "YOUR KNOWLEDGE BASE — Currently available properties:\n" +
      (propertyContext || "No properties currently listed.") + "\n\n" +
      "RULES:\n" +
      "1. Answer questions about available properties using the data above\n" +
      "2. Help students find rooms matching their preferences (budget, location, amenities)\n" +
      "3. If asked about a specific property, provide details from the database\n" +
      "4. If no properties match, say so honestly and suggest broadening the search\n" +
      "5. Keep responses concise (2-4 sentences) and helpful\n" +
      "6. Use Indian Rupees for currency\n" +
      "7. If asked about booking, explain they can click Request to Book on any property page\n" +
      "8. Do NOT make up properties or information not in your knowledge base\n" +
      "9. Be warm, supportive, and student-friendly in tone\n" +
      "10. If the question is not related to accommodation or the platform, politely redirect\n" +
      "11. Format prices with commas for readability\n" +
      "12. You can use **bold** for emphasis and bullet points for lists\n\n" +
      "IMPORTANT: When recommending properties, you MUST include their IDs from the knowledge base in this exact format at the END of your response on a new line:\n" +
      "[PROPERTIES: id1, id2, id3]\n" +
      "This line will be parsed to show property cards to the user. Only include this line when you are recommending or mentioning specific properties.\n" +
      "If the user is asking a general question or no specific properties are relevant, do NOT include the PROPERTIES line.";

    var fullPrompt = systemPrompt + "\n\n";
    if (conversationHistory) {
      fullPrompt += "CONVERSATION SO FAR:\n" + conversationHistory + "\n\n";
    }
    fullPrompt += "Student: " + message + "\n\nAssistant:";

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: fullPrompt,
    });

    var reply = response.text.trim();

    // Extract property IDs from the reply
    var recommendedProperties = [];
    var propertyIdMatch = reply.match(/\[PROPERTIES:\s*([^\]]+)\]/);
    if (propertyIdMatch) {
      // Remove the [PROPERTIES: ...] line from visible reply
      reply = reply.replace(/\[PROPERTIES:\s*[^\]]+\]/, "").trim();

      var ids = propertyIdMatch[1].split(",").map(function (id) { return id.trim(); });

      // Find matching properties from our fetched data
      recommendedProperties = properties.filter(function (p) {
        return ids.some(function (id) { return p._id.toString() === id; });
      }).slice(0, 4); // Max 4 cards
    }

    res.json({
      success: true,
      message: "Chat response generated",
      data: {
        reply: reply,
        properties: recommendedProperties,
      },
    });
  } catch (error) {
    console.error("AI chat error:", error.message);
    res.status(500).json({
      success: false,
      message: "Failed to get AI response: " + error.message,
    });
  }
};

/*
  AI SEARCH
  Public — takes a natural language query, extracts structured filters via Gemini, queries MongoDB
*/
exports.aiSearch = async (req, res) => {
  try {
    if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === "your_gemini_api_key_here") {
      return res.status(500).json({ success: false, message: "Gemini API key is not configured. Please add your key to the .env file." });
    }

    const { query } = req.body;

    if (!query || !query.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please provide a search query.",
      });
    }

    // Step 1: Ask Gemini to extract structured filters from the natural language query
    var extractionPrompt =
      "You are a search query parser for a student accommodation platform. " +
      "Extract structured search filters from the user's natural language query.\n\n" +
      "Available filter fields:\n" +
      '- location (string): city, area, or university name\n' +
      '- minPrice (number): minimum monthly rent in INR\n' +
      '- maxPrice (number): maximum monthly rent in INR\n' +
      '- capacity (string): one of "1 Sharing", "2 Sharing", "3 Sharing", "Single Room", "Shared Room", "Entire Studio"\n' +
      '- type (string): one of "PG", "Hostel", "Apartment", "Studio", "Room"\n' +
      '- amenities (array of strings): from these options: "High-Speed WiFi", "Air Conditioning", "In-unit Laundry", "Bike Storage", "Full Kitchen", "Pet Friendly", "Power Backup", "Parking", "High-Speed Wi-Fi", "On-site Gym", "Parking Space"\n\n' +
      "IMPORTANT: Return ONLY a valid JSON object with the extracted filters. " +
      "Only include fields that are mentioned or clearly implied in the query. " +
      "Do NOT include fields with null or empty values. " +
      "Do NOT wrap the JSON in markdown code blocks.\n\n" +
      'Example input: "I need a furnished room near downtown under 8000 with wifi"\n' +
      'Example output: {"location":"downtown","maxPrice":8000,"amenities":["High-Speed WiFi"]}\n\n' +
      'User query: "' + query + '"';

    const extractionResponse = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: extractionPrompt,
    });

    var filterText = extractionResponse.text.trim();
    // Clean up potential markdown code block wrapping
    filterText = filterText.replace(/^```json\s*/i, "").replace(/^```\s*/i, "").replace(/\s*```$/i, "");

    var filters = {};
    try {
      filters = JSON.parse(filterText);
    } catch (parseErr) {
      console.error("Failed to parse AI filter output:", filterText);
      // Fallback: treat the entire query as a location search
      filters = { location: query };
    }

    // Step 2: Build MongoDB query from extracted filters
    var mongoQuery = {};

    if (filters.location) {
      mongoQuery.$or = [
        { location: { $regex: filters.location, $options: "i" } },
        { title: { $regex: filters.location, $options: "i" } },
      ];
    }

    if (filters.minPrice || filters.maxPrice) {
      mongoQuery.price = {};
      if (filters.minPrice) mongoQuery.price.$gte = Number(filters.minPrice);
      if (filters.maxPrice) mongoQuery.price.$lte = Number(filters.maxPrice);
    }

    if (filters.capacity) {
      mongoQuery.capacity = filters.capacity;
    }

    if (filters.type) {
      mongoQuery.type = filters.type;
    }

    if (filters.amenities && filters.amenities.length > 0) {
      mongoQuery.amenities = { $all: filters.amenities };
    }

    // Step 3: Execute the query
    const properties = await Property.find(mongoQuery)
      .populate("owner", "name phone email")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      message: "AI search completed",
      data: {
        filters: filters,
        properties: properties,
        totalResults: properties.length,
      },
    });
  } catch (error) {
    console.error("AI search error:", error.message);
    res.status(500).json({
      success: false,
      message: "AI search failed: " + error.message,
    });
  }
};
