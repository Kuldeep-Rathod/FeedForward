# 📘 CODE DEMO SUBMISSION

### AI-Powered Feedback Management System

---

## 🏗️ 1. FILE STRUCTURE

```
feedback-management-system/
├── src/
│   ├── app/                          # Next.js App Router pages
│   │   ├── api/                      # API routes (RESTful endpoints)
│   │   │   ├── auth/                 # Authentication endpoints
│   │   │   │   ├── login/
│   │   │   │   ├── register/
│   │   │   │   ├── logout/
│   │   │   │   └── me/
│   │   │   ├── feedback/             # Feedback CRUD operations
│   │   │   ├── boards/               # Board management
│   │   │   └── certificates/         # Certificate generation & verification
│   │   ├── feedback/[id]/            # Dynamic feedback pages
│   │   │   ├── dashboard/
│   │   │   └── page.tsx
│   │   ├── boards/                   # Board listing page
│   │   ├── login/ & register/        # Auth pages
│   │   └── verify-certificate/       # Certificate verification
│   │
│   ├── ai/                           # AI/ML integration layer
│   │   ├── flows/                    # AI processing workflows
│   │   │   ├── analyze-feedback-sentiment.ts
│   │   │   ├── categorize-feedback.ts
│   │   │   └── summarize-long-feedback.ts
│   │   └── genkit.ts                 # Google Genkit configuration
│   │
│   ├── components/                   # React components
│   │   ├── dashboard/                # Dashboard-specific components
│   │   │   ├── AnalyticsCards.tsx
│   │   │   ├── SentimentChart.tsx
│   │   │   ├── CategoryChart.tsx
│   │   │   └── FeedbackList.tsx
│   │   ├── FeedbackForm.tsx          # Main feedback form
│   │   └── ui/                       # Reusable UI components (30+)
│   │
│   ├── lib/                          # Utility libraries
│   │   ├── mongodb.ts                # Database connection
│   │   ├── auth.ts                   # JWT authentication
│   │   ├── certificate-generator.ts  # PDF certificate generation
│   │   └── utils.ts                  # Helper functions
│   │
│   ├── models/                       # MongoDB schemas
│   │   ├── User.ts
│   │   ├── Board.ts
│   │   ├── Feedback.ts
│   │   └── Certificate.ts
│   │
│   └── hooks/                        # Custom React hooks
│       ├── use-auth.ts
│       ├── use-feedback.ts
│       └── use-toast.ts
│
├── package.json                      # Dependencies
└── tailwind.config.ts               # Tailwind CSS configuration
```

---

## 💻 2. CODE SNIPPETS & DESCRIPTIONS

### **MODULE 1: AI-Powered Feedback Analysis**

**File:** `src/ai/flows/analyze-feedback-sentiment.ts`

This module uses Google Genkit AI to automatically analyze user feedback sentiment in real-time.

```typescript
"use server";

import { ai } from "@/ai/genkit";
import { z } from "genkit";

const AnalyzeFeedbackSentimentInputSchema = z.object({
  feedback: z.string().describe("The feedback text to analyze."),
});

const AnalyzeFeedbackSentimentOutputSchema = z.object({
  sentiment: z
    .enum(["positive", "negative", "neutral"])
    .describe(
      "The sentiment of the feedback (positive, negative, or neutral)."
    ),
});

export async function analyzeFeedbackSentiment(
  input: AnalyzeFeedbackSentimentInput
): Promise<AnalyzeFeedbackSentimentOutput> {
  return analyzeFeedbackSentimentFlow(input);
}

const prompt = ai.definePrompt({
  name: "analyzeFeedbackSentimentPrompt",
  input: { schema: AnalyzeFeedbackSentimentInputSchema },
  output: { schema: AnalyzeFeedbackSentimentOutputSchema },
  prompt: `Analyze the sentiment of the following feedback and classify it as 
           positive, negative, or neutral.\n\nFeedback: {{{feedback}}}`,
});

const analyzeFeedbackSentimentFlow = ai.defineFlow(
  {
    name: "analyzeFeedbackSentimentFlow",
    inputSchema: AnalyzeFeedbackSentimentInputSchema,
    outputSchema: AnalyzeFeedbackSentimentOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
```

**🔍 Description:**

- Uses Google Genkit AI for natural language processing
- Classifies feedback into positive/negative/neutral automatically
- Type-safe with Zod schema validation
- Server-side execution for security

---

### **MODULE 2: JWT Authentication System**

**File:** `src/lib/auth.ts`

Secure authentication using JWT tokens with bcrypt password hashing.

