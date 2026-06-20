# LantroKnow — Project Requirements

> Internal knowledge-sharing platform for Lantro Technologies. A Reddit-style Q&A board with AI-generated insights.
> This file is the single source of truth for GitHub Copilot. Build in the phase order given at the bottom — **authentication is intentionally last**, since the rest of the app can be built and tested with a stubbed/mock user first.

---

## 1. Tech Stack

| Layer | Choice |
|---|---|
| Frontend | Next.js 14 (App Router), Tailwind CSS, Framer Motion |
| Backend | Node.js + Express.js (separate service, TypeScript) |
| Database | Supabase (PostgreSQL) via Prisma ORM |
| AI | Mistral AI API (insights generation) |
| Auth | JWT (`jsonwebtoken` + `bcryptjs`) — **built last, see Phase 5** |
| Design | Flat, soft-shadow card UI with a single brand gradient (see §4) |

---

## 2. Folder Structure

```
lantroknow/
├── frontend/
│   ├── app/
│   │   ├── api/                    # Next.js route handlers (proxy to backend)
│   │   ├── (auth)/
│   │   │   ├── login/page.tsx
│   │   │   └── register/page.tsx
│   │   ├── dashboard/page.tsx
│   │   ├── questions/
│   │   │   ├── page.tsx
│   │   │   ├── ask/page.tsx
│   │   │   └── [id]/page.tsx
│   │   ├── admin/
│   │   │   ├── page.tsx
│   │   │   └── analytics/page.tsx
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   └── globals.css
│   ├── components/
│   │   ├── ui/
│   │   │   ├── Card.tsx
│   │   │   ├── Button.tsx
│   │   │   ├── Badge.tsx
│   │   │   └── LoadingSkeleton.tsx
│   │   ├── layout/
│   │   │   ├── Navbar.tsx
│   │   │   └── Footer.tsx
│   │   ├── questions/
│   │   │   ├── QuestionCard.tsx
│   │   │   ├── QuestionList.tsx
│   │   │   ├── QuestionForm.tsx
│   │   │   ├── AnswerList.tsx
│   │   │   ├── AnswerForm.tsx
│   │   │   └── VoteButtons.tsx
│   │   ├── admin/
│   │   │   ├── AdminStats.tsx
│   │   │   ├── AIInsightsDashboard.tsx
│   │   │   └── UserManagement.tsx
│   │   └── common/
│   │       ├── SearchBar.tsx
│   │       └── ProtectedRoute.tsx
│   ├── lib/
│   │   ├── api/
│   │   │   └── client.ts
│   │   ├── hooks/
│   │   │   ├── useAuth.ts
│   │   │   └── useQuestions.ts
│   │   ├── context/
│   │   │   └── AuthContext.tsx
│   │   └── utils/
│   │       ├── helpers.ts
│   │       └── validators.ts
│   ├── public/
│   ├── package.json
│   ├── next.config.js
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   └── .env.local
│
├── backend/
│   ├── src/
│   │   ├── controllers/
│   │   │   ├── authController.ts
│   │   │   ├── questionController.ts
│   │   │   ├── answerController.ts
│   │   │   ├── adminController.ts
│   │   │   └── aiController.ts
│   │   ├── routes/
│   │   │   ├── authRoutes.ts
│   │   │   ├── questionRoutes.ts
│   │   │   ├── answerRoutes.ts
│   │   │   ├── adminRoutes.ts
│   │   │   └── aiRoutes.ts
│   │   ├── middleware/
│   │   │   ├── auth.ts
│   │   │   ├── roleCheck.ts
│   │   │   └── errorHandler.ts
│   │   ├── services/
│   │   │   ├── questionService.ts
│   │   │   ├── answerService.ts
│   │   │   ├── userService.ts
│   │   │   ├── aiService.ts
│   │   │   └── analyticsService.ts
│   │   ├── lib/
│   │   │   └── prisma.ts
│   │   ├── types/
│   │   │   └── index.ts
│   │   ├── utils/
│   │   │   ├── validators.ts
│   │   │   └── helpers.ts
│   │   └── server.ts
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── seed.ts
│   ├── package.json
│   ├── tsconfig.json
│   └── .env
│
├── docker-compose.yml
├── .gitignore
└── README.md
```

---

## 3. Database Schema (Prisma / Supabase PostgreSQL)

