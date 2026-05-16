const httpStatus = require('http-status');
const Conversation = require('./conversation.model');
const Message = require('./message.model');
const ApiError = require('../../utils/ApiError');
const catchAsync = require('../../utils/catchAsync');
const { paginate } = require('../../utils/queryFeatures');

const listConversations = catchAsync(async (req, res) => {
  const filter = { participants: req.user._id };
  const result = await paginate(
    Conversation.find(filter)
      .populate('participants', 'name role avatar')
      .populate('lastMessage')
      .sort('-updatedAt'),
    Conversation.countDocuments(filter),
    req.query,
  );
  res.json({ success: true, data: result });
});

const getMessages = catchAsync(async (req, res) => {
  const conversation = await Conversation.findOne({ _id: req.params.conversationId, participants: req.user._id });
  if (!conversation) throw new ApiError(httpStatus.NOT_FOUND, 'Conversation not found');

  const result = await paginate(
    Message.find({ conversation: conversation._id }).populate('sender', 'name role avatar').sort('-createdAt'),
    Message.countDocuments({ conversation: conversation._id }),
    req.query,
  );
  res.json({ success: true, data: result });
});

module.exports = { listConversations, getMessages };
