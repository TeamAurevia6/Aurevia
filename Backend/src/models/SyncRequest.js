import mongoose from 'mongoose';

const syncRequestSchema = new mongoose.Schema(
	{
		senderId: {
			type: String,
			required: true,
			index: true,
		},
		receiverId: {
			type: String,
			required: true,
			index: true,
		},
		status: {
			type: String,
			enum: ['pending', 'accepted', 'rejected'],
			default: 'pending',
		},
	},
	{
		timestamps: true,
	}
);

// Compound index to ensure uniqueness of active request states
syncRequestSchema.index({ senderId: 1, receiverId: 1 }, { unique: true });

const SyncRequest = mongoose.model('SyncRequest', syncRequestSchema);
export default SyncRequest;