```prisma
// backend/prisma/schema.prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider  = "postgresql"
  url       = env("DATABASE_URL")   // pooled connection (pgbouncer), port 6543
  directUrl = env("DIRECT_URL")     // direct connection, port 5432 — required for migrations
}

model User {
  id                 String     @id @default(cuid())
  name               String
  email              String     @unique
  passwordHash       String
  role               Role       @default(EMPLOYEE)
  department         String?
  avatar             String?
  reputation         Int        @default(0)
  createdAt          DateTime   @default(now())
  updatedAt          DateTime   @updatedAt

  questions          Question[]
  answers            Answer[]

  @@map("users")
}

model Question {
  id               String      @id @default(cuid())
  title            String
  description      String
  tags             String[]
  authorId         String
  author           User        @relation(fields: [authorId], references: [id])
  createdAt        DateTime    @default(now())
  updatedAt        DateTime    @updatedAt
  views            Int         @default(0)
  votes            Int         @default(0)
  upvoterIds       String[]    @default([])
  downvoterIds     String[]    @default([])
  acceptedAnswerId String?     @unique
  answerCount      Int         @default(0)

  answers          Answer[]
  insights         AIInsight[]

  @@index([authorId])
  @@index([createdAt])
  @@index([tags])
  @@map("questions")
}

model Answer {
  id           String    @id @default(cuid())
  content      String
  questionId   String
  question     Question  @relation(fields: [questionId], references: [id])
  authorId     String
  author       User      @relation(fields: [authorId], references: [id])
  createdAt    DateTime  @default(now())
  updatedAt    DateTime  @updatedAt
  votes        Int       @default(0)
  upvoterIds   String[]  @default([])
  downvoterIds String[]  @default([])
  isAccepted   Boolean   @default(false)

  @@index([questionId])
  @@index([authorId])
  @@map("answers")
}

model AIInsight {
  id          String       @id @default(cuid())
  type        InsightType
  questionId  String?
  question    Question?    @relation(fields: [questionId], references: [id])
  content     String
  metadata    Json
  generatedAt DateTime     @default(now())
  expiresAt   DateTime?

  @@map("ai_insights")
}

enum Role {
  EMPLOYEE
  ADMIN
}

enum InsightType {
  SENTIMENT
  SUMMARY
  GAP_ANALYSIS
  TOPIC_CLUSTERING
  RECOMMENDATION
}
```

**Notes on changes from the original draft:**
- Dropped `authorName` snapshots on `Question`/`Answer` — derive the display name from the `author` relation instead. Storing a name copy goes stale the moment a user changes their name, and Prisma's `include: { author: true }` already gives you it for free.
- Dropped the two-way `User.upvotedQuestions` / `downvotedQuestions` relations (and the answer equivalents). Modeling votes as relation arrays on `User` creates four redundant many-to-many tables you'd never query from the `User` side. Keeping `upvoterIds`/`downvoterIds` as plain string arrays on `Question`/`Answer` is sufficient and far simpler.
- `acceptedAnswerId` is `@unique` so an answer can't accidentally be marked the accepted answer for two questions.
- `directUrl` added — Supabase requires a separate non-pooled connection string for running migrations; using the pooled URL for both will cause `prisma migrate` to fail intermittently.

---

## 4. Design System

**Brand color:** `#39B1D1` (teal-blue) on a light/white background. No purple/pink gradients — keep it to one accent color plus neutrals.

```css
/* frontend/app/globals.css */
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  :root {
    --brand: #39B1D1;
    --brand-dark: #2C8CA8;
    --brand-light: #E7F6FA;
    --surface: #FFFFFF;
    --surface-muted: #F7FAFC;
    --border-color: #E2E8F0;
    --text-primary: #1A202C;
    --text-secondary: #718096;
  }
}

@layer components {
  .card {
    @apply bg-white rounded-2xl border border-[var(--border-color)] shadow-sm;
  }

  .card-hover {
    @apply transition-all duration-200 hover:shadow-md hover:border-[var(--brand)]/40;
  }

  .brand-text {
    color: var(--brand);
  }

  .brand-bg {
    background-color: var(--brand);
  }

  .brand-bg-light {
    background-color: var(--brand-light);
  }
}
```

