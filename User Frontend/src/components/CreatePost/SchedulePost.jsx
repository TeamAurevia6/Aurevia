import { Clock, CalendarDays, AlertCircle } from 'lucide-react';

export default function SchedulePost({
	isScheduled,
	scheduledAt,
	onToggle,
	onDateTimeChange,
}) {
	const now = new Date();
	const maxDate = new Date(
		now.getTime() + 24 * 60 * 60 * 1000
	);

	const minDateStr = now
		.toISOString()
		.slice(0, 10);

	const maxDateStr = maxDate
		.toISOString()
		.slice(0, 10);

	const dateValue = scheduledAt
		? new Date(scheduledAt)
			.toISOString()
			.slice(0, 10)
		: '';

	const timeValue = scheduledAt
		? new Date(scheduledAt)
			.toTimeString()
			.slice(0, 5)
		: '';

	const handleDateChange = (e) => {
		const date = e.target.value;

		const time =
			timeValue ||
			now.toTimeString().slice(0, 5);

		onDateTimeChange(
			new Date(`${date}T${time}`).toISOString()
		);
	};

	const handleTimeChange = (e) => {
		const time = e.target.value;

		const date =
			dateValue || minDateStr;

		const selected = new Date(
			`${date}T${time}`
		);

		if (selected > maxDate) {
			return;
		}

		onDateTimeChange(
			selected.toISOString()
		);
	};

	return (
		<div className="overflow-hidden rounded-2xl border border-cyan-100 bg-white shadow-lg shadow-cyan-100/40">
			{/* Gradient Accent */}
			<div className="h-1 w-full bg-gradient-to-r from-[#5B2D91] via-[#4F7DF3] to-[#34D6E8]" />

			<div className="p-5">
				{/* Header */}
				<div className="flex items-center justify-between">
					<div className="flex items-center gap-2">
						<Clock
							className="h-4 w-4 text-cyan-500"
							strokeWidth={1.8}
						/>

						<span className="text-lg font-semibold text-[#5B2D91]">
							Schedule Post
						</span>
					</div>

					{/* Toggle */}
					<button
						type="button"
						role="switch"
						aria-checked={isScheduled}
						onClick={onToggle}
						className={`
              relative h-6 w-11 rounded-full
              transition-all duration-300
              ${isScheduled
								? 'bg-gradient-to-r from-[#5B2D91] via-[#4F7DF3] to-[#34D6E8]'
								: 'bg-cyan-200'
							}
            `}
					>
						<span
							className={`
                absolute top-0.5 left-0.5
                h-5 w-5 rounded-full
                bg-white shadow-md
                transition-transform duration-300
                ${isScheduled
									? 'translate-x-5'
									: 'translate-x-0'
								}
              `}
						/>
					</button>
				</div>

				{/* Scheduling Controls */}
				{isScheduled && (
					<div className="mt-5 space-y-4">
						<div className="flex flex-col gap-3 md:flex-row">
							{/* Date */}
							<div className="flex-1">
								<label className="mb-2 flex items-center gap-1 text-lg font-medium text-cyan-600">
									<CalendarDays
										className="h-3.5 w-3.5"
										strokeWidth={1.8}
									/>
									Date
								</label>

								<input
									type="date"
									value={dateValue}
									min={minDateStr}
									max={maxDateStr}
									onChange={handleDateChange}
									className="
                    h-11
                    w-full
                    rounded-xl
                    border
                    border-cyan-100
                    bg-cyan-50
                    px-3
                    text-lg
                    text-slate-700
                    outline-none
                    transition-all
                    duration-300
                    focus:border-cyan-300
                    focus:bg-cyan-100/40
                    focus:ring-4
                    focus:ring-cyan-100
                  "
								/>
							</div>

							{/* Time */}
							<div className="flex-1">
								<label className="mb-2 flex items-center gap-1 text-lg font-medium text-cyan-600">
									<Clock
										className="h-3.5 w-3.5"
										strokeWidth={1.8}
									/>
									Time
								</label>

								<input
									type="time"
									value={timeValue}
									onChange={handleTimeChange}
									className="
                    h-11
                    w-full
                    rounded-xl
                    border
                    border-cyan-100
                    bg-cyan-50
                    px-3
                    text-lg
                    text-slate-700
                    outline-none
                    transition-all
                    duration-300
                    focus:border-cyan-300
                    focus:bg-cyan-100/40
                    focus:ring-4
                    focus:ring-cyan-100
                  "
								/>
							</div>
						</div>

						{/* Info Box */}
						<div className="flex items-start gap-2 rounded-xl border border-cyan-100 bg-cyan-50 px-4 py-3">
							<AlertCircle
								className="mt-0.5 h-4 w-4 text-cyan-600"
								strokeWidth={2}
							/>

							<p className="text-[16px] leading-relaxed text-cyan-700">
								You can schedule posts up to
								<span className="font-semibold text-[#5B2D91]">
									{' '}
									24 hours
								</span>{' '}
								in advance.
							</p>
						</div>
					</div>
				)}
			</div>
		</div>
	);
}