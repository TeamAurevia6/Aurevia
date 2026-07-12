import mongoose from 'mongoose';

const experienceSchema = new mongoose.Schema({
	role: { type: String, required: true },
	company: { type: String, required: true },
	duration: { type: String, default: '' },
	description: { type: String, default: '' },
});

const featuredItemSchema = new mongoose.Schema({
	title: { type: String, required: true },
	type: { type: String, default: 'post' }, // post, link, project
	link: { type: String, default: '' },
	image: { type: String, default: '' },
	description: { type: String, default: '' },
	url: { type: String, default: '' },
	attachmentName: { type: String, default: '' },
	attachmentData: { type: String, default: '' },
	linkText: { type: String, default: '' },
});

const userSchema = new mongoose.Schema(
	{
		userId: {
			type: String,
			required: true,
			unique: true,
			index: true,
		},
		uniqueId: {
			type: String,
			required: true,
			unique: true,
			index: true,
		},
		role: {
			type: String,
			required: true,
			enum: ['student', 'alumni'],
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
		password: {
			type: String,
			required: true,
		},
		profileImage: {
			type: String,
			default: null,
		},
		coverImage: {
			type: String,
			default: null,
		},
		bio: {
			type: String,
			default: '',
		},
		designation: {
			type: String,
			default: '',
		},
		aboutMe: {
			type: String,
			default: '',
		},
		department: {
			type: String,
			default: '',
		},
		batch: {
			type: String,
			default: '',
		},
		company: {
			type: String,
			default: '',
		},
		location: {
			type: String,
			default: '',
		},
		skills: {
			type: [String],
			default: [],
		},
		connections: {
			type: [String], // Array of userId
			default: [],
		},
		blockedUsers: {
			type: [String], // Array of userId blocked by this user
			default: [],
		},
		experiences: {
			type: [experienceSchema],
			default: [],
		},
		features: {
			type: [featuredItemSchema],
			default: [],
		},
		isOnline: {
			type: Boolean,
			default: false,
		},
		status: {
			type: String,
			enum: [
				'active',
				'warning',
				'suspended',
				'blocked',
				'banned',
				'deleted',
			],
			default: 'active',
		},
		warningCount: {
			type: Number,
			default: 0,
		},
		suspendedUntil: {
			type: Date,
			default: null,
		},
		blockedUntil: {
			type: Date,
			default: null,
		},
		firstLoginAt: {
			type: Date,
			default: null,
		},
		hasAcceptedTerms: {
			type: Boolean,
			default: false,
		},
	},
	{
		timestamps: true,
	},
);

const User = mongoose.model('User', userSchema);
export default User;
