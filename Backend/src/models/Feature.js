import mongoose from 'mongoose';

const featureSchema = new mongoose.Schema(
	{
		userId: {
			type: String,
			required: true,
			index: true,
		},
		title: {
			type: String,
			required: true,
		},
		type: {
			type: String,
			enum: ['post', 'link', 'project'],
			default: 'post',
		},
		link: {
			type: String,
			default: '',
		},
		image: {
			type: String,
			default: '',
		},
		description: {
			type: String,
			default: '',
		},
	},
	{
		timestamps: true,
	}
);

const Feature = mongoose.model('Feature', featureSchema);
export default Feature;
