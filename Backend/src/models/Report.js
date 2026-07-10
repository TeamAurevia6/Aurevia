import mongoose from 'mongoose';

const reportSchema = new mongoose.Schema(
	{
		reporterId: {
			type: String,
			required: true,
			index: true,
		},
		targetType: {
			type: String,
			required: true,
			enum: ['post', 'comment', 'user'],
		},
		targetId: {
			type: String,
			required: true,
			index: true,
		},
		reason: {
			type: String,
			required: true,
		},
		status: {
			type: String,
			enum: ['pending', 'resolved'],
			default: 'pending',
		},
	},
	{
		timestamps: true,
	}
);

const Report = mongoose.model('Report', reportSchema);
export default Report;
