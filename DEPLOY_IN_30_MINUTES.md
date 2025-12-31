# ⚡ Deploy in 30 Minutes - Quick Start

Get your full-stack app live in just 30 minutes using Railway + Vercel + MongoDB Atlas.

## 🎯 What You'll Get

```
✓ Backend API running at: https://your-api.railway.app
✓ Frontend live at: https://your-app.vercel.app
✓ Database on MongoDB Atlas
✓ All for FREE
✓ Setup time: ~30 minutes
```

---

## 📋 Prerequisites

Before starting, you need:

1. **GitHub Account** - For deploying code
   - Sign up at [github.com](https://github.com)
   - Your code should already be in a repo

2. **MongoDB Atlas Account** - For database
   - Sign up at [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)
   - Create free cluster (M0)

3. **OpenAI (or other LLM) API Key**
   - OpenAI: [platform.openai.com/api-keys](https://platform.openai.com/api-keys)
   - Anthropic: [console.anthropic.com](https://console.anthropic.com)
   - Google Gemini: [ai.google.dev](https://ai.google.dev)
   - Groq: [console.groq.com](https://console.groq.com)

---

## 🚀 Step 1: Setup MongoDB Atlas (5 minutes)

### 1.1 Create Account & Cluster

1. Go to [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)
2. Click "Start Free"
3. Sign up (or login if you have account)
4. Create Organization and Project
5. Click "Build a Database"
6. Select "Free" tier (M0)
7. Choose AWS region closest to you
8. Click "Create" and wait (~5 minutes)

### 1.2 Setup Network Access

1. Click "Network Access" in left menu
2. Click "Add IP Address"
3. Select "Allow Access from Anywhere"
4. Click "Confirm"

### 1.3 Create Database User

1. Click "Database Access" in left menu
2. Click "Add New Database User"
3. Username: `beyondchats_user`
4. Password: Click "Auto Generate Secure Password"
5. Copy password somewhere safe ⚠️
6. Click "Add User"

### 1.4 Get Connection String

1. Go back to "Databases"
2. Click "Connect" on your cluster
3. Select "Drivers"
4. Copy the connection string
5. Replace `<password>` with your actual password
6. Save this URL - you'll need it soon!

```
mongodb+srv://beyondchats_user:YOUR_PASSWORD@cluster0.mongodb.net/beyondchats?retryWrites=true&w=majority
```

✓ **MongoDB is ready!**

---

## 🚀 Step 2: Deploy Backend on Railway (10 minutes)

### 2.1 Create Railway Account

1. Visit [railway.app](https://railway.app)
2. Click "Login" → "GitHub"
3. Authorize Railway to access GitHub

### 2.2 Create Project

1. Click "Create New Project"
2. Select "Deploy from GitHub repo"
3. Authorize Railway to access your repos
4. Select `BeyondChats` repository
5. Select main branch
6. Click "Deploy"

Wait for deployment to finish (should show "Deployment Success")

### 2.3 Add Environment Variables

1. Click on your project (beyondchats)
2. Click the "Variables" tab
3. Click "New Variable" and add each one:

**Important**: Don't use quotes around values!

```
PORT = 3000
NODE_ENV = production
MONGODB_URI = mongodb+srv://beyondchats_user:YOUR_PASSWORD@cluster0.mongodb.net/beyondchats?retryWrites=true&w=majority
LLM_PROVIDER = openai
OPENAI_API_KEY = sk-proj-YOUR_KEY_HERE
OPENAI_MODEL = gpt-4
OPENAI_TEMPERATURE = 0.7
```

> Replace `YOUR_PASSWORD` with MongoDB password  
> Replace `sk-proj-YOUR_KEY_HERE` with your actual OpenAI key

### 2.4 Get Your API URL

1. Click "Deployments" tab
2. Look for your generated domain
3. It should be something like: `https://beyondchats-abc123.railway.app`
4. Copy this URL - you'll need it for the frontend!

### 2.5 Test Backend

```bash
# Replace with your actual URL
curl https://beyondchats-abc123.railway.app/api/articles

# Should return JSON with articles
```

✓ **Backend is live!**

---

## 🌐 Step 3: Deploy Frontend on Vercel (10 minutes)

### 3.1 Create Vercel Account

1. Visit [vercel.com](https://vercel.com)
2. Click "Sign Up"
3. Select "Continue with GitHub"
4. Authorize Vercel

### 3.2 Import Project

1. Click "New Project"
2. Select "Import Git Repository"
3. Paste your GitHub repo URL or search for it
4. Select `BeyondChats` repo
5. Click "Import"

### 3.3 Configure Project

In the configuration screen:

```
Project Name: beyondchats
Framework Preset: Vite
Root Directory: ./client
Build Command: npm run build
Output Directory: dist
Install Command: npm install
```

### 3.4 Add Environment Variable

Before clicking "Deploy", add environment variable:

```
Name: VITE_API_URL
Value: https://beyondchats-abc123.railway.app/api
```

> Replace with your actual Railway URL from Step 2

### 3.5 Deploy

Click "Deploy"

Wait for deployment (2-3 minutes)

You'll see: "Congratulations! Your project has been successfully deployed"

### 3.6 Get Frontend URL

Your live app: `https://beyondchats.vercel.app` (or custom domain name)

### 3.7 Test Frontend

1. Visit your Vercel URL
2. You should see articles loading
3. Try searching
4. Try clicking an article
5. Try toggling dark mode

✓ **Full-stack app is LIVE!**

---

## ✅ Verification Checklist

- [ ] MongoDB Atlas cluster created and accessible
- [ ] Railway backend deployed with environment variables
- [ ] Backend API responds to `/api/articles`
- [ ] Vercel frontend deployed
- [ ] Frontend loads articles from backend
- [ ] Can view article details
- [ ] Dark mode works
- [ ] Search functionality works
- [ ] No console errors

---

## 🔧 Troubleshooting Quick Fixes

### Articles not loading on frontend?

**Check 1**: Is backend running?
```bash
curl YOUR_RAILWAY_URL/api/articles
# Should return JSON
```

**Check 2**: Is VITE_API_URL correct?
- Open your Vercel project settings
- Check VITE_API_URL matches your Railway URL
- Redeploy frontend if changed

**Check 3**: Check browser console
- Open DevTools (F12)
- Look for red errors
- Check Network tab → api/articles request

### Backend shows "MongoDB connection failed"?

**Solution 1**: Check MongoDB URI
- Verify password is correct
- Make sure IP address is whitelisted (0.0.0.0/0)
- Test locally: `mongo "your_connection_string"`

**Solution 2**: Check environment variables on Railway
- Variables tab → scroll through all variables
- Make sure MONGODB_URI is exactly right
- Redeploy if changed

### "Port 3000 already in use" error?

**Solution**: Railway handles this automatically. This error shouldn't appear on Railway.

### Cold start / slow loading?

- This is normal for free tiers
- Render has cold starts (30 seconds)
- Railway has no cold starts
- First request takes longer

### SSL Certificate Issues?

- Vercel provides free SSL automatically
- Railway provides free SSL automatically
- No action needed

---

## 📱 Next Steps

### 1. Add Custom Domain (Optional)

**Frontend Domain**:
1. Buy domain from GoDaddy, Namecheap, etc.
2. Go to Vercel project settings
3. Click "Domains"
4. Add domain
5. Follow DNS setup instructions

**Backend Domain**:
1. Go to Railway project settings
2. Click "Generate Domain" or add custom domain
3. Point DNS to Railway nameservers

### 2. Monitor & Debug

**Railway Dashboard**:
- Check logs in real-time
- View deployment history
- Monitor metrics

**Vercel Dashboard**:
- Check build logs
- View analytics
- Monitor performance

### 3. Scale Up

**When you need more resources**:
- Railway: Increase resources in plan
- Vercel: Automatically scales
- MongoDB: Upgrade from free tier

### 4. Continuous Deployment

Once set up, deployments are automatic:
- Push to GitHub → Automatic deployment
- No manual steps needed
- Preview deployments for PRs

---

## 💰 Cost Summary

| Service | Price | Notes |
|---------|-------|-------|
| Railway Backend | Free | $5/month credit included |
| Vercel Frontend | Free | Unlimited deployments |
| MongoDB Atlas | Free | 512MB storage included |
| OpenAI (optional) | Pay-as-you-go | ~$0.03 per 1K tokens |
| **TOTAL** | **FREE** | Or ~$5-10/month with heavy use |

---

## 🎉 Success!

Your app is now:
- ✓ Deployed globally
- ✓ Accessible 24/7
- ✓ Automatically backed up
- ✓ Using MongoDB Atlas
- ✓ Powered by AI

Share your live URL with anyone to show your work!

---

## 📚 Detailed Guides

For more detailed information, see:
- [DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md) - Complete deployment guide
- [README.md](README.md) - Full project documentation
- [DEPLOYMENT_ENV_TEMPLATE.md](DEPLOYMENT_ENV_TEMPLATE.md) - Environment variables

---

## 🆘 Still Having Issues?

1. **Check logs**:
   - Railway: Deployments tab → View logs
   - Vercel: Deployments tab → View logs

2. **Verify environment variables**:
   - Make sure all variables are set correctly
   - Double-check API keys
   - Make sure no quotes around values

3. **Test locally first**:
   ```bash
   npm install
   npm run dev
   # Should work locally before deploying
   ```

4. **Common mistakes**:
   - Wrong API key format
   - Wrong MongoDB password
   - Frontend API URL doesn't match backend URL
   - Environment variables with quotes
   - Case sensitivity in variable names

---

## 🚀 Quick Command Reference

```bash
# Testing backend locally
curl http://localhost:3000/api/articles

# Testing frontend locally
cd client && npm run dev

# Building frontend for production
cd client && npm run build

# Deploying with git
git add .
git commit -m "Your message"
git push origin main
# Railway and Vercel auto-deploy from GitHub!
```

---

**Congratulations on deploying your app! 🎉**

Your BeyondChats Blog Scraper is now live and accessible worldwide!
