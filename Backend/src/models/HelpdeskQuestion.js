import mongoose from 'mongoose';

const helpdeskQuestionSchema = new mongoose.Schema(
	{
		id: {
			type: String,
			required: true,
			unique: true,
			index: true,
		},
		role: {
			type: String,
			required: true,
			enum: ['common', 'student', 'alumni'],
		},
		question: {
			type: String,
			required: true,
		},
		answer: {
			type: String,
			required: true,
		},
		category: {
			type: String,
			default: 'General',
		},
	},
	{
		timestamps: true,
	}
);

const HelpdeskQuestion = mongoose.model('HelpdeskQuestion', helpdeskQuestionSchema);
export default HelpdeskQuestion;
