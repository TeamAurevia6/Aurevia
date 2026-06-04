import Navbar from '@/components/LandingPage/Navbar';
import Hero from '@/components/LandingPage/Hero';
import Features from '@/components/LandingPage/Features';
import HowItWorks from '@/components/LandingPage/HowItWorks';
import About from '@/components/LandingPage/About';
import Mentorship from '@/components/LandingPage/Mentorship';
import Testimonials from '@/components/LandingPage/Testimonials';
import FAQ from '@/components/LandingPage/FAQ';
import CTA from '@/components/LandingPage/CTA';
import Footer from '@/components/LandingPage/Footer';

export default function LandingPage() {
	return (
		<>
			<Navbar />
			<main id='main-content' tabIndex={-1}>
				<Hero />
				<Features />
				<HowItWorks />
				<About />
				<Mentorship />
				<Testimonials />
				<FAQ />
				<CTA />
			</main>
			<Footer />
		</>
	);
}
