import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import { createServer as createViteServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.post('/api/analyst', async (req: Request, res: Response) => {
    try {
      const { question, context } = req.body as {
        question?: string;
        context?: {
          projectName?: string;
          datasetName?: string;
          rows?: number;
          healthScore?: number;
          mode?: string;
          activeGoal?: string;
          activeModel?: string;
          columns?: string[];
        };
      };

      const trimmed = (question || '').trim();
      if (!trimmed) {
        res.status(400).json({ error: 'Please provide an analysis question.' });
        return;
      }

      const ai = getGeminiClient();
      if (!ai) {
        res.status(503).json({
          error:
            'Gemini API key is not configured. Configure GEMINI_API_KEY in Settings > Secrets to enable live AI Analyst responses.',
        });
        return;
      }

      const systemInstruction =
        context?.mode === 'business'
          ? 'You are DataMind AI Analyst, speaking to an executive stakeholder in clear, jargon-free business language. Keep answers concise (2-4 crisp bullet points or 2 short paragraphs), tie insights to revenue impact, retention lift, or recommended actions, and ground every number in the workspace context provided. Never invent tool calls or API keys.'
          : 'You are DataMind AI Analyst, a senior staff data scientist inside an ML pipeline workbench. Give concise, statistically grounded answers (2-4 crisp points) referencing relevant columns, distributions, hypothesis tests, model AUC, and SHAP drivers from the workspace context provided.';

      const contextBlock = [
        `Active Project: ${context?.projectName ?? 'Q4 Revenue Churn'}`,
        `Dataset: ${context?.datasetName ?? 'churn_telemetry_2026.csv'} (${(context?.rows ?? 148606).toLocaleString()} rows)`,
        `Data Health Score: ${context?.healthScore ?? 91}/100`,
        `Analysis Goal: ${context?.activeGoal ?? 'Understand Customers'}`,
        `Active Model: ${context?.activeModel ?? 'XGBoost Classifier (0.941 ROC-AUC, 0.892 F1 Macro, Brier 0.068)'}`,
        `Key Columns: ${(context?.columns ?? ['customer_id', 'monthly_spend', 'tenure_months', 'support_tickets', 'billing_switch_flag', 'plan_tier', 'churn_flag']).join(', ')}`,
        'Known Key Findings: Annual-to-monthly downgrades have HR=3.42 (p=1.9e-10) peaking Nov 18 at 14.8% churn; 3+ support tickets in 30d precede spend contraction by 21 days (r=-0.68); login_velocity_90d reduces churn risk by -34% (SHAP -0.42); $412,800 90-day ARR at risk across 18 priority accounts; protected ARR potential $4.28M.',
      ].join('\n');

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: `Workspace Context:\n${contextBlock}\n\nUser Question: ${trimmed}`,
        system_instruction: systemInstruction,
        store: false,
      });

      const answer = interaction.output_text?.trim();
      if (!answer) {
        res.status(502).json({ error: 'The AI Analyst returned an empty response. Please try again.' });
        return;
      }

      res.json({ answer });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unexpected server error calling Gemini API.';
      const status =
        typeof message === 'string' && message.includes('429')
          ? 429
          : typeof message === 'string' && (message.includes('403') || message.includes('API_KEY'))
            ? 403
            : 500;
      res.status(status).json({ error: message });
    }
  });

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get(/.*/, (_req: Request, res: Response) => {
      const indexPath = path.join(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`DataMind AI Copilot running at http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
