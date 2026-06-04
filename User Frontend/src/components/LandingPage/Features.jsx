import { motion } from 'motion/react';
import { FEATURES } from '@/lib/data';
import { Sparkles } from 'lucide-react';

export default function Features() {
	return (
		<section id='features' className='relative bg-gradient-to-t from-cyan-300 to-transparent py-20 lg:py-28'>
			{/* Subtle grid texture */}
			<div className='absolute inset-0 bg-[linear-gradient(to_right,rgba(15,33,55,0.02)_1px,transparent_1px),linear-gradient(to_bottom,rgba(15,33,55,0.02)_1px,transparent_1px)] bg-[size:32px_32px]' />

			<div className='relative mx-auto max-w-7xl px-5 lg:px-8'>
				<SectionHeader />
				<div className='mt-14 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 lg:gap-5'>
					{FEATURES.map((feature, i) => (
						<FeatureCard
							key={feature.title}
							feature={feature}
							index={i}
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
			<span className=' inline-flex rounded-full bg-cyan-300 px-3 py-1 gap-2 items-center font-body text-xl font-semibold uppercase '>
				<Sparkles size={20}/>Features
			</span>
			<h2 className='mt-4 font-display text-3xl font-bold leading-tight text-navy-900 sm:text-4xl text-balance'>
				Everything you need to build meaningful connections
			</h2>
			<p className='mt-4 font-body text-base leading-relaxed text-lg text-pretty'>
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
			className={`group relative overflow-hidden rounded-2xl border bg-gray-50 p-6 transition-all duration-300 hover:scale-103 hover:bg-gradient-to-t from-blue-400/60 to-transparent lg:p-7 ${
				isWide ? 'lg:col-span-2' : 'hover:bg-gradient-to-t from-sky-400/50 to-transparent '
			}`}
		>
			{/* Accent bar */}
			<div
				className={`absolute left-0 top-0 h-full w-1 transition-all duration-300 group-hover:w-1.5 ${
					isWide ? 'bg-blue-900' : 'bg-cyan-500'
				}`}
			/>

			<div className={isWide ? 'flex items-start gap-5' : 'flex items-start gap-4'}>
				<div
					className={`flex size-11 shrink-0 items-center justify-center rounded-lg transition-colors duration-300 ${
						isWide
							? 'bg-blue-200 group-hover:bg-indigo-700'
							: 'bg-cyan-100 group-hover:bg-cyan-500'
					}`}
				>
					<feature.icon
						className={`size-5 ${isWide ? 'text-gold-600' : 'text-navy-600'}`}
						strokeWidth={1.8}
					/>
				</div>

				<div className={isWide ? '' : ''}>
					<h3 className='font-display text-xl font-semibold text-indigo-800'>
						{feature.title}
					</h3>
					<p className='mt-2 font-body text-md leading-relaxed  text-pretty'>
						{feature.description}
					</p>
				</div>
			</div>
		</motion.div>
	);
}
