import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema(
	{
		userId: {
			type: String,
			required: true,
			index: true,
		},
		senderId: {
			type: String, // userId or 'admin' or 'system'
			default: 'system',
		},
		type: {
			type: String,
			required: true,
			enum: [
				'syncRequest',
				'syncAccepted',
				'postLike',
				'postComment',
				'commentLike',
				'tagged',
				'eventRequest',
				'eventApproved',
				'eventRejected',
				'eventReminder',
				'report',
				'warning',
				'suspend',
				'block',
				'ban',
				'maintenance',
				'postPublished',
			],
		},
		title: {
			type: String,
			default: '',
		},
		message: {
			type: String,
			required: true,
		},
		rejectionReason: {
			type: String,
			default: '',
		},
		relatedId: {
			type: String, // postId, eventId, connection/syncRequest ID
			default: null,
		},
		isRead: {
			type: Boolean,
			default: false,
			index: true,
		},
		handled: {
			type: Boolean,
			default: false,
		},
		handledAction: {
			type: String,
			default: null,
		},
	},
	{
		timestamps: true,
	}
);

const Notification = mongoose.model('Notification', notificationSchema);
export default Notification;