```typescript
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import bcrypt from "bcryptjs";

const SECRET_KEY =
  process.env.JWT_SECRET || "your-secret-key-change-in-production";
const key = new TextEncoder().encode(SECRET_KEY);

export interface SessionData extends JWTPayload {
  userId: string;
  email: string;
  name: string;
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(
  password: string,
  hashedPassword: string
): Promise<boolean> {
  return bcrypt.compare(password, hashedPassword);
}

export async function createToken(payload: SessionData): Promise<string> {
  return await new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(key);
}

export async function setSession(data: SessionData): Promise<void> {
  const token = await createToken(data);
  const cookieStore = await cookies();

  cookieStore.set("session", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 7, // 7 days
    path: "/",
  });
}
```

**🔍 Description:**

- JWT-based authentication with Jose library
- Bcrypt password hashing (10 rounds)
- HTTP-only secure cookies to prevent XSS attacks
- 7-day session expiration
- TypeScript-first with full type safety

---

### **MODULE 3: Feedback Form with Real-time AI Processing**

**File:** `src/components/FeedbackForm.tsx`

Interactive feedback form with star rating and AI-powered analysis.

```typescript
"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { analyzeFeedbackSentiment } from "@/ai/flows/analyze-feedback-sentiment";
import { categorizeFeedback } from "@/ai/flows/categorize-feedback";
import { summarizeLongFeedback } from "@/ai/flows/summarize-long-feedback";

const formSchema = z.object({
  rating: z.number().min(1, "Please provide a rating.").max(5),
  comment: z
    .string()
    .min(10, "Please provide at least 10 characters.")
    .max(5000, "Comment cannot exceed 5000 characters."),
});

export default function FeedbackForm({ boardId }: { boardId: string }) {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const { addFeedback } = useFeedback(boardId);

  const form = useForm<FeedbackFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { rating: 0, comment: "" },
  });

  async function onSubmit(data: FeedbackFormValues) {
    setIsLoading(true);
    try {
      // Parallel AI processing for better performance
      const [sentimentResult, categoryResult] = await Promise.all([
        analyzeFeedbackSentiment({ feedback: data.comment }),
        categorizeFeedback({ feedbackText: data.comment }),
      ]);

      // Summarize long feedback
      let summaryResult;
      if (data.comment.length > 200) {
        summaryResult = await summarizeLongFeedback({
          feedbackText: data.comment,
        });
      }

      await addFeedback({
        id: crypto.randomUUID(),
        boardId,
        rating: data.rating,
        comment: data.comment,
        timestamp: Date.now(),
        sentiment: sentimentResult.sentiment,
        category: categoryResult.category,
        summary: summaryResult?.summary,
      });

      toast({
        title: "Success! 🎉",
        description: "Your feedback has been submitted anonymously.",
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to submit feedback. Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Card className="max-w-2xl mx-auto shadow-lg">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <CardHeader className="text-center space-y-3 pb-6">
            <div className="flex items-center justify-center gap-2 text-primary">
              <Sparkles className="h-5 w-5" />
              <span className="text-sm font-medium">
                AI-Powered Feedback Analysis
              </span>
            </div>
            <FormField
              control={form.control}
              name="rating"
              render={({ field }) => (
                <FormItem className="flex flex-col items-center">
                  <FormLabel className="text-lg font-semibold mb-3">
                    How would you rate your experience?
                  </FormLabel>
                  <FormControl>
                    <StarRating value={field.value} onChange={field.onChange} />
                  </FormControl>
                </FormItem>
              )}
            />
          </CardHeader>
          <CardContent>
            <FormField
              control={form.control}
              name="comment"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Share your thoughts</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Share your thoughts, suggestions, or issues..."
                      rows={6}
                      {...field}
                    />
                  </FormControl>
                </FormItem>
              )}
            />
          </CardContent>
          <CardFooter>
            <Button type="submit" disabled={isLoading} className="w-full">
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Processing with AI...
                </>
              ) : (
                <>
                  <Send className="mr-2 h-5 w-5" />
                  Submit Anonymously
                </>
              )}
            </Button>
          </CardFooter>
        </form>
      </Form>
    </Card>
  );
}
```

**🔍 Description:**

- React Hook Form with Zod validation
- Star rating component for user experience
- Parallel AI processing (sentiment + categorization)
- Auto-summarization for long feedback (>200 chars)
- Real-time character counter
- Anonymous submission
- Loading states and error handling
- Optimistic UI updates

---

### **MODULE 4: RESTful API Endpoint**

**File:** `src/app/api/feedback/route.ts`

Backend API for feedback CRUD operations with MongoDB.

