const socketManager = (io) => {
  io.on('connection', (socket) => {
    console.log(`🔌 Socket connected: ${socket.id}`);

    // Join personal room for targeted notifications
    socket.on('join', ({ user_id, project_ids }) => {
      if (user_id) {
        socket.join(`user_${user_id}`);
        console.log(`   → User ${user_id} joined room user_${user_id}`);
      }
      // Join all project rooms for real-time task updates
      if (Array.isArray(project_ids)) {
        project_ids.forEach((pid) => {
          socket.join(`project_${pid}`);
        });
      }
    });

    socket.on('leave_project', ({ project_id }) => {
      socket.leave(`project_${project_id}`);
    });

    socket.on('disconnect', () => {
      console.log(`🔌 Socket disconnected: ${socket.id}`);
    });
  });
};

module.exports = socketManager;
