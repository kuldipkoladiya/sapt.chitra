"use client";

import { useState, type FormEvent } from "react";

const PROJECT_TYPES = [
  "Architecture",
  "Residential Interiors",
  "Office Interiors",
  "Other",
];

const REFERRAL_SOURCES = [
  "Social Media ",
  "Google search",
  "From a friend",
  "Other",
];

export function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [projectType, setProjectType] = useState("");
  const [heardAbout, setHeardAbout] = useState("");
  const [details, setDetails] = useState("");
  const [errors, setErrors] = useState<{
    name?: string;
    email?: string;
    details?: string;
  }>({});
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const nextErrors: { name?: string; email?: string; details?: string } = {};

    if (!name.trim()) {
      nextErrors.name = "This field is required.";
    }
    if (!email.trim()) {
      nextErrors.email = "This field is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = "Please enter a valid email address.";
    }
    if (!details.trim()) {
      nextErrors.details = "This field is required.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="bg-white p-[40px] md:p-[60px] text-center">
        <p className="tfp-detail text-[#2d2d2d] mb-4">
          Thank you! Your message has been sent.
        </p>
        <p className="text-[1rem] leading-[2] text-[#3a3a3a] mb-8">
          We appreciate you reaching out{name ? `, ${name}` : ""}. Malay will
          get back to you soon.
        </p>
        <button
          type="button"
          onClick={() => {
            setSubmitted(false);
            setName("");
            setEmail("");
            setProjectType("");
            setHeardAbout("");
            setDetails("");
          }}
          className="tfp-button-pill bg-[#E5B324] text-[#1a1817] hover:opacity-90 cursor-pointer border-0"
        >
          Send another message
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white p-[40px] md:p-[60px]">
      <form onSubmit={handleSubmit} noValidate className="text-center space-y-6">
        {/* 1. Your name * */}
        <div className="text-left">
          <div className="flex items-baseline justify-between gap-2">
            <label
              htmlFor="your-name"
              className="block text-[0.8125rem] font-medium tracking-[0.125rem] leading-[1.5] uppercase text-[#2d2d2d]"
            >
              Your name <span>*</span>
            </label>
            {errors.name && (
              <span className="text-[0.75rem] text-[#C4900E]">{errors.name}</span>
            )}
          </div>
          <input
            id="your-name"
            type="text"
            maxLength={64}
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full bg-transparent border-0 border-b border-[#362d30] px-0 py-[10px] text-[0.9357rem] lg:text-[1rem] font-normal leading-[2] text-[#3a3a3a] focus:border-[#E5B324] focus:outline-none rounded-none"
          />
        </div>

        {/* 2. Email address * */}
        <div className="text-left">
          <div className="flex items-baseline justify-between gap-2">
            <label
              htmlFor="email-address"
              className="block text-[0.8125rem] font-medium tracking-[0.125rem] leading-[1.5] uppercase text-[#2d2d2d]"
            >
              Email address <span>*</span>
            </label>
            {errors.email && (
              <span className="text-[0.75rem] text-[#C4900E]">{errors.email}</span>
            )}
          </div>
          <input
            id="email-address"
            type="email"
            maxLength={64}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full bg-transparent border-0 border-b border-[#362d30] px-0 py-[10px] text-[0.9357rem] lg:text-[1rem] font-normal leading-[2] text-[#3a3a3a] focus:border-[#E5B324] focus:outline-none rounded-none"
          />
        </div>

        {/* 3. What type of Project do you want to document ? */}
        <div className="text-left pt-1">
          <span className="block text-[0.8125rem] font-medium tracking-[0.125rem] leading-[1.5] uppercase text-[#2d2d2d] mb-2">
            What type of Project do you want to document ?
          </span>
          <div className="space-y-1">
            {PROJECT_TYPES.map((option, idx) => {
              const id = `project-type-${idx}`;
              return (
                <div key={option} className="flex items-center gap-3">
                  <input
                    id={id}
                    type="radio"
                    name="projectType"
                    value={option}
                    checked={projectType === option}
                    onChange={(e) => setProjectType(e.target.value)}
                    className="w-4 h-4 accent-[#E5B324] cursor-pointer"
                  />
                  <label
                    htmlFor={id}
                    className="text-[0.9357rem] lg:text-[1rem] font-normal leading-[2] text-[#3a3a3a] cursor-pointer select-none"
                  >
                    {option}
                  </label>
                </div>
              );
            })}
          </div>
        </div>

        {/* 4. How did you hear about me? */}
        <div className="text-left">
          <label
            htmlFor="heard-about"
            className="block text-[0.8125rem] font-medium tracking-[0.125rem] leading-[1.5] uppercase text-[#2d2d2d]"
          >
            How did you hear about me?
          </label>
          <div className="relative">
            <select
              id="heard-about"
              value={heardAbout}
              onChange={(e) => setHeardAbout(e.target.value)}
              className="w-full appearance-none bg-transparent border-0 border-b border-[#362d30] px-0 py-[10px] pr-8 text-[0.9357rem] lg:text-[1rem] font-normal leading-[2] text-[#3a3a3a] focus:border-[#E5B324] focus:outline-none rounded-none cursor-pointer"
            >
              <option value="">Select option</option>
              {REFERRAL_SOURCES.map((source) => (
                <option key={source} value={source}>
                  {source}
                </option>
              ))}
            </select>
            <span className="pointer-events-none absolute right-[20px] top-1/2 -translate-y-1/2 text-[#3a3a3a]">
              <svg
                aria-hidden="true"
                viewBox="0 0 320 512"
                className="w-[10px] h-[16px]"
                fill="currentColor"
              >
                <path d="M151.5 347.8L3.5 201c-4.7-4.7-4.7-12.3 0-17l19.8-19.8c4.7-4.7 12.3-4.7 17 0L160 282.7l119.7-118.5c4.7-4.7 12.3-4.7 17 0l19.8 19.8c4.7 4.7 4.7 12.3 0 17l-148 146.8c-4.7 4.7-12.3 4.7-17 0z" />
              </svg>
            </span>
          </div>
        </div>

        {/* 5. Please give some details about your project * */}
        <div className="text-left">
          <div className="flex items-baseline justify-between gap-2">
            <label
              htmlFor="project-details"
              className="block text-[0.8125rem] font-medium tracking-[0.125rem] leading-[1.5] uppercase text-[#2d2d2d]"
            >
              Please give some details about your project <span>*</span>
            </label>
            {errors.details && (
              <span className="text-[0.75rem] text-[#C4900E]">{errors.details}</span>
            )}
          </div>
          <textarea
            id="project-details"
            rows={5}
            maxLength={5000}
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            className="w-full bg-transparent border-0 border-b border-[#362d30] px-0 py-[10px] text-[0.9357rem] lg:text-[1rem] font-normal leading-[2] text-[#3a3a3a] focus:border-[#E5B324] focus:outline-none rounded-none resize-y"
          />
        </div>

        {/* Submit Button */}
        <div className="pt-[10px]">
          <button
            type="submit"
            className="tfp-button-pill bg-[#E5B324] text-[#1a1817] hover:opacity-90 cursor-pointer border-0"
          >
            Send Message
          </button>
        </div>
      </form>
    </div>
  );
}
