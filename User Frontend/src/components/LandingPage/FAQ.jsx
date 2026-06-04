import { useState } from "react";
import { Plus, Minus } from "lucide-react";
const FAQ = () => {
  const [activeIndex, setActiveIndex] = useState();

  const faqs = [
    {
      question: "Who can join the platform?",
      answer:
        "The platform is exclusively for current students and verified alumni of our institution. You must use your institutional email address to register.",
    },
    {
      question: "Is there a cost to use the platform?",
      answer:
        "No, the platform is completely free for both students and alumni as part of our institution's commitment to career development.",
    },
    {
      question: "How does the mentorship matching work?",
      answer:
        "Our smart algorithm suggests mentors based on your field of study, career interests, and goals. You can also manually browse the directory and request a connection.",
    },
    {
      question: "How much time do mentors need to commit?",
      answer:
        "Mentorship is flexible. Some mentors offer one-time coffee chats, while others engage in long-term guidance. You can set your availability in your profile.",
    },
    {
      question: "Are the events open to everyone?",
      answer:
        "Most events are open to all registered users, but some specialized workshops may have limited capacity or specific eligibility criteria.",
    },
  ];

  const toggleFAQ = (index) => {
    setActiveIndex((prevIndex) => (prevIndex === index ? null : index));
  };
  return (
    <section id="faq" className="py-24 bg-[#132b53]">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-mauve-200 mb-4">
            Frequently Asked Questions
          </h2>
          <p className="text-lg text-white max-w-2xl mx-auto">
            Everything you need to know about the Alumni-Student Connect
            platform.
          </p>
        </div>

        <div className="flex flex-col mx-auto justify-between gap-3">
          {faqs.map((faq, index) => (
            <div
              key={index}
              className={`rounded-2xl  border border-[rgba(0,0,0,0.3)] transition-all duration-300 ease-in-out ${activeIndex === index ? "active" : ""}`}
            >
              <button
                className={`w-full flex justify-between items-center px-4 py-5 text-left font-semibold text-xl transition-all duration-300 ease-out hover:bg-gray-200 ${
                  activeIndex === index
                    ? "bg-sky-200 hover:bg-sky-200 text-black rounded-t-2xl"
                    : "bg-transparent text-gray-300 hover:text-cyan-700 rounded-2xl"
                }`}
                onClick={() => toggleFAQ(index)}
              >
                <span>{faq.question}</span>
                <div
                  className={`transition-transform duration-300 ${
                    activeIndex === index ? "rotate-180" : "rotate-0"
                  }`}
                >
                  {activeIndex === index ? (
                    <Minus size={20} />
                  ) : (
                    <Plus size={20} />
                  )}
                </div>
              </button>
              <div
                className={`overflow-hidden text-[rgb(0,0,0)] px-4 text-xl rounded-b-2xl leading-relaxed transition-all duration-200 ease-out ${
                  activeIndex === index
                    ? "bg-sky-200 rounded-b-2xl p-2"
                    : "max-h-0"
                }`}
              >
                <p>{faq.answer}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FAQ;