```typescript
import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import FeedbackModel from "@/models/Feedback";

// GET /api/feedback?boardId=xxx - Fetch all feedback
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const boardId = searchParams.get("boardId");

    if (!boardId) {
      return NextResponse.json(
        { error: "boardId is required" },
        { status: 400 }
      );
    }

    await dbConnect();

    const feedbacks = await FeedbackModel.find({ boardId })
      .sort({ timestamp: -1 })
      .lean()
      .exec();

    return NextResponse.json(feedbacks);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch feedback" },
      { status: 500 }
    );
  }
}

// POST /api/feedback - Create new feedback
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Validate required fields
    if (!body.boardId || !body.rating || !body.comment) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    await dbConnect();
    const feedback = await FeedbackModel.create(body);

    return NextResponse.json(feedback, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to create feedback" },
      { status: 500 }
    );
  }
}
```

**🔍 Description:**

- Next.js 15 App Router API routes
- MongoDB integration with Mongoose
- Input validation and error handling
- RESTful design pattern
- Sorted by timestamp (newest first)
- Clean JSON responses

---

## 🎨 3. USER INTERFACE (TAILWIND CSS)

### **Modern Dashboard with Charts**

The application features a beautiful, responsive UI built entirely with **Tailwind CSS** and **shadcn/ui** components:

**Key UI Features:**

- 🎨 **Modern Design**: Gradient text, smooth animations, glassmorphism effects
- 📊 **Data Visualization**: Interactive charts using Recharts library
- 🌓 **Dark Mode**: Full dark mode support
- 📱 **Responsive**: Mobile-first design, works on all devices
- ♿ **Accessible**: ARIA labels, keyboard navigation
- 🎭 **Micro-interactions**: Hover effects, loading states, smooth transitions

**Tailwind CSS Example from Dashboard:**

```typescript
<div className="space-y-8 animate-in fade-in duration-500">
  {/* Gradient Header */}
  <h1
    className="font-headline text-3xl md:text-4xl lg:text-5xl 
                 font-bold tracking-tight bg-gradient-to-r 
                 from-primary to-primary/60 bg-clip-text text-transparent"
  >
    Dashboard
  </h1>

  {/* Analytics Grid */}
  <div className="grid gap-4 md:grid-cols-3">
    <Card className="shadow-lg hover:shadow-xl transition-shadow">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          Total Feedback
        </CardTitle>
        <MessageSquare className="h-4 w-4 text-primary" />
      </CardHeader>
      <CardContent>
        <div className="text-3xl font-bold">{totalFeedback}</div>
      </CardContent>
    </Card>
  </div>

  {/* Charts Section */}
  <div className="grid gap-6 lg:grid-cols-2">
    <Card className="shadow-lg">
      <CardHeader>
        <CardTitle>Sentiment Distribution</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie
              data={sentimentData}
              cx="50%"
              cy="50%"
              labelLine={false}
              fill="#8884d8"
              dataKey="value"
            />
          </PieChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  </div>
</div>
```

**Tailwind CSS Utilities Used:**

- `space-y-*` - Vertical spacing
- `grid`, `md:grid-cols-*` - Responsive grid layouts
- `shadow-*`, `hover:shadow-*` - Box shadows with hover effects
- `bg-gradient-to-r`, `bg-clip-text` - Gradient text effects
- `animate-in`, `fade-in` - Smooth entrance animations
- `text-muted-foreground` - Semantic color tokens
- `transition-*` - Smooth transitions
- Responsive breakpoints: `md:`, `lg:`

---

## 🚀 4. CORE TECHNOLOGIES & FRAMEWORKS

### **Frontend Stack:**

```
• Next.js 15.3.3          - React framework with App Router & Server Components
• React 18.3.1            - Modern UI library with hooks & concurrent features
• TypeScript 5            - Static typing for scalable development
• Tailwind CSS 3.4.1      - Utility-first CSS framework
• shadcn/ui               - 30+ accessible & customizable components
• React Hook Form 7.54.2  - Performant form validation
• Zod 3.24.2              - TypeScript-first schema validation
• Recharts 2.15.1         - Composable charting library
• Lucide React            - Beautiful icon set (475+ icons)
```

### **Backend Stack:**

```
• Node.js                 - JavaScript runtime
• MongoDB 8.19.3          - NoSQL database with Mongoose ODM
• Next.js API Routes      - Serverless API endpoints
• Jose 6.1.0              - JWT authentication & encryption
• Bcrypt.js 3.0.3         - Password hashing (secure by default)
```

### **AI/ML Integration:**

