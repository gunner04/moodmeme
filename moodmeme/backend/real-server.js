const express = require('express');
const cors = require('cors');
const axios = require('axios');
const OpenAI = require('openai');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;

// Rate limiting for production
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: process.env.NODE_ENV === 'production' ? 20 : 100, // 20 requests per 15 min in prod
  message: {
    success: false,
    error: {
      code: 'RATE_LIMITED',
      message: 'Too many requests, please try again later. This helps us keep the service free!'
    }
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Initialize OpenAI
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Middleware
app.use(cors({
  origin: process.env.NODE_ENV === 'production' 
    ? ['https://moodmeme.vercel.app', 'https://your-domain.com']
    : ['http://localhost:3000', 'http://localhost:3001']
}));
app.use(express.json());
app.use(limiter);

// Cache for Imgflip templates (fetched once on startup)
let imgflipTemplates = [];

// Fetch Imgflip templates on startup
async function fetchImgflipTemplates() {
  try {
    console.log('📱 Fetching Imgflip templates...');
    const response = await axios.get('https://api.imgflip.com/get_memes');
    
    if (response.data.success) {
      imgflipTemplates = response.data.data.memes.map(meme => ({
        id: meme.id,
        externalId: meme.id,
        sourcePlatform: 'imgflip',
        name: meme.name,
        imageUrl: meme.url,
        category: 'general', // Imgflip doesn't provide categories
        trendingScore: Math.random() * 0.4 + 0.6, // Random score 0.6-1.0
        engagementCount: Math.floor(Math.random() * 10000),
        width: meme.width,
        height: meme.height,
        boxCount: meme.box_count
      }));
      
      console.log(`✅ Loaded ${imgflipTemplates.length} Imgflip templates`);
    } else {
      console.error('❌ Failed to fetch Imgflip templates:', response.data);
    }
  } catch (error) {
    console.error('❌ Error fetching Imgflip templates:', error.message);
  }
}

// Fetch Reddit memes from Meme_Api
async function fetchRedditMemes(limit = 50) {
  try {
    console.log('🔥 Fetching trending Reddit memes...');
    const response = await axios.get(`https://meme-api.com/gimme/${limit}`);
    
    if (response.data.memes) {
      const redditMemes = response.data.memes
        .filter(meme => !meme.nsfw && !meme.spoiler && meme.preview && meme.preview.length > 0)
        .map(meme => ({
          id: `reddit-${meme.postLink.split('/').pop()}`,
          externalId: meme.postLink,
          sourcePlatform: 'reddit',
          name: meme.title.length > 50 ? meme.title.substring(0, 50) + '...' : meme.title,
          imageUrl: meme.url,
          category: meme.subreddit.toLowerCase(),
          trendingScore: Math.min(meme.ups / 10000, 1), // Normalize upvotes to 0-1
          engagementCount: meme.ups,
          subreddit: meme.subreddit,
          author: meme.author,
          upvotes: meme.ups
        }));
      
      console.log(`✅ Loaded ${redditMemes.length} trending Reddit memes`);
      return redditMemes;
    }
  } catch (error) {
    console.error('❌ Error fetching Reddit memes:', error.message);
    return [];
  }
}

// Analyze emotion using OpenAI
async function analyzeEmotion(emotionInput) {
  try {
    console.log('🧠 Analyzing emotion with OpenAI...');
    
    const completion = await openai.chat.completions.create({
      model: "gpt-4",
      messages: [
        {
          role: "system",
          content: `You are a witty emotion analyst for a viral meme generator. Your job is to understand emotions and translate them into meme-worthy content.

          Analyze the user's input and return JSON with:
          {
            "primaryEmotion": "main emotion (excited, frustrated, anxious, proud, tired, confused, etc.)",
            "emotionTags": ["related", "secondary", "emotions"],
            "intensity": number from 1-10 (how strongly they feel it),
            "humorStyle": "sarcastic/wholesome/dark/playful/relatable/chaotic",
            "context": "what situation they're dealing with",
            "confidence": number from 0.0-1.0,
            "memeKeywords": ["specific", "relatable", "meme", "concepts"],
            "vibeCheck": "one-word vibe (chaotic/blessed/cursed/relatable/unhinged)",
            "comedyAngle": "what makes this situation funny or absurd"
          }
          
          Focus on internet culture, relatable struggles, and what would make people go "this is SO me".`
        },
        {
          role: "user", 
          content: emotionInput
        }
      ],
      temperature: 0.7,
      max_tokens: 300
    });

    const analysis = JSON.parse(completion.choices[0].message.content);
    console.log('✅ Emotion analysis complete:', analysis.primaryEmotion);
    return analysis;
  } catch (error) {
    console.error('❌ OpenAI emotion analysis error:', error.message);
    
    // Fallback emotion analysis
    return {
      primaryEmotion: 'mixed',
      emotionTags: ['complex', 'relatable'],
      intensity: 6,
      humorStyle: 'relatable',
      context: 'Complex emotional situation',
      confidence: 0.5,
      memeKeywords: ['life', 'mood', 'feeling']
    };
  }
}

// Generate meme text using OpenAI
async function generateMemeText(template, emotionAnalysis, emotionInput) {
  try {
    console.log(`💭 Generating meme text for "${template.name}"...`);
    
    const completion = await openai.chat.completions.create({
      model: "gpt-4",
      messages: [
        {
          role: "system",
          content: `You are a viral meme creator who understands internet humor perfectly. Create meme text that would get thousands of likes and shares.

          COMEDY TECHNIQUES TO USE:
          - Self-deprecating humor and relatable failures
          - Exaggeration and hyperbole ("literally dying", "obsessed")
          - Internet slang and Gen Z/Millennial language
          - Specific, oddly relatable scenarios
          - Contrast between expectations vs reality
          - Internal monologue vs external appearance
          - Universal struggles (procrastination, social anxiety, adulting)
          
          TEMPLATE STYLE GUIDE:
          - Drake: "Old way" vs "New way" or "Bad thing" vs "Good thing"
          - This is Fine: Denial while chaos happens
          - Distracted Boyfriend: Temptation/better option
          - Woman Yelling at Cat: Argument/defense
          - Expanding Brain: Increasingly absurd escalation
          
          RULES:
          - MAX 12 words per line (shorter = punchier)
          - Use humor style: ${emotionAnalysis.humorStyle}
          - Make it ${emotionAnalysis.vibeCheck} energy
          - Focus on: ${emotionAnalysis.comedyAngle}
          - Be SPECIFIC not generic
          - Use modern internet language
          
          Return JSON: {"topText": "...", "bottomText": "...", "reasoning": "why this hits different"}`
        },
        {
          role: "user",
          content: `Template: "${template.name}"
          User feeling: "${emotionInput}"
          Primary emotion: ${emotionAnalysis.primaryEmotion}
          Context: ${emotionAnalysis.context}
          Keywords: ${emotionAnalysis.memeKeywords.join(', ')}`
        }
      ],
      temperature: 0.8,
      max_tokens: 200
    });

    const memeText = JSON.parse(completion.choices[0].message.content);
    console.log('✅ Meme text generated');
    return memeText;
  } catch (error) {
    console.error('❌ OpenAI meme text generation error:', error.message);
    
    // Fallback text generation
    return {
      topText: "When life gives you lemons",
      bottomText: "Make memes about it",
      reasoning: "Generic relatable content for any situation"
    };
  }
}

// Find best templates based on emotion analysis
function findBestTemplates(emotionAnalysis, allTemplates, limit = 8) {
  console.log('🎯 Matching templates for maximum comedy potential...');
  
  const templatesWithScores = allTemplates.map(template => {
    let score = 0.2; // Lower base score to emphasize comedy potential
    const templateName = template.name.toLowerCase();
    const emotion = emotionAnalysis.primaryEmotion.toLowerCase();
    const vibeCheck = emotionAnalysis.vibeCheck?.toLowerCase() || '';
    const humorStyle = emotionAnalysis.humorStyle?.toLowerCase() || '';
    
    // COMEDY LEGENDS - Templates with proven viral/funny potential
    const comedyLegends = {
      'woman yelling at cat': 0.9, // Argument/defense scenarios - universally funny
      'success kid': 0.85, // Achievement/pride moments - instant relatability
      'uno draw 25': 0.8, // Impossible choices - modern classic
      'uno draw 4': 0.8, // Same concept as draw 25
      'distracted boyfriend': 0.8, // Temptation scenarios - timeless
      'drake pointing': 0.75, // Preference comparisons - highly versatile
      'drake': 0.75, // Same as above
      'this is fine': 0.75, // Denial in chaos - peak relatability
      'expanding brain': 0.7, // Escalating absurdity - intellectual humor
      'two buttons': 0.7, // Difficult choices - decision anxiety
      'change my mind': 0.65, // Controversial takes - engagement gold
      'monkey puppet': 0.65, // Awkward situations - cringe humor
      'side eye chloe': 0.6, // Judgment/skepticism - reaction perfection
      'roll safe': 0.6 // Big brain moments - confidence humor
    };
    
    // Check if template is a comedy legend
    for (const [legendName, legendScore] of Object.entries(comedyLegends)) {
      if (templateName.includes(legendName) || 
          templateName.includes(legendName.replace(/\s+/g, ''))) {
        score += legendScore;
        console.log(`🏆 Comedy Legend Found: "${template.name}" (+${legendScore})`);
        break;
      }
    }
    
    // EMOTION-SPECIFIC SUPER MATCHES (high comedy potential for specific emotions)
    const emotionComedyMap = {
      'frustrated': {
        'woman yelling at cat': 0.9, // Perfect for frustration/arguments
        'this is fine': 0.8, // Denial while everything burns
        'internal screaming': 0.7,
        'crying': 0.6
      },
      'excited': {
        'success kid': 0.9, // Peak excitement/achievement
        'drake': 0.8, // Showing preference/excitement
        'epic handshake': 0.7,
        'celebration': 0.7
      },
      'anxious': {
        'monkey puppet': 0.8, // Awkward anxiety moments
        'side eye': 0.7, // Suspicious/worried looks
        'this is fine': 0.7, // Anxiety denial
        'sweating': 0.6
      },
      'procrastinating': {
        'uno draw 25': 0.9, // "Do task vs draw 25" - perfect match
        'this is fine': 0.7, // Ignoring responsibilities
        'drake': 0.6 // Procrastinating vs working
      },
      'proud': {
        'success kid': 0.9, // Ultimate pride meme
        'drake': 0.7, // Showing off achievements
        'roll safe': 0.6 // Smart/proud moments
      }
    };
    
    // Apply emotion-specific comedy boosts
    if (emotionComedyMap[emotion]) {
      for (const [comedyTemplate, comedyScore] of Object.entries(emotionComedyMap[emotion])) {
        if (templateName.includes(comedyTemplate)) {
          score += comedyScore;
          console.log(`🎭 Perfect Emotion Match: "${template.name}" for ${emotion} (+${comedyScore})`);
          break;
        }
      }
    }
    
    // VERSATILITY BONUS - Templates that work for multiple emotions/situations
    const versatileTemplates = {
      'drake': 0.4, // Works for preferences, comparisons, upgrades
      'woman yelling at cat': 0.4, // Works for arguments, frustrations, defenses
      'distracted boyfriend': 0.3, // Works for temptation, choices, upgrades
      'this is fine': 0.3, // Works for denial, anxiety, chaos
      'expanding brain': 0.3 // Works for escalation, intelligence, absurdity
    };
    
    for (const [versatileTemplate, versatilityScore] of Object.entries(versatileTemplates)) {
      if (templateName.includes(versatileTemplate)) {
        score += versatilityScore;
        break;
      }
    }
    
    // HUMOR STYLE AMPLIFIERS
    const humorStyleAmplifiers = {
      'sarcastic': {
        'roll safe': 0.3,
        'side eye': 0.3,
        'woman yelling at cat': 0.2
      },
      'relatable': {
        'success kid': 0.3,
        'uno draw 25': 0.3,
        'this is fine': 0.2,
        'monkey puppet': 0.2
      },
      'chaotic': {
        'this is fine': 0.3,
        'woman yelling at cat': 0.2,
        'expanding brain': 0.2
      }
    };
    
    if (humorStyleAmplifiers[humorStyle]) {
      for (const [styleTemplate, styleScore] of Object.entries(humorStyleAmplifiers[humorStyle])) {
        if (templateName.includes(styleTemplate)) {
          score += styleScore;
          break;
        }
      }
    }
    
    // FRESHNESS BONUS for Reddit (but smaller than comedy potential)
    if (template.sourcePlatform === 'reddit') score += 0.1;
    
    // ENGAGEMENT BONUS (but capped to not override comedy potential)
    const engagementBonus = Math.min(template.engagementCount / 100000, 0.15);
    score += engagementBonus;
    
    // DIVERSITY FACTOR to prevent all similar templates
    const diversity = Math.random() * 0.05;
    score += diversity;
    
    return { ...template, relevanceScore: Math.min(score, 1.0) };
  });
  
  // Sort by comedy potential and return diverse set
  const sortedTemplates = templatesWithScores
    .sort((a, b) => b.relevanceScore - a.relevanceScore);
    
  // Log top scoring templates for debugging
  console.log('🏆 Top Comedy Templates:');
  sortedTemplates.slice(0, limit).forEach((template, index) => {
    console.log(`${index + 1}. "${template.name}" - Score: ${template.relevanceScore.toFixed(3)}`);
  });
  
  return sortedTemplates.slice(0, limit);
}

// Generate final meme image using Imgflip
async function generateFinalMeme(templateId, topText, bottomText) {
  try {
    console.log('🎨 Generating final meme image with Imgflip...');
    console.log('📋 Parameters:', { templateId, topText, bottomText });
    
    // Imgflip API requires form-encoded data, not JSON
    const formData = new URLSearchParams();
    formData.append('template_id', templateId);
    formData.append('username', process.env.IMGFLIP_USERNAME);
    formData.append('password', process.env.IMGFLIP_PASSWORD);
    formData.append('text0', topText);
    formData.append('text1', bottomText);
    formData.append('font', 'impact');
    formData.append('max_font_size', '50');
    
    const response = await axios.post('https://api.imgflip.com/caption_image', formData, {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded'
      }
    });
    
    console.log('🔍 Imgflip response:', response.data);
    
    if (response.data.success) {
      console.log('✅ Final meme generated successfully');
      return {
        success: true,
        memeUrl: response.data.data.url,
        pageUrl: response.data.data.page_url
      };
    } else {
      console.error('❌ Imgflip generation failed:', response.data.error_message);
      return { success: false, error: response.data.error_message };
    }
  } catch (error) {
    console.error('❌ Meme generation error:', error.message);
    console.error('❌ Full error:', error.response?.data || error);
    return { success: false, error: error.message };
  }
}

