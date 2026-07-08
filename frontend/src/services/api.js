import axios from 'axios';

// Get backend API URL from environment variables
const API_URL = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:5000' : 'https://project-4-gz49.onrender.com');

// Global cache for news articles
// We can preserve it in sessionStorage so it persists across page refreshes during the session
const getCachedArticles = (key) => {
  try {
    const cached = sessionStorage.getItem(`news_cache_${key}`);
    return cached ? JSON.parse(cached) : null;
  } catch (e) {
    return null;
  }
};

const setCachedArticles = (key, data) => {
  try {
    sessionStorage.setItem(`news_cache_${key}`, JSON.stringify(data));
  } catch (e) {
    // Ignore storage issues
  }
};

// Rich mockup news articles for local fallback
const MOCK_NEWS = {
  general: [
    {
      title: "Global Summit Addresses Urgent Climate Action and Transition Strategies",
      description: "Leaders from over 100 countries gather to discuss binding agreements on reducing greenhouse gas emissions and transitioning to sustainable energy grids.",
      url: "https://example.com/climate-summit-2026",
      urlToImage: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=600",
      source: { name: "International Globe" },
      author: "Sarah Jenkins",
      publishedAt: new Date().toISOString(),
      content: "Delegates at the World Climate Council have signed a milestone agreement aiming to limit global warming. The new draft mandates a 45% reduction in industrial carbon output by 2032. Financial modules were set up to assist developing nations with transition frameworks. Solar, wind, and tidal power infrastructure investments are expected to rise exponentially, while nuclear options remain on the agenda for several nations."
    },
    {
      title: "Urban Architecture shifts towards Bio-engineered green spaces",
      description: "Major metropolitan areas are adopting vertical forest designs to naturally cool urban heat islands and improve local ecosystems.",
      url: "https://example.com/urban-forestry-designs",
      urlToImage: "https://images.unsplash.com/photo-1448375240586-882707db888b?q=80&w=600",
      source: { name: "Metropolitan Life" },
      author: "David Vance",
      publishedAt: new Date(Date.now() - 3600000).toISOString(),
      content: "Biophilic architectural formats are moving from boutique projects into core city planning regulations. New rules in multiple capitals require high-rises to allocate at least 15% of surface area to self-watering native flora. Scientists project this will lower local city temperatures by up to 2.4 degrees Celsius during summer months, mitigating the heat island effect and reducing dependency on mechanical cooling systems."
    }
  ],
  tech: [
    {
      title: "Quantum Computing Hardware achieves significant coherence breakthrough",
      description: "Silicon Valley researchers demonstrate a new topological qubit configuration, reducing computation error rates by ninety percent.",
      url: "https://example.com/quantum-coherence-breakthrough",
      urlToImage: "https://images.unsplash.com/photo-1635070041078-e363dbe005cb?q=80&w=600",
      source: { name: "Tech Chronicle" },
      author: "Dr. Elena Rostova",
      publishedAt: new Date(Date.now() - 7200000).toISOString(),
      content: "Physicists working on quantum systems have announced a major step toward fault-tolerant quantum computing. By utilizing advanced topological insulation layers, they maintained qubit stability for over three minutes at close to room temperature. This leap makes commercial cryptography solutions, molecular simulation, and complex financial optimization models significantly closer to practical reality than previously forecasted."
    },
    {
      title: "Open Source AI Alliance releases highly optimized localized LLM models",
      description: "A collaborative effort from global developers delivers a state-of-the-art language model capable of running locally on consumer hardware.",
      url: "https://example.com/open-source-ai-alliance",
      urlToImage: "https://images.unsplash.com/photo-1677442136019-21780efad99a?q=80&w=600",
      source: { name: "Wired Future" },
      author: "Marcus Chen",
      publishedAt: new Date(Date.now() - 14400000).toISOString(),
      content: "The Open-Source AI Foundation has released 'Orion-8B', a lightweight large language model that matches the reasoning capabilities of proprietary systems triple its size. Orion-8B operates entirely local on standard desktop computers without needing remote cloud execution. Privacy advocates have praised the release, noting that it empowers small businesses to integrate intelligent automation without sharing sensitive client data."
    }
  ],
  business: [
    {
      title: "Central Banks coordinate interest rate drops as inflation stabilizes",
      description: "A synchronized policy adjustment by major financial institutions indicates confidence in global macroeconomic indicators.",
      url: "https://example.com/central-banks-rate-cuts",
      urlToImage: "https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f?q=80&w=600",
      source: { name: "Financial Echo" },
      author: "Rebecca Sterling",
      publishedAt: new Date(Date.now() - 18000000).toISOString(),
      content: "In a rare joint decision, central monetary boards announced a coordinated quarter-point cut to benchmark borrowing rates. This adjustment reflects a soft landing scenario where consumer price indexes returned to historic averages without triggering widespread job losses. Stock indices surged in initial trading, and bonds rebounded as borrowing terms eased for corporate refinancing."
    },
    {
      title: "Renewable Energy stocks hit historic highs amid green infrastructure bill",
      description: "Investors pour capital into solar and wind sectors following new government subsidies and tax credits.",
      url: "https://example.com/renewable-stocks-surge",
      urlToImage: "https://images.unsplash.com/photo-1509391366360-2e959784a276?q=80&w=600",
      source: { name: "Market Pulse" },
      author: "Thomas Wright",
      publishedAt: new Date(Date.now() - 25000000).toISOString(),
      content: "Green technology indices outpaced standard benchmarks today, jumping 8.4% after congress passed the Sustainable Infrastructure Act. The package includes massive federal grants for grid modernization and extends production tax credits for wind energy projects. Analysts suggest the solar panel manufacturing sector stands to gain the most, with immediate domestic factory expansions already being planned."
    }
  ],
  sports: [
    {
      title: "Underdog Squad Clinches dramatic victory in World Soccer Finals",
      description: "An extraordinary display of tactical resilience leads to a last-minute victory, breaking a decade-long tournament draught.",
      url: "https://example.com/soccer-finals-drama",
      urlToImage: "https://images.unsplash.com/photo-1508098682722-e99c43a406b2?q=80&w=600",
      source: { name: "Sports United" },
      author: "Julian Martinez",
      publishedAt: new Date(Date.now() - 32000000).toISOString(),
      content: "Against all logical predictions, FC United secured the championship trophy with a stunning 3-2 victory. Trailing by two goals at halftime, the manager implemented a risky double-striker system that overwhelmed the opponents' defensive lines. A bicycle kick in the 92nd minute sealed what analysts are calling the greatest comeback in tournament history."
    },
    {
      title: "Innovative Training Regimen utilizing Virtual Reality changes athletic coaching",
      description: "Elite athletes use spatial analytics and VR headsets to simulate complex play scenarios and enhance cognitive reaction speeds.",
      url: "https://example.com/vr-athletics-coaching",
      urlToImage: "https://images.unsplash.com/photo-1517649763962-0c623066013b?q=80&w=600",
      source: { name: "Athlete Tech" },
      author: "Clara Hughes",
      publishedAt: new Date(Date.now() - 40000000).toISOString(),
      content: "Olympic athletes are incorporating cognitive virtual reality software into their preparation schedules. By wearing immersive glasses, sprinters and defensive backs can read micro-movements of opposing athletes in simulated environments. Results from clinical trials indicate that spatial simulation yields a 12% improvement in choice-reaction latency, creating a major technological edge."
    }
  ],
  health: [
    {
      title: "Groundbreaking Gene Therapy receives official clinical approval",
      description: "Regulators authorize a revolutionary CRISPR-based treatment, offering cure potential for hereditary blood disorders.",
      url: "https://example.com/crispr-blood-therapy",
      urlToImage: "https://images.unsplash.com/photo-1530026405186-ed1ea0ac7a63?q=80&w=600",
      source: { name: "Science and Wellness" },
      author: "Dr. Alistair Webb",
      publishedAt: new Date(Date.now() - 50000000).toISOString(),
      content: "The Medical Administration has formally approved 'Genecura', a CRISPR gene-editing protocol designed to treat genetic anemias. The one-time therapy repairs the gene mutation directly in patient stem cells. Clinical trials demonstrated complete remission in 96% of participants with no major adverse events recorded. This represents a monumental step for genetic medicine, paving the way for future inherited illness cures."
    },
    {
      title: "Study details the neurological benefits of structured mindfulness",
      description: "Neurological scans show positive structural changes in the prefrontal cortex after just six weeks of regular practice.",
      url: "https://example.com/mindfulness-neuroscience",
      urlToImage: "https://images.unsplash.com/photo-1506126613408-eca07ce68773?q=80&w=600",
      source: { name: "Mind & Brain Journal" },
      author: "Patricia Gomez",
      publishedAt: new Date(Date.now() - 60000000).toISOString(),
      content: "A double-blind neuroimaging study published today confirms that 15 minutes of guided mindfulness practice daily leads to changes in gray matter density. Researchers noted increased neural pathways in brain zones associated with emotional regulation and self-referential processing, accompanied by a corresponding shrinking of the amygdala, the brain's main anxiety center."
    }
  ]
};

