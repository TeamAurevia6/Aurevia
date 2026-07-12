import mongoose from 'mongoose';

const savedPostSchema = new mongoose.Schema(
	{
		userId: {
			type: String,
			required: true,
			index: true,
		},
		postId: {
			type: String,
			required: true,
			index: true,
		},
	},
	{
		timestamps: true,
	}
);

savedPostSchema.index({ userId: 1, postId: 1 }, { unique: true });

const SavedPost = mongoose.model('SavedPost', savedPostSchema);
export default SavedPost;
