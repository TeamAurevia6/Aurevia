import { Link } from 'react-router-dom';
import { GraduationCap } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function CTA() {
	return (
		<section className='py-24 bg-cyan-500 text-white overflow-hidden relative'>
			<div
				className='absolute top-0 right-0 p-10 opacity-10'
				aria-hidden='true'
			>
				<GraduationCap className='h-64 w-64' />
			</div>

			<div className='container mx-auto px-4 md:px-6 relative z-10 text-center space-y-8'>
				<h2 className='text-5xl md:text-6xl font-bold tracking-tight'>
					Your alumni network is <br />
					waiting.
					<span className='text-slate-700'>
						{' '}
						Start building <br />
						your future today.
					</span>
				</h2>

				<p className='text-xl text-white max-w-2xl mx-auto'>
					Join the thousands of students and alumni who are already
					building a stronger, better-connected future together.
				</p>

				<div className='pt-4 flex flex-col sm:flex-row justify-center gap-4'>
					<Link to='/login' state={{ playSplash: true }}>
						<Button
							size='lg'
							className='bg-white text-black hover:bg-gray-300 text-lg px-10 h-16 rounded-full font-bold shadow-2xl'
						>
							Get Started Now
						</Button>
					</Link>
				</div>
			</div>
		</section>
	);
}
