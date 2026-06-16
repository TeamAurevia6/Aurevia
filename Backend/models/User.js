import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
	{
		userId: {
			type: String,
			required: true,
			unique: true,
			index: true,
		},
		name: {
			type: String,
			required: true,
		},
		email: {
			type: String,
			required: true,
			unique: true,
			index: true,
		},
		role: {
			type: String,
			required: true,
			enum: ['student', 'alumni', 'admin'],
		},
		batch: {
			type: String,
			default: '',
		},
		hasAcceptedTerms: {
			type: Boolean,
			default: false,
		},
		firstLoginAt: {
			type: Date,
			default: null,
		},
		password: {
			type: String, // Hashed password, only required for role: 'admin'
			default: null,
		},
	},
	{
		timestamps: true,
	}
);

const User = mongoose.model('User', userSchema);
export default User;
