# 🚀 Quick Setup Instructions

## Step 1: Add Your MongoDB Connection String

Create a `.env.local` file in the project root:

```bash
# Copy your MongoDB URI and add it here
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/feedbackdb?retryWrites=true&w=majority

# Add your Gemini API key
GEMINI_API_KEY=your_gemini_api_key_here
```

**Replace:**
- The entire MongoDB URI with your actual connection string from MongoDB Atlas
- `your_gemini_api_key_here` with your actual Gemini API key

## Step 2: Test MongoDB Connection (Optional)

```bash
node test-mongodb.js
```

If successful, you'll see: ✅ MongoDB connection successful!

## Step 3: Start the Application

```bash
npm run dev
```

## Step 4: Test the Application

1. Open http://localhost:9002
2. Click "Create New Board" or visit an existing feedback board
3. Submit test feedback
4. View the dashboard to see your feedback with AI analysis

## That's it! 🎉

Your application now uses MongoDB instead of localStorage!

---

## Need Help?

- See `MONGODB_MIGRATION.md` for detailed information
- Check MongoDB Atlas for your data
- Ensure `.env.local` is in `.gitignore` (it already is)
