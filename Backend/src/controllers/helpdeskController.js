import HelpdeskQuestion from '../models/HelpdeskQuestion.js';

// GET /api/helpdesk/questions - Paginated 5 preset questions by role (Student / Alumni)
export const getHelpdeskQuestions = async (req, res) => {
	try {
		const { role = 'student', page = 1, limit = 5 } = req.query;
		const limitNum = parseInt(limit) || 5; // Support custom limit or default to 5
		const pageNum = parseInt(page) || 1;
		const skip = (pageNum - 1) * limitNum;

		// Filter for questions that are either 'common' or match the user's role
		const filter = {
			role: { $in: ['common', role.toLowerCase()] }
		};

		const questions = await HelpdeskQuestion.find(filter)
			.skip(skip)
			.limit(limitNum)
			.lean();

		const totalCount = await HelpdeskQuestion.countDocuments(filter);
		const hasMore = skip + questions.length < totalCount;
		const totalPages = Math.ceil(totalCount / limitNum);

		res.status(200).json({
			success: true,
			questions,
			total: totalCount,
			page: pageNum,
			totalPages,
			hasMore
		});
	} catch (error) {
		console.error('Error getting helpdesk questions:', error.message);
		res.status(500).json({ message: 'Server error' });
	}
};
