import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ArrowRight, Users, GraduationCap } from 'lucide-react';
import 'aos/dist/aos.css';

export default function Hero() {
	return (
		<section id='home' className='relative pt-32 pb-20 overflow-hidden'>
			<div className='container mx-auto px-4 md:px-6'>
				<div className='grid grid-cols-1 lg:grid-cols-2 gap-12 items-center'>
					<div className='space-y-8 max-w-2xl'>
						<div data-aos='fade-right'>
							<div className='inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-200 text-xs font-semibold tracking-wide uppercase'>
								<span className='relative flex h-2 w-2'>
									<span className='animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75'></span>
									<span className='relative inline-flex rounded-full h-2 w-2 bg-green-400'></span>
								</span>
								Building Futures Together
							</div>

							<h1 className='text-5xl md:text-6xl font-extrabold tracking-tight leading-tight'>
								Connecting{' '}
								<span className='text-cyan-500'>Students</span>{' '}
								with{' '}
								<span className='text-blue-900'>Alumni</span>{' '}
								for a Stronger Future
							</h1>

							<p className='text-xl text-cyan-950 leading-relaxed'>
								Unlock personalized mentorship, career guidance,
								and exclusive networking opportunities. Bridging
								the gap between education and industry through
								meaningful connections.
							</p>
						</div>

						<div
							className='flex flex-col sm:flex-row gap-4 pt-4'
							data-aos='fade-up'
						>
							<Link to='/login' state={{ playSplash: true }}>
								<Button
									size='lg'
									className='bg-cyan-400 text-white hover:bg-cyan-500 text-lg px-8 h-14 rounded-full group'
								>
									Get Started
									<ArrowRight className='ml-2 h-5 w-5 transition-transform group-hover:translate-x-1' />
								</Button>
							</Link>

							<Link to='/about'>
								<Button
									size='lg'
									variant='outline'
									className='text-lg px-8 h-14 rounded-full border-2 border-cyan-400 hover:bg-secondary'
								>
									Explore more
								</Button>
							</Link>
						</div>
					</div>

					<div className='relative' data-aos='zoom-in'>
						<div className='absolute -inset-4 bg-cyan-400/50 rounded-3xl blur-3xl -z-10 animate-pulse'></div>

						<div className='bg-white p-4 rounded-3xl shadow-2xl relative'>
							<img
								src='/Hero.jpeg'
								alt='Students and alumni networking'
								className='rounded-2xl w-full h-auto object-cover'
							/>

							{/* Floating Widget 1 */}
							<div className='absolute top-8 -left-8 bg-white p-4 rounded-2xl shadow-xl flex items-center gap-4 animate-bounce-slow'>
								<div className='h-10 w-10 bg-blue-500 rounded-full flex items-center justify-center text-white'>
									<Users className='h-5 w-5' />
								</div>

								<div>
									<p className='text-xs text-blue-500'>
										Active Mentors
									</p>
									<p className='text-sm font-bold'>
										1,248 Verified
									</p>
								</div>
							</div>

							{/* Floating Widget 2 */}
							<div className='absolute bottom-12 -right-8 bg-white p-4 rounded-2xl shadow-xl flex items-center gap-4 animate-bounce-slow-reverse'>
								<div className='h-10 w-10 bg-cyan-500 rounded-full flex items-center justify-center text-white'>
									<GraduationCap className='h-5 w-5' />
								</div>

								<div>
									<p className='text-xs text-cyan-500'>
										Success Stories
									</p>
									<p className='text-sm font-bold'>
										New Hires: 850+
									</p>
								</div>
							</div>
						</div>
					</div>
				</div>
			</div>
		</section>
	);
}
