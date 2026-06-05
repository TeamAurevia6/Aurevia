import { motion } from 'motion/react';
import { Sparkles } from 'lucide-react';
import { FEATURES } from '@/lib/data';

export default function Features() {
	return (
		<section
			id='features'
			className='relative bg-linear-to-t from-cyan-300 to-transparent py-20 lg:py-28 scroll-mt-20'
		>
			{/* Feature Structure */}
			<div className='absolute inset-0 bg-[linear-gradient(to_right,rgba(15,33,55,0.02)_1px,transparent_1px),linear-gradient(to_bottom,rgba(15,33,55,0.02)_1px,transparent_1px)] bg-size-[32px_32px]' />

			<div className='relative mx-auto max-w-7xl px-5 lg:px-8'>
				<SectionHeader />

				<div className='mt-14 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 lg:gap-5'>
					{FEATURES.map((feature, index) => (
						<FeatureCard
							key={feature.title}
							feature={feature}
							index={index}
						/>
					))}
				</div>
			</div>
		</section>
	);
}

function SectionHeader() {
	return (
		<motion.div
			initial={{ opacity: 0, y: 20 }}
			whileInView={{ opacity: 1, y: 0 }}
			viewport={{ once: true, margin: '-60px' }}
			transition={{ duration: 0.5 }}
			className='text-center'
		>
			<span className='inline-flex items-center gap-2 rounded-full bg-cyan-300 px-3 py-1 font-body text-xl font-semibold uppercase'>
				<Sparkles size={20} />
				Features
			</span>

			<h2 className='mt-4 font-display text-3xl font-bold leading-tight text-navy-900 sm:text-4xl text-balance'>
				Everything you need to build meaningful connections
			</h2>

			<p className='mt-4 font-body text-lg leading-relaxed text-pretty'>
				A comprehensive suite of tools designed to foster mentorship,
				networking, and professional growth between alumni and students.
			</p>
		</motion.div>
	);
}

function FeatureCard({ feature, index }) {
	const isWide = feature.wide;

	return (
		<motion.div
			initial={{ opacity: 0, y: 24 }}
			whileInView={{ opacity: 1, y: 0 }}
			viewport={{ once: true, margin: '-40px' }}
			transition={{
				delay: index * 0.06,
				duration: 0.45,
				ease: 'easeOut',
			}}
			className={`group relative overflow-hidden rounded-2xl border border-l-0 bg-gray-50 p-6 transition-all duration-300 hover:scale-103 hover:bg-linear-to-t from-blue-400/60 to-transparent lg:p-7 ${
				isWide
					? 'lg:col-span-2'
					: 'hover:bg-linear-to-t from-sky-400/50 to-transparent'
			}`}
		>
			{/* Left Side bar */}
			<div
				className={`absolute left-0 top-0 h-full w-1.5 transition-all duration-300 group-hover:w-2 ${
					isWide ? 'bg-blue-900' : 'bg-cyan-500'
				}`}
			/>

			<div
				className={
					isWide ? 'flex items-start gap-5' : 'flex items-start gap-4'
				}
			>
				{/* Icon */}
				<div
					className={`flex size-11 shrink-0 items-center justify-center rounded-lg transition-colors duration-300 ${
						isWide
							? 'bg-indigo-200 group-hover:bg-indigo-500'
							: 'bg-cyan-100 group-hover:bg-cyan-500'
					}`}
				>
					<feature.icon className={`size-5`} strokeWidth={1.8} />
				</div>

				{/* Content */}
				<div>
					<h3
						className={`font-display text-xl font-semibold ${
							isWide ? 'text-indigo-800' : 'text-cyan-600'
						}`}
					>
						{feature.title}
					</h3>

					<p className='mt-2 font-body text-md leading-relaxed text-pretty'>
						{feature.description}
					</p>
				</div>
			</div>
		</motion.div>
	);
}
