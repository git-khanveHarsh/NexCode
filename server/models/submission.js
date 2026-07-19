import mongoose from 'mongoose';

const SubmissionSchema = new mongoose.Schema({
  code: { type: String, required: true },
  language: { type: String, required: true },
  languageId: { type: Number, required: true },
  stdin: { type: String, default: '' },
  stdout: { type: String, default: '' },
  stderr: { type: String, default: '' },
  compileOutput: { type: String, default: '' },
  verdict: { type: String, required: true },
  time: { type: Number, default: 0 }, // saved in seconds
  memory: { type: Number, default: 0 }, // saved in kilobytes
  timestamp: { type: Date, default: Date.now }
});

export default mongoose.model('Submission', SubmissionSchema);