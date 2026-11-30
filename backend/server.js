const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB Connection String
// Uses 127.0.0.1 and port 27018 (host mapped port) with directConnection=true
const MONGO_URI =
  process.env.MONGO_URI ||
  'mongodb://delta_admin:DeltaStrongPass%239824@127.0.0.1:27018/docker?authSource=admin&directConnection=true';

// Mongoose Connection Configuration (Skip in test environment)
if (process.env.NODE_ENV !== 'test') {
  mongoose
    .connect(MONGO_URI, {
      serverSelectionTimeoutMS: 5000,
    })
    .then(() => console.log('✅ Connected to MongoDB successfully'))
    .catch((err) => console.error('❌ MongoDB connection error:', err.message));
}

// Todo Schema & Model with ID mapping for frontend compatibility
const todoSchema = new mongoose.Schema(
  {
    text: {
      type: String,
      required: [true, 'Todo text is required'],
      trim: true,
    },
    completed: {
      type: Boolean,
      default: false,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    toJSON: {
      virtuals: true,
      transform: (doc, ret) => {
        ret.id = ret._id.toString();
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
    toObject: {
      virtuals: true,
      transform: (doc, ret) => {
        ret.id = ret._id.toString();
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

const Todo = mongoose.model('Todo', todoSchema);

// Helper middleware to validate MongoDB ObjectId
const validateObjectId = (req, res, next) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ success: false, message: 'Invalid Todo ID format' });
  }
  next();
};

// ── Routes ──────────────────────────────────────────

// 1. Health check
app.get('/api/health', (req, res) => {
  const isConnected = mongoose.connection.readyState === 1;
  res.json({
    status: isConnected ? 'ok' : 'degraded',
    database: isConnected ? 'connected' : 'disconnected',
    message: isConnected ? 'Todo API is running 🚀' : 'Database disconnected',
    timestamp: new Date().toISOString(),
  });
});

// 2. GET all todos
app.get('/api/todos', async (req, res) => {
  try {
    const todos = await Todo.find().sort({ createdAt: -1 });
    res.json({ success: true, data: todos, count: todos.length });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// 3. POST a new todo
app.post('/api/todos', async (req, res) => {
  try {
    const { text } = req.body;
    if (!text || !text.trim()) {
      return res.status(400).json({ success: false, message: 'Todo text is required' });
    }

    const newTodo = new Todo({
      text: text.trim(),
      completed: false,
    });
    const savedTodo = await newTodo.save();
    res.status(201).json({ success: true, data: savedTodo });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

// 4. DELETE clear completed todos
// (IMPORTANT: Must be declared BEFORE any parameterized /:id route so 'clear' is not matched as an id)
app.delete('/api/todos/clear/completed', async (req, res) => {
  try {
    const result = await Todo.deleteMany({ completed: true });
    res.json({ success: true, message: `Cleared ${result.deletedCount} completed todos` });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// 5. GET single todo by ID
app.get('/api/todos/:id', validateObjectId, async (req, res) => {
  try {
    const todo = await Todo.findById(req.params.id);
    if (!todo) {
      return res.status(404).json({ success: false, message: 'Todo not found' });
    }
    res.json({ success: true, data: todo });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// 6. PUT update todo (toggle or text edit)
app.put('/api/todos/:id', validateObjectId, async (req, res) => {
  try {
    const { text, completed } = req.body;
    const updateData = {};
    if (text !== undefined) updateData.text = text.trim();
    if (completed !== undefined) updateData.completed = completed;

    const updatedTodo = await Todo.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    );
    if (!updatedTodo) {
      return res.status(404).json({ success: false, message: 'Todo not found' });
    }
    res.json({ success: true, data: updatedTodo });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

// 7. DELETE single todo
app.delete('/api/todos/:id', validateObjectId, async (req, res) => {
  try {
    const deletedTodo = await Todo.findByIdAndDelete(req.params.id);
    if (!deletedTodo) {
      return res.status(404).json({ success: false, message: 'Todo not found' });
    }
    res.json({ success: true, data: deletedTodo });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Global Fallback 404 Handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

// Global Error Handler Middleware
app.use((err, req, res, next) => {
  console.error('Unhandled Server Error:', err);
  res.status(500).json({ success: false, message: err.message || 'Internal Server Error' });
});

// Start Server only if not imported by test runner
if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => {
    console.log(`✅ Todo API running at http://localhost:${PORT}`);
  });
}

module.exports = app;
