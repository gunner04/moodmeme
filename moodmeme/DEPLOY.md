# 🚀 MoodMeme Quick Launch Guide

## Ready to Deploy! ✅

Your MoodMeme app is production-ready. Here's how to launch it:

## 1. Deploy Backend to Railway

1. Go to [railway.app](https://railway.app) and sign up
2. Click "New Project" → "Deploy from GitHub"
3. Connect your GitHub and select the `backend` folder
4. Add these environment variables in Railway dashboard:
   ```
   NODE_ENV=production
   OPENAI_API_KEY=your-openai-api-key-here
   IMGFLIP_USERNAME=your-imgflip-username
   IMGFLIP_PASSWORD=your-imgflip-password
   ```
5. Railway will auto-deploy and give you a URL like `https://your-app.railway.app`

## 2. Deploy Frontend to Vercel

1. Go to [vercel.com](https://vercel.com) and sign up
2. Click "New Project" → "Import Git Repository" 
3. Select the `frontend` folder
4. Update `simple-test.html` line 224 & 304 & 385 with your Railway URL:
   ```javascript
   : 'https://your-actual-railway-url.railway.app';
   ```
5. Deploy! Vercel gives you a URL like `https://moodmeme.vercel.app`

## 3. Update CORS Settings

Update your Railway backend environment variables:
```
FRONTEND_URL=https://your-vercel-url.vercel.app
```

## 🎉 Launch Complete!

- **Frontend**: Your Vercel URL
- **Backend**: Your Railway URL  
- **Features**: ✅ AI meme generation, ✅ 8 memes per query, ✅ Rate limiting
- **APIs**: ✅ OpenAI, ✅ Imgflip, ✅ Reddit via Meme_Api

## Cost: $0/month 
- Vercel: Free tier (100GB bandwidth)
- Railway: Free tier (500 hours)
- APIs: Pay per use (~$5-20/month depending on usage)

Your AI meme generator is LIVE! 🚀