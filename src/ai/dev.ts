import { config } from 'dotenv';
config();

import '@/ai/flows/analyze-feedback-sentiment.ts';
import '@/ai/flows/summarize-long-feedback.ts';
import '@/ai/flows/categorize-feedback.ts';