// Add fallback default content to mock articles if missing
Object.keys(MOCK_NEWS).forEach(cat => {
  MOCK_NEWS[cat] = MOCK_NEWS[cat].map((art, idx) => ({
    ...art,
    id: `${cat}_${idx}`,
    urlToImage: art.urlToImage || 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?q=80&w=600'
  }));
});

// Helper: Format API Articles to standard shape
const formatNewsApiArticle = (art, index, category) => {
  // Ensure we have a clean text content for summaries
  const cleanContent = art.content || art.description || `${art.title}. This article was retrieved from NewsAPI. For the full report, click below.`;
  return {
    id: art.url || `${category}_${index}`,
    title: art.title,
    description: art.description || 'No description available.',
    url: art.url,
    urlToImage: art.urlToImage || 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?q=80&w=600',
    source: { name: art.source?.name || 'News Source' },
    author: art.author || 'Staff Writer',
    publishedAt: art.publishedAt || new Date().toISOString(),
    content: cleanContent
  };
};

/**
 * NewsAPI Fetch Service (with Caching & Fallback)
 */
export const fetchArticles = async (category = 'general', searchQuery = '') => {
  const cacheKey = searchQuery ? `search_${searchQuery.trim().toLowerCase()}` : `cat_${category.toLowerCase()}`;
  
  // 1. Check in-memory/sessionStorage cache first
  const cachedData = getCachedArticles(cacheKey);
  if (cachedData) {
    console.log('Retrieving news from cache for key:', cacheKey);
    return cachedData;
  }

  const newsApiKey = import.meta.env.VITE_NEWS_API_KEY;

  // 2. If no API key configured, use local mock news
  if (!newsApiKey) {
    console.warn('VITE_NEWS_API_KEY is not defined. Returning high-quality mock fallback news data.');
    
    // Artificial latency for loading spinner demonstration
    await new Promise(resolve => setTimeout(resolve, 800));

    let result = [];
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      // Gather all categories to search
      const allArticles = Object.values(MOCK_NEWS).flat();
      result = allArticles.filter(art => 
        art.title.toLowerCase().includes(q) || 
        art.description.toLowerCase().includes(q) ||
        art.content.toLowerCase().includes(q)
      );
    } else {
      const normalizedCat = category.toLowerCase() === 'technology' ? 'tech' : category.toLowerCase();
      result = MOCK_NEWS[normalizedCat] || MOCK_NEWS['general'];
    }

    setCachedArticles(cacheKey, result);
    return result;
  }

  // 3. Perform Live NewsAPI Call
  try {
    let url = 'https://newsapi.org/v2/top-headlines?country=us';
    const params = {};

    if (searchQuery) {
      // NewsAPI top headlines search
      url = 'https://newsapi.org/v2/top-headlines';
      params.q = searchQuery;
    } else {
      params.category = category === 'tech' ? 'technology' : category;
    }

    params.apiKey = newsApiKey;

    console.log(`Calling NewsAPI: ${url}`, params);
    const response = await axios.get(url, { params });
    
    if (response.data?.status !== 'ok') {
      throw new Error(response.data?.message || 'Error fetching news from server');
    }

    const articles = (response.data.articles || [])
      // Filter out removed articles
      .filter(art => art.title && art.title !== '[Removed]')
      .map((art, idx) => formatNewsApiArticle(art, idx, category));

    // Cache results
    setCachedArticles(cacheKey, articles);
    return articles;

  } catch (error) {
    console.error('NewsAPI fetch error, falling back to mock news:', error.message);
    
    // Resilient fallback to mock news even if NewsAPI rates/errors limit the client
    const fallbackCat = searchQuery ? 'general' : (category === 'technology' ? 'tech' : category);
    const mockRes = MOCK_NEWS[fallbackCat] || MOCK_NEWS['general'];
    return mockRes;
  }
};

