import mongoose from 'mongoose';

const tokenBlacklistSchema = new mongoose.Schema(
	{
		token: {
			type: String,
			required: true,
			index: true,
		},
		jti: {
			type: String,
			default: '',
			index: true,
		},
		expiresAt: {
			type: Date,
			required: true,
		},
		reason: {
			type: String,
			default: 'logout',
		},
	},
	{
		timestamps: true,
	},
);

// TTL index to automatically delete expired tokens
tokenBlacklistSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

const TokenBlacklist = mongoose.model('TokenBlacklist', tokenBlacklistSchema);
export default TokenBlacklist;
