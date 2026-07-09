import mongoose from 'mongoose';

const activitySchema = new mongoose.Schema(
	{
		userId: {
			type: String,
			required: true,
			index: true,
		},
		action: {
			type: String, // e.g. 'role_conversion', 'warning_issued', 'post_created'
			required: true,
		},
		details: {
			type: mongoose.Schema.Types.Mixed,
			default: {},
		},
	},
	{
		timestamps: true,
	}
);

const Activity = mongoose.model('Activity', activitySchema);
export default Activity;