/**
 * Gemini Summarizer Service (direct frontend call or backend proxy)
 */
export const summarizeArticle = async (text, articleTitle = '') => {
  const backendUrl = API_URL;
  const frontendGeminiKey = import.meta.env.VITE_GEMINI_API_KEY;

  // 1. Try backend proxy first if configured
  try {
    console.log('Attempting backend proxy summarization...');
    const response = await axios.post(`${backendUrl}/api/summarize`, { text });
    if (response.data?.summary) {
      return response.data.summary;
    }
  } catch (backendError) {
    console.warn('Backend proxy summarization failed or server offline. Falling back to direct / mock solutions.', backendError.message);
  }

  // 2. Try direct call from frontend if VITE_GEMINI_API_KEY exists
  if (frontendGeminiKey) {
    console.log('Sending direct summarization request from frontend...');
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${frontendGeminiKey}`;
      const payload = {
        contents: [
          {
            parts: [
              {
                text: `Summarize the following article in 3 bullet points:\n\n${text}`
              }
            ]
          }
        ]
      };

      const response = await axios.post(url, payload, {
        headers: { 'Content-Type': 'application/json' }
      });
      
      const summaryText = response.data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (summaryText) {
        return summaryText;
      }
    } catch (directError) {
      console.error('Direct frontend Gemini API call failed:', directError.message);
    }
  }

  // 3. Absolute Fallback: Generate mock summary locally if all else fails
  console.log('Generating local mock summary for client fallback...');
  await new Promise(resolve => setTimeout(resolve, 800)); // Artificial latency

  const sampleSentences = text.split(/[.!?]+/).map(s => s.trim()).filter(s => s.length > 10);
  const point1 = sampleSentences[0] || `Critical findings discussed in reference to "${articleTitle || 'the article'}".`;
  const point2 = sampleSentences[1] || 'Important operational changes and structural enhancements are outlined by key specialists.';
  const point3 = 'Note: This is a placeholder summary. Please check your network or configure the backend GEMINI_API_KEY for actual AI generation.';
  
  return `* ${point1}\n* ${point2}\n* ${point3}`;
};

/**
 * --- User Authentication & Saved Summaries Backend APIs ---
 */

// Retrieve Auth Token helper
const getAuthHeaders = () => {
  const token = localStorage.getItem('auth_token');
  return token ? { headers: { Authorization: `Bearer ${token}` } } : {};
};

export const signupUser = async (username, password) => {
  try {
    const response = await axios.post(`${API_URL}/api/auth/signup`, { username, password });
    if (response.data?.token) {
      localStorage.setItem('auth_token', response.data.token);
      localStorage.setItem('user_info', JSON.stringify(response.data.user));
    }
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.error || 'Failed to complete registration.');
  }
};

export const loginUser = async (username, password) => {
  try {
    const response = await axios.post(`${API_URL}/api/auth/login`, { username, password });
    if (response.data?.token) {
      localStorage.setItem('auth_token', response.data.token);
      localStorage.setItem('user_info', JSON.stringify(response.data.user));
    }
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.error || 'Failed to log in.');
  }
};

export const logoutUser = () => {
  localStorage.removeItem('auth_token');
  localStorage.removeItem('user_info');
};

export const getSavedSummaries = async () => {
  try {
    const headers = getAuthHeaders();
    const response = await axios.get(`${API_URL}/api/user/saved`, headers);
    return response.data;
  } catch (error) {
    // If backend is down or unauthorized, check for mock user session and return local storage summaries
    console.warn('Backend unavailable for summaries. Fetching from local storage fallback...');
    const localSaved = localStorage.getItem('local_saved_summaries');
    return localSaved ? JSON.parse(localSaved) : [];
  }
};

export const saveSummaryToDb = async (article, summary) => {
  const payload = {
    articleId: article.id,
    title: article.title,
    description: article.description,
    source: article.source?.name || 'Unknown Source',
    url: article.url,
    imageUrl: article.urlToImage,
    summary: summary
  };

  try {
    const headers = getAuthHeaders();
    const response = await axios.post(`${API_URL}/api/user/saved`, payload, headers);
    return response.data;
  } catch (error) {
    // If backend is down, save to local storage as fallback so developer is not blocked!
    console.warn('Backend unavailable to save summary. Storing in local storage fallback...');
    
    const localSaved = localStorage.getItem('local_saved_summaries');
    const list = localSaved ? JSON.parse(localSaved) : [];
    
    // Check duplication
    if (list.some(item => item.url === article.url)) {
      throw new Error('This article summary is already saved in local storage!');
    }

    const newItem = {
      _id: 'local_' + Date.now(),
      ...payload,
      savedAt: new Date().toISOString()
    };

    list.unshift(newItem);
    localStorage.setItem('local_saved_summaries', JSON.stringify(list));
    
    return { message: 'Saved to local storage fallback', savedArticle: newItem };
  }
};
