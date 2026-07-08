import axios from 'axios';

// POST /api/summarize
export const summarizeArticle = async (req, res) => {
  const { text } = req.body;

  if (!text || text.trim().length === 0) {
    return res.status(400).json({ error: 'Text content is required for summarization' });
  }

  const geminiApiKey = process.env.GEMINI_API_KEY;

  if (!geminiApiKey) {
    // Generate a mock summary for resilient developer testing
    console.warn('GEMINI_API_KEY is not set in backend. Generating resilient mock summary...');
    
    // Extrapolate a mock bullet point summary based on content or text length
    const sampleSentences = text.split(/[.!?]+/).map(s => s.trim()).filter(s => s.length > 10);
    const point1 = sampleSentences[0] || 'The article provides insights into the latest developments and current landscape.';
    const point2 = sampleSentences[1] || 'Key stakeholders emphasize the significance of adapting to rapid transformations and structural shifts.';
    const point3 = 'Note: This is a simulated summary. Configure a valid GEMINI_API_KEY in the backend .env to enable live AI summarization.';
    
    const mockSummary = `* ${point1}\n* ${point2}\n* ${point3}`;
    
    // Artificial delay to mimic API latency (500ms)
    await new Promise(resolve => setTimeout(resolve, 500));
    
    return res.json({ summary: mockSummary });
  }

  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiApiKey}`;
    
    const payload = {
      contents: [
        {
          parts: [
            {
              text: `Summarize the following in 3 bullet points:\n\n${text}`
            }
          ]
        }
      ]
    };

    console.log('Sending text to Gemini API...');
    const response = await axios.post(url, payload, {
      headers: {
        'Content-Type': 'application/json'
      },
      timeout: 10000 // 10s timeout
    });

    const summaryText = response.data?.candidates?.[0]?.content?.parts?.[0]?.text;
    
    if (!summaryText) {
      console.error('Invalid response shape from Gemini:', JSON.stringify(response.data));
      throw new Error('Could not parse summary from Gemini API response');
    }

    console.log('Gemini summary generated successfully!');
    return res.json({ summary: summaryText });

  } catch (error) {
    console.error('Gemini API call failed:', error.response?.data || error.message);
    return res.status(502).json({ 
      error: 'Failed to generate summary from Gemini API',
      details: error.response?.data?.error?.message || error.message
    });
  }
};
