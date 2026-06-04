import { Target, Heart } from "lucide-react";
import { FaGithub, FaLinkedin } from "react-icons/fa";
import AOS from "aos";
import "aos/dist/aos.css";
import { useEffect } from "react";

const teamMembers = [
  {
    name: "Aneek Hazra",
    role: "UI/UX & Frontend Developer",
    avatar: "/assets/Aneek.jpeg",

    github: "https://github.com/Itsme-Aneek",
    linkedin: "https://www.linkedin.com/in/aneek-hazra-6630b6261/",
  },

  {
    name: "Debapriya Dey",
    role: "Product Manager & QA lead",
    avatar: "/assets/Debapriya.jpeg",

    github: "https://github.com/Itsme-Debapriya",
    linkedin: "https://www.linkedin.com/in/debapriya-dey-4012a62b5/",
  },

  {
    name: "Soumi Ray",
    role: "Project Lead & Full-Stack Architect",
    avatar:
      "/assets/Soumi.jpeg",
    github: "https://github.com/Soumi-Code",
    linkedin: "https://www.linkedin.com/in/soumi-ray-aa82b031a/",
  },
  {
    name: "Swarnab Saha",
    role: "Backend & Data Engineer",
    avatar: "/assets/Swarnab.jpeg",
    github: "https://github.com/Swarnab-Code",
    linkedin: "https://www.linkedin.com/in/swarnab-saha-80751925a/",
  },

  {
    name: "Arpita Gupta",
    role: "DevOps & Integration Specialist",
    avatar: "/assets/Arpita.jpeg",

    github: "https://github.com/Arpita-Creative-Gupta",
    linkedin: "https://www.linkedin.com/in/arpita-gupta-63b56727b/",
  },
];

const About = () => {
  useEffect(() => {
    AOS.init({
      duration: 700,
      once: true,
    });
  }, []);

  return (
    <section id="about" className="py-24 bg-[#ddf7f8]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Institutional Mission */}
        <div className="grid lg:grid-cols-2 gap-16 items-center mb-24">
          <div
            data-aos="zoom-in"
            className="bg-white p-4 rounded-3xl shadow-2xl relative"
          >
            <img
              src="./AboutUs.jpg"
              alt=""
              className="rounded-2xl w-full h-auto object-cover"
            />
          </div>
          <div className="relative">
            <div
              className="relative z-10"
              data-aos="fade-left"
              data-aos-duration="1000"
            >
              <h2 className="text-3xl md:text-5xl font-bold text-[#021263] mb-6">
                Bridging the Gap
                <br />
                <span className="block text-[#021ea9] my-2">Between</span>
                Education and Career
              </h2>
              <p className="text-lg text-[#000000] opacity-70 mb-8 leading-relaxed">
                Alumni-Student Connect was founded on the belief that the
                collective wisdom of our alumni is our institution's greatest
                asset.
              </p>

              <div className="space-y-6">
                <div className="flex gap-4">
                  <div className="w-12 h-12 rounded-xl bg-[#36e3cc] flex items-center justify-center shrink-0 text-white">
                    <Target size={24} />
                  </div>
                  <div>
                    <h4 className="text-lg font-bold text-[#000000] mb-1">
                      Our Mission
                    </h4>
                    <p className="text-[#000000] opacity-80">
                      Providing students with the tools and networks they need
                      to navigate their careers.
                    </p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="w-12 h-12 rounded-xl bg-[#36e3cc] flex items-center justify-center shrink-0 text-white">
                    <Heart size={24} />
                  </div>
                  <div>
                    <h4 className="text-lg font-bold text-[#000000] mb-1">
                      Our Values
                    </h4>
                    <p className="text-[#000000] opacity-80">
                      Fostering a lifelong sense of belonging and mutual
                      support.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* <div className="grid grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-2xl shadow-[0_4px_6px_-1px_rgba(0,0,0,0.05)] border border-[#01a179] border-opacity-20">
              <p className="text-4xl font-extrabold text-[#018897] mb-2">
                15k+
              </p>
              <p className="text-[#012b39] font-bold">Active Students</p>
            </div>
            <div className="bg-white p-6 rounded-2xl shadow-[0_4px_6px_-1px_rgba(0,0,0,0.05)] border border-[#01a179] border-opacity-20">
              <p className="text-4xl font-extrabold text-[#012b39] mb-2">8k+</p>
              <p className="text-[#018897] font-bold">Verified Alumni</p>
            </div>
            <div className="bg-white p-6 rounded-2xl shadow-[0_4px_6px_-1px_rgba(0,0,0,0.05)] border border-[#01a179] border-opacity-20">
              <p className="text-4xl font-extrabold text-[#012b39] mb-2">
                120+
              </p>
              <p className="text-[#018897] font-bold">Partner Companies</p>
            </div>
            <div className="bg-white p-6 rounded-2xl shadow-[0_4px_6px_-1px_rgba(0,0,0,0.05)] border border-[#01a179] border-opacity-20">
              <p className="text-4xl font-extrabold text-[#018897] mb-2">
                500+
              </p>
              <p className="text-[#012b39] font-bold">Annual Events</p>
            </div>
          </div> */}
        </div>

        {/* Divider */}
        <div className="border-t-2 border-[#011780]/20 mb-20"></div>

        {/* Creators Section */}
        <div>
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-bold text-[#00076b] mb-4 text-center">
              Meet the Creators
            </h2>
            <p className="text-base text-[#00076b]text-[#A0522D] opacity-70 max-w-xl mx-auto font-medium text-center">
              The passionate development team behind Alumni-Student Connect.
            </p>
          </div>

          {/* Centered responsive flex layout for 5 team cards */}
          <div className="flex flex-wrap justify-center gap-8">
            {teamMembers.map((member, i) => (
              <div
                key={i}
                className="w-full sm:w-[calc(50%-1rem)] lg:w-[calc(33.33%-1.5rem)] max-w-sm bg-white rounded-[32px] border border-transparent hover:border-[#002f5e] p-8 shadow-sm hover:-translate-y-2 hover:shadow-[0_0_30px_rgba(2,30,169,0.5)] transition-all duration-300 flex flex-col items-center text-center"
              >
                <div className="relative mb-6">
                  <img
                    src={member.avatar}
                    alt={member.name}
                    className="w-28 h-28 rounded-full object-cover border-4 border-[#FDFBF7] shadow-md"
                  />
                  <div className="absolute -bottom-1 -right-1 w-8 h-8 bg-[#021ea9] text-white rounded-full flex items-center justify-center font-bold text-sm shadow-sm">
                    {i + 1}
                  </div>
                </div>

                <h3 className="text-xl font-bold text-[#3E1F0F] mb-1">
                  {member.name}
                </h3>

                <span className="text-xs font-extrabold text-[#07004f] uppercase tracking-wider mb-4 bg-[#d2eff0] px-3 py-1 rounded-full border border-[#32e7f4]">
                  {member.role}
                </span>

                <div className="flex gap-4 mt-auto">
                  <a
                    href={member.github}
                    target="_blank"
                    rel="noreferrer"
                    className="w-10 h-10 rounded-full bg-[#c3f4e9] text-[#011780] flex items-center justify-center hover:bg-[#011780] hover:text-white transition-all shadow-sm"
                  >
                    <FaGithub size={18} />{" "}
                  </a>
                  <a
                    href={member.linkedin}
                    target="_blank"
                    rel="noreferrer"
                    className="w-10 h-10 rounded-full bg-[#c3f4e9] text-[#011780] flex items-center justify-center hover:bg-[#011780] hover:text-white transition-all shadow-sm"
                  >
                    <FaLinkedin size={18} />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;
