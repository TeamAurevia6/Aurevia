import { Quote } from "lucide-react";

const Testimonials = () => {
	const testimonials = [
		{
			text: "The mentorship I received through this platform was instrumental in landing my first job at a top tech firm. My mentor provided insights I couldn't find anywhere else.",
			author: "Sarah Jenkins",
			role: "Class of 2023, Software Engineer",
			image: "https://i.pravatar.cc/150?u=sarah",
		},
		{
			text: "Being able to give back to my alma mater has been incredibly rewarding. The platform makes it easy to connect with students who are truly eager to learn.",
			author: "David Chen",
			role: "Class of 2010, Product Director",
			image: "https://i.pravatar.cc/150?u=david",
		},
		{
			text: "The networking events are top-notch. I've met so many inspiring alumni who have helped me refine my career goals and build a professional network.",
			author: "Marcus Thompson",
			role: "Final Year Student, Finance",
			image: "https://i.pravatar.cc/150?u=marcus",
		},
	];

	return (
		<section className="py-24 bg-[#ddf7f8]">
			<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
				<div className="text-center mb-16">
					<h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-foreground mb-4">
						Success Stories
					</h2>
					<p className="text-lg text-foreground/70 max-w-2xl mx-auto">
						Hear from the students and alumni who are making the
						most of our professional community.
					</p>
				</div>

				<div className="grid md:grid-cols-3 gap-8">
					{testimonials.map((t, index) => (
						<div
							key={index}
							className="group p-8 rounded-2xl shadow-sm border transition-all duration-300 ease-in-out hover:scale-[1.02] hover:bg-sky-300 relative"
						>
							<Quote
								size={48}
								className="text-primary absolute top-5 right-5 opacity-20 transition-opacity duration-300 group-hover:opacity-40"
							/>
							<p className="text-foreground/70 italic mb-8 relative z-10">
								"{t.text}"
							</p>
							<div className="flex items-center gap-4">
								<img
									src={t.image}
									alt={t.author}
									className="w-12 h-12 rounded-full object-cover border-2 border-background"
								/>
								<div>
									<h4 className="font-bold text-foreground">
										{t.author}
									</h4>
									<p className="text-xs text-foreground/40 font-bold uppercase">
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
