const Conversation = require('../modules/chat/conversation.model');
const Message = require('../modules/chat/message.model');

const registerChatSocket = (io, socket) => {
  socket.join(`user:${socket.user.id}`);

  socket.on('conversation:join', async ({ conversationId }, callback) => {
    const conversation = await Conversation.findOne({ _id: conversationId, participants: socket.user._id });
    if (!conversation) return callback?.({ ok: false, message: 'Conversation not found' });
    socket.join(`conversation:${conversationId}`);
    return callback?.({ ok: true });
  });

  socket.on('message:send', async ({ conversationId, body, type = 'text', attachment }, callback) => {
    const conversation = await Conversation.findOne({ _id: conversationId, participants: socket.user._id });
    if (!conversation) return callback?.({ ok: false, message: 'Conversation not found' });

    const message = await Message.create({
      conversation: conversation._id,
      sender: socket.user._id,
      body,
      type,
      attachment,
      readBy: [socket.user._id],
    });

    conversation.lastMessage = message._id;
    await conversation.save();

    const populated = await message.populate('sender', 'name role avatar');
    io.to(`conversation:${conversationId}`).emit('message:new', populated);
    conversation.participants.forEach((participant) => {
      io.to(`user:${participant}`).emit('conversation:updated', { conversationId, lastMessage: populated });
    });
    return callback?.({ ok: true, message: populated });
  });

  socket.on('message:read', async ({ conversationId }, callback) => {
    await Message.updateMany(
      { conversation: conversationId, readBy: { $ne: socket.user._id } },
      { $addToSet: { readBy: socket.user._id } },
    );
    socket.to(`conversation:${conversationId}`).emit('message:read', { conversationId, userId: socket.user.id });
    return callback?.({ ok: true });
  });
};

module.exports = registerChatSocket;
