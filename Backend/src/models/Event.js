import mongoose from 'mongoose';

const hostSchema = new mongoose.Schema({
	id: { type: String, required: true },
	name: { type: String, required: true },
	role: { type: String, default: '' },
	avatar: { type: String, default: null },
});

const speakerSchema = new mongoose.Schema({
	id: { type: String, required: true },
	name: { type: String, required: true },
	role: { type: String, default: '' },
	avatar: { type: String, default: null },
});

const agendaItemSchema = new mongoose.Schema({
	time: { type: String, required: true },
	description: { type: String, required: true },
});

const eventSchema = new mongoose.Schema(
	{
		creatorId: {
			type: String,
			required: true,
			index: true,
		},
		creatorName: {
			type: String,
			required: true,
		},
		title: {
			type: String,
			required: true,
		},
		bannerImage: {
			type: String,
			default: '',
		},
		about: {
			type: String,
			default: '',
		},
		date: {
			type: String, // YYYY-MM-DD format
			required: true,
		},
		time: {
			type: String, // HH:MM AM/PM - HH:MM AM/PM
			required: true,
		},
		mode: {
			type: String,
			enum: ['Online', 'Offline'],
			default: 'Offline',
		},
		location: {
			type: String,
			default: '',
		},
		meetingLink: {
			type: String,
			default: null,
		},
		capacity: {
			type: Number,
			default: 100,
		},
		registeredUsers: {
			type: [String], // Array of user ID who registered
			default: [],
		},
		hosts: {
			type: [hostSchema],
			default: [],
		},
		speakers: {
			type: [speakerSchema],
			default: [],
		},
		status: {
			type: String,
			enum: ['pending', 'approved', 'rejected'],
			default: 'pending',
			index: true,
		},
		rejectionReason: {
			type: String,
			default: '',
		},
		isPosted: {
			type: Boolean,
			default: false,
			index: true,
		},
		isLive: {
			type: Boolean,
			default: false,
			index: true,
		},
		liveAt: {
			type: Date,
			default: null,
		},
		agenda: {
			type: [agendaItemSchema],
			default: [],
		},
	},
	{
		timestamps: true,
	},
);

const Event = mongoose.model('Event', eventSchema);
export default Event;
