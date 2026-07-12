import mongoose from 'mongoose';

const replySchema = new mongoose.Schema(
	{
		userId: {
			type: String,
			required: true,
		},
		content: {
			type: String,
			required: true,
		},
		likes: {
			type: [String], // Array of userIds who liked the reply
			default: [],
		},
	},
	{
		timestamps: true,
	}
);

const commentSchema = new mongoose.Schema(
	{
		postId: {
			type: String,
			required: true,
			index: true,
		},
		userId: {
			type: String,
			required: true,
			index: true,
		},
		content: {
			type: String,
			required: true,
		},
		likes: {
			type: [String], // Array of userIds who liked the comment
			default: [],
		},
		isPinned: {
			type: Boolean,
			default: false,
		},
		replies: {
			type: [replySchema],
			default: [],
		},
	},
	{
		timestamps: true,
	}
);

const Comment = mongoose.model('Comment', commentSchema);
export default Comment;
