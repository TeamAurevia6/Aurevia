export const errorHandler = (err, req, res, next) => {
	console.error('Unhandled Server Error:', err);
	res.status(err.status || 500).json({
		success: false,
		message: err.message || 'Internal Server Error',
		error: process.env.NODE_ENV === 'development' ? err.stack : undefined,
	});
};
