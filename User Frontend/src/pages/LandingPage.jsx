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
import { useEffect, useLayoutEffect } from "react";

export default function LandingPage() {
	useLayoutEffect(() => {
		const savedPosition = sessionStorage.getItem("scrollPosition");

		if (savedPosition) {
			window.scrollTo(0, Number(savedPosition));

			setTimeout(() => {
				window.scrollTo({
					top: 0,
					behavior: "smooth",
				});
			}, 100);
		}
	}, []);

	useEffect(() => {
		const handleBeforeUnload = () => {
			sessionStorage.setItem("scrollPosition", window.scrollY.toString());
		};

		window.addEventListener("beforeunload", handleBeforeUnload);

		return () => {
			window.removeEventListener("beforeunload", handleBeforeUnload);
		};
	}, []);

	return (
		<>
			<Navbar />
			<main id="main-content" tabIndex={-1}>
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
