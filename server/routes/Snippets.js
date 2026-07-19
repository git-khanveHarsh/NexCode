import express from 'express';
import Snippet from '../models/Snippet.js';
import { requireAuth, optionalAuth } from '../middleware/auth.js';

const router = express.Router();

// Save a multi-tab code snippet workspace (Authenticated or Anonymous Share Link creation)
router.post('/save', optionalAuth, async (req, res) => {
  const { title, files } = req.body;
  try {
    const snippet = new Snippet({
      title: title || 'Shared Workspace',
      files,
      userId: req.user ? req.user.id : null
    });
    await snippet.save();
    res.status(201).json(snippet);
  } catch (err) {
    res.status(500).json({ error: 'Failed to persist code workspace configuration.' });
  }
});

// Get all saved snippets belonging exclusively to the logged-in user
router.get('/my-snippets', requireAuth, async (req, res) => {
  try {
    const userSnippets = await Snippet.find({ userId: req.user.id }).sort({ createdAt: -1 });
    res.json(userSnippets);
  } catch (err) {
    res.status(500).json({ error: 'Could not fetch saved snippets registry.' });
  }
});

// Public Endpoint: Fetch any snippet via Share Link ID without authentication
router.get('/shared/:id', async (req, res) => {
  try {
    const snippet = await Snippet.findById(req.params.id);
    if (!snippet) return res.status(404).json({ error: 'Shared workspace code target not found.' });
    res.json(snippet);
  } catch (err) {
    res.status(500).json({ error: 'Error loading shared file collection.' });
  }
});

export default router;