```javascript
// frontend/tailwind.config.js
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: '#39B1D1',
          dark: '#2C8CA8',
          light: '#E7F6FA',
        },
      },
      boxShadow: {
        card: '0 1px 3px rgba(0,0,0,0.08), 0 1px 2px rgba(0,0,0,0.04)',
        'card-lg': '0 4px 12px rgba(0,0,0,0.08)',
      },
    },
  },
  plugins: [],
};
```

### Component reference

```tsx
// frontend/components/ui/Card.tsx
import { ReactNode } from 'react';
import { cn } from '@/lib/utils/helpers';

interface CardProps {
  children: ReactNode;
  className?: string;
  hoverable?: boolean;
  onClick?: () => void;
}

export const Card = ({ children, className, hoverable = false, onClick }: CardProps) => (
  <div
    className={cn('card p-6', hoverable && 'card-hover cursor-pointer', className)}
    onClick={onClick}
  >
    {children}
  </div>
);
```

```tsx
// frontend/components/ui/Button.tsx
import { ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/utils/helpers';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
}

const variants = {
  primary: 'bg-brand text-white hover:bg-brand-dark',
  secondary: 'bg-brand-light text-brand-dark hover:bg-brand/20',
  danger: 'bg-red-500 text-white hover:bg-red-600',
  ghost: 'bg-transparent text-gray-700 hover:bg-gray-100',
};

const sizes = {
  sm: 'px-3 py-1.5 text-sm',
  md: 'px-5 py-2.5 text-base',
  lg: 'px-7 py-3 text-lg',
};

export const Button = ({
  children, variant = 'primary', size = 'md', loading = false, disabled, className, ...props
}: ButtonProps) => (
  <button
    className={cn(
      'rounded-xl font-medium transition-colors duration-200',
      'disabled:opacity-50 disabled:cursor-not-allowed',
      variants[variant], sizes[size], className
    )}
    disabled={disabled || loading}
    {...props}
  >
    {loading ? 'Loading…' : children}
  </button>
);
```

**Design rules for Copilot to follow throughout:**
- One accent color (`brand`) used sparingly — buttons, links, active states, badges. Everything else stays white/gray/black for readability.
- Flat cards with subtle borders and soft shadows; no neumorphic inset/outset shadows, no decorative gradients on text or backgrounds.
- Generous whitespace, rounded corners (`rounded-xl` / `rounded-2xl`), consistent spacing scale.

---

## 5. Backend API

### 5.1 Server entry point

```typescript
// backend/src/server.ts
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { errorHandler } from './middleware/errorHandler';
import questionRoutes from './routes/questionRoutes';
import answerRoutes from './routes/answerRoutes';
import adminRoutes from './routes/adminRoutes';
import aiRoutes from './routes/aiRoutes';
// authRoutes is added in Phase 5 — see §8

const app = express();
const PORT = process.env.PORT || 5000;

app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true,
}));
app.use(express.json());
app.use(morgan('dev'));

app.use('/api/questions', questionRoutes);
app.use('/api/answers', answerRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/ai', aiRoutes);

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
```

> During Phases 1–4, every route reads the acting user from a temporary `x-user-id` header or a hardcoded dev user (see §8.1) instead of a JWT. This lets the whole app be built and clicked through before auth exists.

### 5.2 Question controller

