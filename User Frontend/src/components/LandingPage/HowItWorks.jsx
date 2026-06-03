import { Handshake, LayoutList, UserPlus } from 'lucide-react';
import { motion } from 'motion/react';

const steps = [
	{
		number: '01',
		icon: UserPlus,
		title: 'Login Account',
		description:
			'Login as a student or alumni using your institutional email address. Verification takes less than 2 minutes.',
	},
	{
		number: '02',
		icon: LayoutList,
		title: 'Build Profile',
		description:
			'Add your skills, interests, goals, and professional background so the right mentors can find you.',
	},
	{
		number: '03',
		icon: Handshake,
		title: 'Connect & Grow',
		description:
			'Start connecting, messaging, and growing your network. Attend events, find mentors, and advance your career.',
	},
];

export default function HowItWorks() {
	return (
		<section
			className='py-20 lg:py-28 bg-[#0E1624] relative overflow-hidden'
		>
			{/* Background decoration */}
			<div
				className='absolute inset-0 opacity-10'
				style={{
					backgroundImage:
						'radial-gradient(circle at 20% 50%, oklch(0.52 0.22 272), transparent 50%), radial-gradient(circle at 80% 20%, oklch(0.60 0.20 272), transparent 40%)',
				}}
				aria-hidden='true'
			/>

			<div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10'>
				{/* Header */}
				<motion.div
					className='text-center max-w-2xl mx-auto mb-12'
					initial={{ opacity: 0, y: 24 }}
					whileInView={{ opacity: 1, y: 0 }}
					viewport={{ once: true }}
					transition={{ duration: 0.55 }}
				>
					<span className='inline-block text-xs font-semibold tracking-widest uppercase text-blue-600 mb-3 font-sans'>
						Getting Started
					</span>
					<h2
						id='howitworks-heading'
						className='font-display text-3xl sm:text-4xl lg:text-4xl font-bold text-white tracking-tight leading-[1.15]'
					>
						Get Started in 3 Simple Steps
					</h2>
				</motion.div>

				{/* Steps */}
				<div className='grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-6 relative'>
					{/* Connecting line (desktop only) */}
					<div
						className='hidden md:block absolute top-16 left-1/6 right-1/6 h-px'
						style={{
							background:
								'linear-gradient(90deg, transparent, oklch(0.52 0.22 272 / 0.5) 20%, oklch(0.52 0.22 272 / 0.5) 80%, transparent)',
						}}
						aria-hidden='true'
					/>

					{steps.map((step, i) => {
						const Icon = step.icon;
						const ocid = `howItWorks.step.${i + 1}`;
						return (
							<motion.article
								key={step.number}
								data-ocid={ocid}
								className='relative flex flex-col items-center text-center p-8 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm hover:scale-102'
								initial='initial'
								whileHover='hover'
								viewport={{ once: true, margin: '-40px' }}
								transition={{ duration: 0.5, delay: i * 0.12 }}
							>
								{/* Giant number */}
								<motion.div
									className='absolute -top-5 left-1/2 -translate-x-1/2 font-display font-bold text-6xl leading-none select-none pointer-events-none'
									style={{
										color: 'oklch(0.52 0.22 272 / 0.18)',
									}}
									variants={{
										initial: {
											opacity: 0,
											y: 20,
										},
										hover: {
											opacity: 1,
											y: 0,
										},
									}}
									transition={{
										duration: 0.4,
										ease: 'easeOut',
									}}
									aria-hidden='true'
								>
									{step.number}
								</motion.div>

								{/* Icon circle */}
								<div className='relative z-10 w-14 h-14 rounded-2xl bg-blue-600 flex items-center justify-center mb-5 shadow-lg shadow-blue-500/30'>
									<Icon
										size={24}
										className='text-white'
										aria-hidden='true'
									/>
								</div>

								{/* Step number badge */}
								<span className='inline-block text-xs font-bold text-blue-500 font-sans tracking-widest uppercase mb-2'>
									Step {step.number}
								</span>

								<h3 className='font-display text-xl font-bold text-white mb-3'>
									{step.title}
								</h3>
								<p className='text-sm text-white/60 font-sans leading-relaxed'>
									{step.description}
								</p>
							</motion.article>
						);
					})}
				</div>
			</div>
		</section>
	);
}
