
export const registerNotificationSocket = (io) => {
  io.on("connection", (socket) => {
    const userId = socket.userId;

    if (!userId) {
      socket.disconnect(true);
      return;
    }

    socket.join(`user:${userId}`);

    console.log(`User ${userId} joined notification room`);

    socket.on("disconnect", () => {
      console.log(`User ${userId} disconnected`);
    });
  });
};