```typescript
// backend/src/controllers/questionController.ts
import { Request, Response } from 'express';
import prisma from '../lib/prisma';
import { AppError } from '../utils/validators';

export const createQuestion = async (req: Request, res: Response) => {
  const { title, description, tags } = req.body;
  const userId = req.user.id; // dev stub until Phase 5, then real JWT payload

  const question = await prisma.question.create({
    data: { title, description, tags: tags ?? [], authorId: userId },
    include: { author: { select: { name: true } } },
  });

  res.status(201).json({ success: true, data: question });
};

export const getQuestions = async (req: Request, res: Response) => {
  const { page = '1', limit = '10', search, tag, sort = 'recent' } = req.query;
  const skip = (Number(page) - 1) * Number(limit);

  const where: any = {};
  if (search) {
    where.OR = [
      { title: { contains: String(search), mode: 'insensitive' } },
      { description: { contains: String(search), mode: 'insensitive' } },
    ];
  }
  if (tag) where.tags = { has: String(tag) };

  const orderBy =
    sort === 'votes' ? { votes: 'desc' as const } :
    sort === 'views' ? { views: 'desc' as const } :
    { createdAt: 'desc' as const };

  const [questions, total] = await Promise.all([
    prisma.question.findMany({
      where, skip, take: Number(limit), orderBy,
      include: { author: { select: { name: true } } },
    }),
    prisma.question.count({ where }),
  ]);

  res.json({
    success: true,
    data: questions,
    pagination: {
      currentPage: Number(page),
      totalPages: Math.ceil(total / Number(limit)),
      totalItems: total,
      itemsPerPage: Number(limit),
    },
  });
};

export const getQuestionById = async (req: Request, res: Response) => {
  const { id } = req.params;

  const question = await prisma.question.findUnique({
    where: { id },
    include: {
      author: { select: { name: true } },
      answers: {
        include: { author: { select: { name: true } } },
        orderBy: { votes: 'desc' },
      },
    },
  });

  if (!question) throw new AppError('Question not found', 404);

  await prisma.question.update({ where: { id }, data: { views: { increment: 1 } } });

  res.json({ success: true, data: question });
};

export const voteQuestion = async (req: Request, res: Response) => {
  const { id } = req.params;
  const { voteType } = req.body as { voteType: 'up' | 'down' };
  const userId = req.user.id;

  const question = await prisma.question.findUnique({ where: { id } });
  if (!question) throw new AppError('Question not found', 404);
  if (question.authorId === userId) throw new AppError('You cannot vote on your own question', 403);

  const wasUpvoted = question.upvoterIds.includes(userId);
  const wasDownvoted = question.downvoterIds.includes(userId);

  let upvoterIds = question.upvoterIds.filter((u) => u !== userId);
  let downvoterIds = question.downvoterIds.filter((u) => u !== userId);

  // Toggle: clicking the same vote again removes it; clicking the other vote switches it.
  if (voteType === 'up' && !wasUpvoted) upvoterIds.push(userId);
  if (voteType === 'down' && !wasDownvoted) downvoterIds.push(userId);

  const votes = upvoterIds.length - downvoterIds.length;
  const previousScoreContribution = (wasUpvoted ? 1 : 0) - (wasDownvoted ? 1 : 0);
  const newScoreContribution = (upvoterIds.includes(userId) ? 1 : 0) - (downvoterIds.includes(userId) ? 1 : 0);
  const reputationDelta = (newScoreContribution - previousScoreContribution) * 10;

  const [updatedQuestion] = await prisma.$transaction([
    prisma.question.update({ where: { id }, data: { upvoterIds, downvoterIds, votes } }),
    prisma.user.update({
      where: { id: question.authorId },
      data: { reputation: { increment: reputationDelta } },
    }),
  ]);

  res.json({ success: true, data: { votes: updatedQuestion.votes } });
};
```

**Fixed from the original draft:** the previous `voteQuestion` implementation applied a flat `+10`/`-5` reputation change on *every* call, including toggles/removals — so clicking upvote, then un-clicking it, then clicking it again would triple the reputation gain. The version above computes the actual delta between the previous and new vote state, wraps both writes in a `$transaction` so the vote count and reputation can't desync if one write fails, and treats up/down as a true toggle (clicking the same button twice clears your vote).

Apply the same toggle + transaction pattern to `voteAnswer`.

### 5.3 AI service

