import mongoose from 'mongoose';

const chatSchema = new mongoose.Schema(
	{
		participants: {
			type: [String], // Array of user IDs
			required: true,
			index: true,
		},
		mutedBy: {
			type: [String], // Array of user IDs who muted this conversation
			default: [],
		},
	},
	{
		timestamps: true,
	}
);

const Chat = mongoose.model('Chat', chatSchema);
export default Chat;
