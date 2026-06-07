import { CheckCircle2, Sparkles, Search } from 'lucide-react';
import { Link } from 'react-router-dom';

const benefits = [
	'Connect with experienced alumni',
	'Career guidance and mentorship',
	'Industry insights and opportunities',
	'Professional networking support',
	'Collaborative learning community',
];

const Network = () => {
	return (
		<section
			id='network'
			className='py-24 bg-[#0E1624] overflow-hidden scroll-mt-24'
		>
			<div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8'>
				<div className='grid lg:grid-cols-2 gap-16 items-center'>
					<div className='order-2 lg:order-1'>
						<div className='inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#e1f8f9] bg-opacity-20 text-[#0a4a9e] text-lg font-bold mb-6'>
							<Sparkles size={20} />
							<span>Aurevia Network</span>
						</div>

						<h2 className='text-3xl md:text-4xl font-bold text-[#ffffff] mb-6'>
							Build Meaningful Connections for Career Growth
						</h2>

						<p className='text-lg text-[#ffffff] opacity-70 mb-8 leading-relaxed'>
							Connect with alumni, industry professionals, and
							fellow students through a dedicated platform
							designed to foster mentorship, knowledge sharing,
							career guidance, and lifelong professional
							relationships within the institution's community.
						</p>

						<ul className='space-y-4 mb-10'>
							{benefits.map((benefit) => (
								<li
									key={benefit}
									className='flex items-center gap-3 text-[#ffffff] font-bold'
								>
									<CheckCircle2
										className='text-[#061af0]'
										size={20}
									/>
									{benefit}
								</li>
							))}
						</ul>

						<Link
							to='/login'
							state={{ playSplash: true }}
							className='inline-flex items-center gap-2 bg-[#1e2aac] text-white px-8 py-4 rounded-xl font-bold hover:bg-[#ffffff] hover:text-[#000fb3] transition-all shadow-lg'
						>
							<Search size={20} />
							Explore the Community
						</Link>
					</div>

					<div className='order-1 lg:order-2 z-20'>
						<div className='relative w-full h-[400px] md:h-[500px]'>
							<div className='absolute top-0 left-0 w-[70%] h-[80%] z-10 rounded-3xl overflow-hidden border-4 border-white shadow-xl transition-transform duration-300 hover:scale-[1.02] hover:z-50'>
								<img
									src='https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=800&q=80'
									alt='Students working together'
									className='w-full h-full object-cover'
								/>
							</div>

							<div className='absolute bottom-0 right-0 w-[55%] h-[60%] z-20 rounded-3xl overflow-hidden border-4 border-white shadow-xl transition-transform duration-300 hover:scale-[1.02] hover:z-50'>
								<img
									src='https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&w=600&q=80'
									alt='Network'
									className='w-full h-full object-cover'
								/>
							</div>

							<div className='absolute top-[20%] right-[10%] w-[35%] h-[40%] z-5 rounded-3xl overflow-hidden border-4 border-white shadow-xl transition-transform duration-300 hover:scale-[1.02] hover:z-50'>
								<img
									src='https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=400&q=80'
									alt='Professional guidance'
									className='w-full h-full object-cover'
								/>
							</div>
						</div>
					</div>
				</div>
			</div>
		</section>
	);
};

export default Network;