```typescript
// backend/src/services/aiService.ts
import { Mistral } from '@mistralai/mistralai';

const client = new Mistral({ apiKey: process.env.MISTRAL_API_KEY! });
const MODEL = process.env.MISTRAL_MODEL || 'mistral-small-latest';

function safeParseJSON<T>(raw: string, fallback: T): T {
  try {
    const cleaned = raw.replace(/```json|```/g, '').trim();
    return JSON.parse(cleaned) as T;
  } catch {
    return fallback;
  }
}

export const aiService = {
  async analyzeSentiment(text: string) {
    const response = await client.chat.complete({
      model: MODEL,
      temperature: 0.1,
      messages: [{
        role: 'user',
        content: `Analyze the sentiment of this text and return ONLY JSON: {"sentiment": "positive"|"neutral"|"negative", "score": number (-1 to 1), "confidence": number (0 to 1)}.\n\nText: "${text}"`,
      }],
    });

    const raw = response.choices?.[0]?.message?.content;
    const text_ = typeof raw === 'string' ? raw : '';
    return safeParseJSON(text_, { sentiment: 'neutral', score: 0, confidence: 0 });
  },

  async summarizeThread(question: string, answers: string[]) {
    const answersText = answers.map((a, i) => `Answer ${i + 1}: ${a}`).join('\n');

    const response = await client.chat.complete({
      model: MODEL,
      temperature: 0.3,
      maxTokens: 150,
      messages: [{
        role: 'user',
        content: `Summarize this Q&A thread in under 100 words.\n\nQuestion: ${question}\n${answersText}`,
      }],
    });

    const raw = response.choices?.[0]?.message?.content;
    return typeof raw === 'string' ? raw : 'Summary unavailable.';
  },

  async identifyKnowledgeGaps(questions: { title: string; description: string; tags: string[] }[]) {
    const questionsText = questions
      .map((q) => `Question: ${q.title}\nDescription: ${q.description}\nTags: ${q.tags.join(', ')}`)
      .join('\n---\n');

    const response = await client.chat.complete({
      model: MODEL,
      temperature: 0.2,
      maxTokens: 300,
      messages: [{
        role: 'user',
        content: `Analyze these questions and return ONLY JSON: {"topics": string[], "gaps": string[], "recommendations": string[]}.\n\n${questionsText}`,
      }],
    });

    const raw = response.choices?.[0]?.message?.content;
    const text_ = typeof raw === 'string' ? raw : '';
    return safeParseJSON(text_, { topics: [], gaps: [], recommendations: [] });
  },
};
```

**Fixed from the original draft:**
- The original called `this.client.chat({...})` and read `response.choices[0].message.content` directly as a parseable string. The current `@mistralai/mistralai` SDK exposes chat completions under `client.chat.complete(...)`, and `message.content` can be a string *or* a content-block array depending on response mode — code that assumes it's always a plain string will throw on `JSON.parse`. **Verify the exact method name and response shape against the installed SDK version before relying on this — Copilot should check `node_modules/@mistralai/mistralai`'s type definitions, since the JS/TS client's surface has changed across versions.**
- Every JSON-returning call now goes through `safeParseJSON`, which strips markdown code fences (Mistral sometimes wraps JSON in ` ```json ` blocks despite instructions) and falls back to a safe default instead of throwing and crashing the request.
- The frontend must treat all three AI endpoints as **potentially slow or unavailable**: show a loading skeleton while waiting, and show a "couldn't generate insight right now" empty state on failure — never a blank crash or infinite spinner.

### 5.4 Frontend API client

```typescript
// frontend/lib/api/client.ts
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

async function request(endpoint: string, options: RequestInit = {}) {
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    },
  });

  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'Something went wrong');
  return data;
}

export const apiClient = {
  get: (endpoint: string) => request(endpoint, { method: 'GET' }),
  post: (endpoint: string, body: unknown) => request(endpoint, { method: 'POST', body: JSON.stringify(body) }),
  put: (endpoint: string, body: unknown) => request(endpoint, { method: 'PUT', body: JSON.stringify(body) }),
  delete: (endpoint: string) => request(endpoint, { method: 'DELETE' }),
};
```

---

## 6. Environment Variables

### Frontend (`.env.local`)
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_APP_NAME=LantroKnow
```

### Backend (`.env`)
```env
# Supabase — note these two URLs are DIFFERENT
DATABASE_URL="postgresql://postgres:[password]@db.[project-ref].supabase.co:6543/postgres?pgbouncer=true"
DIRECT_URL="postgresql://postgres:[password]@db.[project-ref].supabase.co:5432/postgres"

# Mistral AI
MISTRAL_API_KEY="your-mistral-api-key"
MISTRAL_MODEL="mistral-small-latest"

# Server
PORT=5000
FRONTEND_URL="http://localhost:3000"
NODE_ENV=development

# --- Added in Phase 5 (Auth) — leave blank until then ---
# JWT_SECRET=
# JWT_EXPIRY=7d
# ADMIN_EMAIL=
# ADMIN_PASSWORD=
```

---

## 7. Features Checklist

**Core (build first, no auth required):**
- [ ] Create questions with title, description, tags
- [ ] List questions with pagination, search, tag filter, sort (recent/votes/views)
- [ ] View single question with its answers
- [ ] Post answers to a question
- [ ] Upvote/downvote questions and answers (toggleable, transactional)
- [ ] Accept an answer (question author only)
- [ ] Responsive layout, loading skeletons, empty states, error states

