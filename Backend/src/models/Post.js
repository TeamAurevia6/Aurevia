import mongoose from 'mongoose';

const postSchema = new mongoose.Schema(
	{
		userId: {
			type: String,
			required: true,
			index: true,
		},
		content: {
			type: String,
			default: '',
		},
		image: {
			type: String,
			default: null,
		},
		images: {
			type: [String],
			default: [],
		},
		video: {
			type: String,
			default: null,
		},
		likes: {
			type: [String], // Array of userId
			default: [],
		},
		visibility: {
			type: String,
			enum: ['public', 'private'],
			default: 'public',
		},
		taggedUsers: {
			type: [String], // Array of userId
			default: [],
		},
		isScheduled: {
			type: Boolean,
			default: false,
		},
		scheduledAt: {
			type: Date,
			default: null,
		},
		isPinned: {
			type: Boolean,
			default: false,
		},
	},
	{
		timestamps: true,
	}
);

// Add text index for search page content matching
postSchema.index({ content: 'text' });

const Post = mongoose.model('Post', postSchema);
export default Post;
