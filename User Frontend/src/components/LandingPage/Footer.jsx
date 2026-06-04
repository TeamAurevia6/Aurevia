import { Link } from 'react-router-dom';
import {
	Mail,
	Phone,
	MapPin,
} from 'lucide-react';

export default function Footer() {
	return (
		<footer className='bg-white border-t pt-20 pb-8'>
			<div className='container mx-auto px-4 md:px-6'>
				<div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16'>
					{/* Brand */}
					<div className='space-y-6'>
						<Link to='/' className='flex items-center gap-2'>
							<div className="flex items-center gap-2 cursor-pointer">
					<img
						src="/Icon.png"
						alt="Aurevia Logo"
						className="h-20 w-auto"
					/>
					<img
						src="/Name.png"
						alt="Aurevia Logo"
						className="h-10 w-auto"
					/>
				</div>
						</Link>

						<p className='text-gray-500 text-sm leading-relaxed max-w-xs'>
							An institutional platform dedicated to bridging the gap
							between students and alumni. Fostering a community of
							growth, mentorship, and professional success through
							digital excellence.
						</p>

					</div> 

					{/* Quick Links */}
					<div>
						<h4 className='font-bold text-lg mb-6'>Quick Links</h4>

						<ul className='space-y-4 text-sm text-gray-500'>
							<li>
								<a
									href='#home'
									className='hover:text-gray-700 transition-colors flex items-center gap-2'
								>
									Home
								</a>
							</li>

							<li>
								<a
									href='#features'
									className='hover:text-gray-700 transition-colors flex items-center gap-2'
								>
									Features
								</a>
							</li>

							<li>
								<a
									href='#about'
									className='hover:text-gray-700 transition-colors'
								>
									About Us
								</a>
							</li>

							<li>
								<a
									href='#mentorship'
									className='hover:text-gray-700 transition-colors'
								>
									Mentorship
								</a>
							</li>

							<li>
								<a
									href='#faq'
									className='hover:text-gray-700 transition-colors font-bold'
								>
									FAQ
								</a>
							</li>
						</ul>
					</div>

					{/* Support */}
					<div>
						<h4 className='font-bold text-lg mb-6'>
							Support & Policy
						</h4>

						<ul className='space-y-4 text-sm text-gray-500'>
							<li>
								<a
									href='#'
									className='hover:text-primary transition-colors'
								>
									Help Center
								</a>
							</li>

							<li>
								<a
									href='#'
									className='hover:text-primary transition-colors'
								>
									Privacy Policy
								</a>
							</li>

							<li>
								<a
									href='#'
									className='hover:text-primary transition-colors'
								>
									Terms of Service
								</a>
							</li>

							<li>
								<a
									href='#'
									className='hover:text-primary transition-colors'
								>
									Moderation Guidelines
								</a>
							</li>

							<li>
								<a
									href='#'
									className='hover:text-primary transition-colors text-emerald-600 font-bold'
								>
									Platform Status: Active
								</a>
							</li>

							<li>
								<a
									href='#'
									className='hover:text-primary transition-colors'
								>
									Report a Bug
								</a>
							</li>
						</ul>
					</div>

					{/* Contact */}
					<div>
						<h4 className='font-bold text-lg mb-6'>
							Contact Institutional
						</h4>

						<ul className='space-y-4 text-sm text-gray-500'>
							<li className='flex items-start gap-3'>
								<MapPin className='h-5 w-5 text-primary shrink-0 mt-0.5' />
								<span>
									Supreme Knowledge Foundation
									<br />
									Center for Career Excellence
									<br />
									Mankundu, 712139
								</span>
							</li>

							<li className='flex items-center gap-3'>
								<Mail className='h-5 w-5 text-primary' />
								aurevia.team06@gmail.com
							</li>

							<li className='flex items-center gap-3'>
								<Phone className='h-5 w-5 text-primary' />
								+91 9128377650
							</li>
						</ul>
					</div>
				</div>

				{/* Bottom Footer */}
				<div className='pt-8 border-t flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-muted-foreground'>
					<p>
						© {new Date().getFullYear()} AlumniConnect Institutional
						Platform. All rights reserved.
					</p>

					<div className='flex gap-6 text-xs font-bold uppercase tracking-widest'>
						<a href='#' className='hover:text-primary'>
							Legal
						</a>

						<a href='#' className='hover:text-primary'>
							Ethics
						</a>

						<a href='#' className='hover:text-primary'>
							Sitemap
						</a>
					</div>
				</div>
			</div>
		</footer>
	);
}