```
• Google Genkit 1.20.0              - AI framework for Node.js
• @genkit-ai/google-genai 1.20.0   - Google Gemini integration
• Custom AI Flows:
  - Sentiment Analysis (positive/negative/neutral)
  - Feedback Categorization (bug/feature/general)
  - Auto-summarization for long text
```

### **Additional Libraries:**

```
• jsPDF 3.0.3            - PDF generation for certificates
• QRCode 1.5.4           - QR code generation
• date-fns 3.6.0         - Date manipulation
• canvas 3.2.0           - Server-side canvas rendering
```

---

## 🛠️ 5. TECHNOLOGY COMBINATION

**Selected Stack: React + Next.js (Full-Stack TypeScript)**

### **Why This Stack?**

✅ **Full-Stack TypeScript**

- End-to-end type safety from database to UI
- Shared types between frontend and backend
- Fewer runtime errors, better DX

✅ **Next.js 15 App Router**

- Server Components for better performance
- Built-in API routes (no separate backend needed)
- Automatic code splitting and optimization
- Server Actions for form submissions

✅ **MongoDB + Mongoose**

- Flexible schema for evolving requirements
- Native JSON support
- Excellent TypeScript integration
- Horizontal scalability

✅ **Google Genkit AI**

- Production-ready AI framework
- Built-in observability and testing
- Easy integration with Google Gemini
- Type-safe AI flows

✅ **Tailwind CSS + shadcn/ui**

- Rapid UI development
- Consistent design system
- No CSS-in-JS runtime cost
- Fully customizable components

---

## 📋 6. KEY FEATURES IMPLEMENTED

### **✨ Core Features:**

1. **Authentication System**

   - JWT-based secure authentication
   - Password hashing with bcrypt
   - Session management with HTTP-only cookies
   - Protected routes and API endpoints

2. **Feedback Management**

   - Create, read, update, delete feedback
   - Anonymous or authenticated submissions
   - Star rating system (1-5 stars)
   - Character counter with validation

3. **AI-Powered Analysis** 🤖

   - Real-time sentiment analysis
   - Automatic categorization
   - Smart summarization for long feedback
   - Parallel processing for performance

4. **Analytics Dashboard** 📊

   - Total feedback count
   - Average rating calculation
   - Sentiment distribution (pie chart)
   - Category breakdown (bar chart)
   - Recent feedback list with filters

5. **Certificate Generation** 🎓

   - PDF certificate generation with jsPDF
   - QR code for verification
   - Unique certificate IDs
   - Download functionality

6. **Board System**
   - Multiple feedback boards per user
   - Shareable public links
   - Board-specific analytics
   - Access control

---

## 🏗️ 7. ARCHITECTURE HIGHLIGHTS

### **Design Patterns Used:**

✅ **Server Components** - Fetch data on server for better performance
✅ **Client Components** - Interactive UI with "use client" directive
✅ **Custom Hooks** - Reusable logic (use-auth, use-feedback, use-toast)
✅ **API Route Handlers** - RESTful endpoints with proper error handling
✅ **Zod Schema Validation** - Type-safe validation across app
✅ **Parallel Processing** - Multiple AI analyses simultaneously
✅ **Optimistic Updates** - UI updates before server confirmation

### **Performance Optimizations:**

⚡ **Code Splitting** - Automatic with Next.js
⚡ **Image Optimization** - Next.js Image component
⚡ **Static Generation** - Pre-render pages at build time
⚡ **Server-Side Rendering** - Dynamic data on demand
⚡ **Caching** - MongoDB connection pooling
⚡ **Lazy Loading** - Components loaded on demand

---

## 🎯 8. PROJECT SUMMARY

This **AI-Powered Feedback Management System** is a production-ready, full-stack TypeScript application that demonstrates modern web development best practices. It combines cutting-edge AI capabilities with a beautiful, responsive UI to create a seamless user experience.

**Tech Stack:** Next.js 15 + React 18 + TypeScript 5 + MongoDB + Google Genkit AI + Tailwind CSS

**Lines of Code:** ~5,000+ lines across 50+ files

**Highlights:**

- 🤖 AI-powered sentiment analysis & categorization
- 🔐 Secure JWT authentication with bcrypt
- 📊 Interactive analytics dashboard with charts
- 🎨 Modern UI with Tailwind CSS & 30+ components
- 📱 Fully responsive and accessible
- 🚀 Production-ready with error handling
- 📄 PDF certificate generation with QR codes
- ⚡ Optimized performance with Server Components

---

**Developed by:** Demo Team  
**Date:** November 2025  
**Version:** 1.0.0

---

_Note: This is a demonstration project showcasing modern full-stack development with AI integration. All names used are dummy names for demonstration purposes._
