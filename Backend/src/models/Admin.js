import mongoose from 'mongoose';

const adminSchema = new mongoose.Schema(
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
		password: {
			type: String,
			required: true,
		},
		role: {
			type: String,
			default: 'admin',
		},
		permissions: {
			type: [String],
			default: ['all'],
		},
	},
	{
		timestamps: true,
	}
);

const Admin = mongoose.model('Admin', adminSchema);
export default Admin;
