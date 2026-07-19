import express from 'express';
import axios from 'axios';
import Submission from '../models/Submission.js';

const router = express.Router();

// Define execution tracking helper maps
const judgeHeaders = () => ({
  'content-type': 'application/json',
  'x-rapidapi-key': process.env.RAPIDAPI_KEY,
  'x-rapidapi-host': process.env.RAPIDAPI_HOST
});

// GET execution tracking history route
router.get('/history', async (req, res) => {
  try {
    const records = await Submission.find().sort({ timestamp: -1 }).limit(20);
    res.json(records);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch submission history metadata records.' });
  }
});

// POST primary synchronous block and asynchronous polling fallback route
router.post('/run', async (req, res) => {
  const { code, language, languageId, stdin } = req.body;

  if (!code || !languageId) {
    return res.status(400).json({ error: 'Missing core criteria parameters: code and languageId are mandatory.' });
  }

  try {
    // Stage 1: Disseminate compilation packet targeting async submission queues
    const submissionConfig = {
      method: 'POST',
      url: `${process.env.JUDGE0_API_URL}/submissions`,
      params: { base64_encoded: 'true', wait: 'false' },
      headers: judgeHeaders(),
      data: {
        source_code: Buffer.from(code).toString('base64'),
        language_id: languageId,
        stdin: Buffer.from(stdin || '').toString('base64')
      }
    };

    const initiationRes = await axios.request(submissionConfig);
    const { token } = initiationRes.data;

    // Stage 2: Establish tracking hooks loop monitoring state status changes
    let targetResult = null;
    const trackingLimit = 10;
    let cyclesEvaluated = 0;

    while (cyclesEvaluated < trackingLimit) {
      const checkConfig = {
        method: 'GET',
        url: `${process.env.JUDGE0_API_URL}/submissions/${token}`,
        params: { base64_encoded: 'true', fields: '*' },
        headers: judgeHeaders()
      };

      const verificationRes = await axios.request(checkConfig);
      const data = verificationRes.data;
      const statusId = data.status?.id;

      // Status codes: 1 -> In Queue, 2 -> Processing
      if (statusId === 1 || statusId === 2) {
        await new Promise(resolve => setTimeout(resolve, 1500));
        cyclesEvaluated++;
      } else {
        targetResult = data;
        break;
      }
    }

    if (!targetResult) {
      return res.status(408).json({ error: 'Cloud compiler evaluation runtime interval threshold exceeded.' });
    }

    // Decode returned criteria vectors cleanly
    const decodeBase64 = (str) => str ? Buffer.from(str, 'base64').toString('utf-8') : '';
    
    const stdout = decodeBase64(targetResult.stdout);
    const stderr = decodeBase64(targetResult.stderr);
    const compileOutput = decodeBase64(targetResult.compile_output);
    const verdict = targetResult.status?.description || 'Unknown Status';

    // Store log payload into database collection metrics
    const persistencePayload = new Submission({
      code,
      language,
      languageId,
      stdin,
      stdout,
      stderr,
      compileOutput,
      verdict,
      time: targetResult.time ? parseFloat(targetResult.time) : 0,
      memory: targetResult.memory ? parseFloat(targetResult.memory) : 0
    });

    await persistencePayload.save();
    return res.json(persistencePayload);

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.response?.data?.message || 'Internal pipeline compilation processing error.' });
  }
});

export default router;