**AI features:**
- [ ] Sentiment analysis on questions/answers
- [ ] Thread summarization
- [ ] Knowledge-gap identification across questions
- [ ] Graceful fallback UI when an AI call fails or times out

**Admin:**
- [ ] Admin dashboard with usage stats
- [ ] AI insights dashboard (gap analysis, topic clustering)
- [ ] User management (list/promote/deactivate users)

**Auth (build last — Phase 5):**
- [ ] User registration with email/password
- [ ] User login issuing a JWT
- [ ] Role-based access (Employee/Admin) enforced via middleware
- [ ] Replace the dev-stub user with real JWT-derived identity everywhere

**Polish:**
- [ ] Seed script with demo users/questions/answers for local development
- [ ] Toast notifications for all mutations
- [ ] Basic API-level tests for voting and AI fallback logic

---

## 8. Build Order for Copilot

Work through these phases **in order**. Each phase should be runnable and clickable before moving to the next — don't let auth block earlier phases.

### Phase 1 — Data layer
> "Set up the Prisma schema from §3 against Supabase, using separate `DATABASE_URL` (pooled) and `DIRECT_URL` (direct) connection strings. Write a `prisma/seed.ts` that creates 2 demo users, 5 questions, and a few answers/votes so the app has data to render immediately."

### Phase 2 — Backend core (no auth)
> "Build the Express server and question/answer controllers from §5. For now, read the acting user from a hardcoded dev user (e.g. always use the first seeded user) instead of a JWT — a real `req.user.id` will be wired in during Phase 5. Implement voting with the toggle + transaction pattern shown in §5.2, applied to both questions and answers."

#### 8.1 Dev-stub auth middleware (temporary, replaced in Phase 5)
```typescript
// backend/src/middleware/devUser.ts — DELETE this file once Phase 5 is implemented
import { Request, Response, NextFunction } from 'express';
import prisma from '../lib/prisma';

export const devUser = async (req: Request, _res: Response, next: NextFunction) => {
  const user = await prisma.user.findFirst(); // first seeded user
  req.user = { id: user!.id, name: user!.name, role: user!.role };
  next();
};
```

### Phase 3 — AI integration
> "Implement `aiService.ts` from §5.3 against the installed `@mistralai/mistralai` version — check its type definitions for the exact chat-completion method and response shape first. Wire up `/api/ai` routes for sentiment, summarization, and gap analysis. Every AI response must be wrapped in try/catch with a safe fallback; no AI failure should 500 the request."

### Phase 4 — Frontend
> "Build the Next.js frontend per the folder structure in §2 and the design system in §4 (brand color `#39B1D1`, white surfaces, flat cards — no gradients or neumorphic shadows). Use the dev-stub user from Phase 2 in place of real auth for now. Build: question list with search/filter/sort, question detail with answers, ask-question form, vote buttons, admin dashboard, AI insights dashboard. Include loading skeletons and empty/error states everywhere data is fetched, especially around the AI endpoints."

### Phase 5 — Authentication (last)
> "Add real authentication: `authController.ts` (register/login/me) using `bcryptjs` for password hashing and `jsonwebtoken` for tokens, an `auth.ts` middleware that verifies the JWT and sets `req.user`, and a `roleCheck.ts` middleware for admin-only routes. Delete `devUser.ts` and replace every controller's hardcoded dev user with the real `req.user` set by the new middleware. Add `JWT_SECRET`, `JWT_EXPIRY`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` to `.env`. Build the frontend `AuthContext`, `useAuth` hook, login/register pages, and `ProtectedRoute` wrapper, and wire the API client to attach the stored token to every request."

### Phase 6 — Integration & polish
> "Add toast notifications for all mutations, confirm responsive design on mobile widths, add basic tests for the voting transaction logic and AI fallback paths, and do a final pass replacing any remaining hardcoded/dev values."

---

## 9. Notes & Open Questions

- The original draft's `Mistral` SDK call signature should be treated as **approximate, not authoritative** — confirm against the actual installed package version before writing the AI service, since the SDK's API has changed across releases.
- Reputation scoring (`±10` per vote) is a placeholder; revisit once there's a sense of how reputation should feel in practice (e.g. should accepted answers grant more than a single upvote?).
- `acceptedAnswerId` lives on `Question` but isn't yet enforced to point at an answer belonging to that question — add a check in the "accept answer" controller before going to production.
