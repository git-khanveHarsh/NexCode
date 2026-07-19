import mongoose from 'mongoose';

const FileTabSchema = new mongoose.Schema({
  name: { type: String, required: true },
  code: { type: String, default: '' },
  language: { type: String, required: true },
  languageId: { type: Number, required: true }
});

const SnippetSchema = new mongoose.Schema({
  title: { type: String, required: true, default: 'Untitled Workspace' },
  files: [FileTabSchema], // Array supporting multiple file tabs natively
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null }, // Null means anonymous public shared link
  isShared: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model('Snippet', SnippetSchema);