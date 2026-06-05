import { Quote } from 'lucide-react';

const testimonials = [
	{
		text: 'Connecting with alumni through this platform gave me valuable career guidance and industry insights. Their experiences helped me make informed decisions about my future.',
		author: 'John Wick',
		role: 'Class of 2023, Software Engineer',
		image: 'https://i.pravatar.cc/400?img=12',
	},
	{
		text: 'This platform provides an excellent way to stay connected with students and support their professional growth. Sharing my experiences and mentoring aspiring engineers has been truly fulfilling.',
		author: 'Alex Johnson',
		role: 'Class of 2020, Software Tester',
		image: 'https://i.pravatar.cc/400?img=14',
	},
	{
		text: 'The alumni interactions and networking events helped me understand different career paths and build meaningful professional connections before graduation.',
		author: 'Sarah Smith',
		role: 'Final Year Student, CSE',
		image: 'https://i.pravatar.cc/400?img=16',
	},
];

const Testimonials = () => {
	return (
		<section className='py-24 bg-[#ddf7f8]'>
			<div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8'>
				<div className='text-center mb-16'>
					<h2 className='text-3xl sm:text-4xl md:text-5xl font-bold text-foreground mb-4'>
						Success Stories
					</h2>

					<p className='text-lg text-foreground/70 max-w-2xl mx-auto'>
						Hear from the students and alumni who are making the
						most of our professional community.
					</p>
				</div>

				<div className='grid md:grid-cols-3 gap-8'>
					{testimonials.map((t) => (
						<div
							key={t.author}
							className='flex flex-col justify-between group p-8 rounded-2xl shadow-sm border transition-all duration-300 ease-in-out hover:scale-[1.02] hover:bg-sky-300 relative'
						>
							<Quote
								size={48}
								className='text-gray-500 absolute top-5 right-5 opacity-20 transition-opacity duration-300 group-hover:opacity-40'
							/>

							<p className='text-foreground/70 italic mb-8 relative z-10'>
								"{t.text}"
							</p>

							<div className='flex items-center gap-4'>
								<img
									src={t.image}
									alt={t.author}
									className='w-12 h-12 rounded-full object-cover border-2 border-background'
								/>

								<div>
									<h4 className='font-bold text-foreground'>
										{t.author}
									</h4>

									<p className='text-xs text-foreground/40 font-bold uppercase'>
										{t.role}
									</p>
								</div>
							</div>
						</div>
					))}
				</div>
			</div>
		</section>
	);
};

export default Testimonials;