// Routes
app.get('/api/v1/health', (req, res) => {
  res.json({
    success: true,
    data: {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      version: '2.0.0',
      environment: 'development',
      apis: {
        openai: !!process.env.OPENAI_API_KEY,
        imgflip: !!(process.env.IMGFLIP_USERNAME && process.env.IMGFLIP_PASSWORD),
        templatesLoaded: imgflipTemplates.length
      }
    }
  });
});

// Generate memes endpoint
app.post('/api/v1/memes/generate', async (req, res) => {
  const { emotionInput } = req.body;
  
  if (!emotionInput) {
    return res.status(400).json({
      success: false,
      error: { code: 'INVALID_INPUT', message: 'Emotion input is required' }
    });
  }

  console.log('\n🎭 NEW MEME GENERATION REQUEST');
  console.log('📝 Input:', emotionInput.substring(0, 100) + (emotionInput.length > 100 ? '...' : ''));
  
  const startTime = Date.now();

  try {
    // Step 1: Analyze emotion with OpenAI
    const emotionAnalysis = await analyzeEmotion(emotionInput);
    
    // Step 2: Get latest Reddit memes and combine with Imgflip templates
    const redditMemes = await fetchRedditMemes(20);
    const allTemplates = [...imgflipTemplates, ...redditMemes];
    
    // Step 3: Find best matching templates
    const bestTemplates = findBestTemplates(emotionAnalysis, allTemplates, 8);
    
    // Step 4: Generate personalized text for each template
    const memeOptions = await Promise.all(
      bestTemplates.map(async (template) => {
        const memeText = await generateMemeText(template, emotionAnalysis, emotionInput);
        return {
          id: `option-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          template,
          suggestedText: {
            topText: memeText.topText,
            bottomText: memeText.bottomText
          },
          relevanceScore: template.relevanceScore,
          reasoning: memeText.reasoning
        };
      })
    );

    const processingTime = Date.now() - startTime;

    console.log(`✅ Generated ${memeOptions.length} meme options in ${processingTime}ms`);
    console.log(`🎯 Primary emotion: ${emotionAnalysis.primaryEmotion}`);
    console.log(`🎪 Humor style: ${emotionAnalysis.humorStyle}`);

    res.json({
      success: true,
      data: {
        requestId: `req-${Date.now()}`,
        options: memeOptions,
        emotionAnalysis,
        processingTime
      }
    });

  } catch (error) {
    console.error('❌ Meme generation failed:', error);
    
    res.status(500).json({
      success: false,
      error: {
        code: 'GENERATION_FAILED',
        message: 'Failed to generate memes: ' + error.message
      }
    });
  }
});

// Finalize meme endpoint
app.post('/api/v1/memes/finalize', async (req, res) => {
  const { optionId, topText, bottomText, templateId } = req.body;
  
  console.log('\n🎨 FINALIZING MEME');
  console.log('🆔 Option ID:', optionId);
  console.log('📝 Text:', { topText, bottomText });
  
  try {
    // Find the template from our cache
    const template = imgflipTemplates.find(t => t.id === templateId);
    
    if (!template) {
      return res.status(400).json({
        success: false,
        error: { code: 'TEMPLATE_NOT_FOUND', message: 'Template not found' }
      });
    }
    
    // Generate final meme with Imgflip
    const result = await generateFinalMeme(template.id, topText, bottomText);
    
    if (result.success) {
      console.log('✅ Final meme created:', result.memeUrl);
      
      res.json({
        success: true,
        data: {
          memeUrl: result.memeUrl,
          shareUrl: result.pageUrl || result.memeUrl
        }
      });
    } else {
      res.status(500).json({
        success: false,
        error: { code: 'GENERATION_FAILED', message: result.error }
      });
    }
    
  } catch (error) {
    console.error('❌ Meme finalization failed:', error);
    
    res.status(500).json({
      success: false,
      error: { code: 'GENERATION_FAILED', message: error.message }
    });
  }
});

// Share meme endpoint
app.post('/api/v1/memes/share', (req, res) => {
  const { memeId, platform, customText } = req.body;
  
  console.log('📤 Meme sharing request:', { platform, memeId });
  
  // In a real implementation, this would integrate with social media APIs
  res.json({
    success: true,
    data: {
      success: true,
      platform,
      shareUrl: `https://moodmeme.com/share/${memeId}`,
      message: `Meme shared to ${platform} successfully!`
    }
  });
});

// Initialize server
async function startServer() {
  console.log('🚀 Starting MoodMeme Real API Server...');
  
  // Pre-load Imgflip templates
  await fetchImgflipTemplates();
  
  app.listen(PORT, () => {
    console.log(`\n🎭 MoodMeme Real API Server Started!`);
    console.log(`📡 Server running on http://localhost:${PORT}`);
    console.log(`🔗 Health check: http://localhost:${PORT}/api/v1/health`);
    console.log(`\n🤖 OpenAI Integration: ${process.env.OPENAI_API_KEY ? '✅ Active' : '❌ Missing API Key'}`);
    console.log(`🖼️  Imgflip Integration: ${(process.env.IMGFLIP_USERNAME && process.env.IMGFLIP_PASSWORD) ? '✅ Active' : '❌ Missing Credentials'}`);
    console.log(`📱 Templates Loaded: ${imgflipTemplates.length} Imgflip templates`);
    console.log(`\n🎯 Ready to generate REAL AI-powered memes!`);
    console.log(`🌐 Frontend: http://localhost:3000/simple-test.html\n`);
  });
}

// Start the server
startServer().catch(console.error);