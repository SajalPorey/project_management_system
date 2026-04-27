require('dotenv').config();
const express      = require('express');
const http         = require('http');
const { Server }   = require('socket.io');
const cors         = require('cors');
const cookieParser = require('cookie-parser');
const morgan       = require('morgan');

const socketManager = require('./socket/socketManager');

// Routes
const authRoutes    = require('./routes/auth.routes');
const projectRoutes = require('./routes/project.routes');
const taskRoutes    = require('./routes/task.routes');
const attRoutes     = require('./routes/attendance.routes');
const leaveRoutes   = require('./routes/leave.routes');
const payrollRoutes = require('./routes/payroll.routes');
const userRoutes    = require('./routes/user.routes');
const reportRoutes  = require('./routes/report.routes');
const notifRoutes   = require('./routes/notification.routes');
const deptRoutes    = require('./routes/department.routes');
const adminRoutes   = require('./routes/admin.routes');
const clientRoutes  = require('./routes/client.routes');

const app    = express();
const server = http.createServer(app);

// ── Socket.io ──────────────────────────────────────────────
const io = new Server(server, {
  cors: {
    origin: function (origin, callback) {
      if (!origin || origin.startsWith('http://localhost:')) {
        callback(null, true);
      } else {
        callback(new Error('Not allowed by CORS'));
      }
    },
    credentials: true,
  },
});
socketManager(io);
app.set('io', io); // make io accessible in controllers via req.app.get('io')

// ── Middleware ──────────────────────────────────────────────
app.use(cors({
  origin: function (origin, callback) {
    if (!origin || origin.startsWith('http://localhost:')) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(morgan('dev'));

// ── API Routes ──────────────────────────────────────────────
app.use('/api/auth',          authRoutes);
app.use('/api/projects',      projectRoutes);
app.use('/api/tasks',         taskRoutes);
app.use('/api/attendance',    attRoutes);
app.use('/api/leave',         leaveRoutes);
app.use('/api/payroll',       payrollRoutes);
app.use('/api/users',         userRoutes);
app.use('/api/reports',       reportRoutes);
app.use('/api/notifications', notifRoutes);
app.use('/api/departments',   deptRoutes);
app.use('/api/admin',         adminRoutes);
app.use('/api/clients',       clientRoutes);

// ── Health Check ────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ── Global Error Handler ────────────────────────────────────
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal server error',
  });
});

// ── Start ───────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`🌐 Client expected at ${process.env.CLIENT_URL}`);
});
