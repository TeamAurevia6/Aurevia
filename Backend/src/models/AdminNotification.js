import mongoose from 'mongoose';

const adminNotificationSchema = new mongoose.Schema(
	{
		type: {
			type: String,
			required: true,
			enum: ['eventApproval', 'eventApprovalRequest', 'postReport', 'profileReport', 'commentReport'],
		},
		isRead: {
			type: Boolean,
			default: false,
		},
		actionTaken: {
			type: Boolean,
			default: false,
		},
		sender: {
			id: String,
			name: String,
			avatar: String,
			role: String,
		},
		targetUser: {
			id: String,
			name: String,
			avatar: String,
			role: String,
			email: String,
			department: String,
			batch: String,
		},
		targetPost: {
			id: String,
			content: String,
			images: [String],
			commentsCount: Number,
			createdAt: Date,
			user: {
				name: String,
			},
		},
		targetComment: {
			id: String,
			content: String,
			createdAt: Date,
		},
		reason: {
			type: String,
		},
		preview: {
			type: String,
		},
		eventData: {
			id: String,
			title: String,
			creatorName: String,
			creatorId: String,
			date: String,
			time: String,
			bannerImage: String,
			about: String,
			mode: String,
			meetingLink: String,
			location: String,
			capacity: Number,
		},
	},
	{
		timestamps: true,
	}
);

const AdminNotification = mongoose.model('AdminNotification', adminNotificationSchema);
export default AdminNotification;
