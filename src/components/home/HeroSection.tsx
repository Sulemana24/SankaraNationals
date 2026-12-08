"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";

import stadiumImg from "../../../public/images/stadium2.jpg";
import Action1 from "../../../public/images/action1.jpg";
import Action2 from "../../../public/images/action2.jpg";
import Action3 from "../../../public/images/action3.jpg";
import Action4 from "../../../public/images/action4.jpg";
import Action5 from "../../../public/images/action5.jpg";
import firstTeam from "../../../public/images/firstTeam.jpg";
import secondteam from "../../../public/images/secondteam.jpg";

const slides = [
  {
    category: "THE CLUB",
    label: "OUR IDENTITY",
    title: "MORE THAN",
    highlight: "A CLUB.",
    description:
      "United by passion. Driven by purpose. Discover the spirit, ambition and people behind Sankara Nationals FC.",
    image: secondteam,
    primaryText: "Explore the Club",
    primaryLink: "/about",
    secondaryText: "Meet the Team",
    secondaryLink: "/players",
  },
  {
    category: "FIRST TEAM",
    label: "OUR JOURNEY",
    title: "BUILT ON",
    highlight: "PASSION.",
    description:
      "Every match tells a story. Every player carries our colours. Together, we represent the pride and ambition of Sankara Nationals.",
    image: firstTeam,
    primaryText: "Meet Our Players",
    primaryLink: "/players",
    secondaryText: "Club History",
    secondaryLink: "/about",
  },
  {
    category: "MATCHDAY",
    label: "THE ACTION",
    title: "THIS IS",
    highlight: "OUR GAME.",
    description:
      "The excitement. The competition. The unforgettable moments. Experience the beautiful game with Sankara Nationals.",
    image: Action1,
    primaryText: "View Fixtures",
    primaryLink: "/fixtures",
    secondaryText: "Latest Results",
    secondaryLink: "/results",
  },
  {
    category: "OUR AMBITION",
    label: "THE VISION",
    title: "DREAM",
    highlight: "BIG.",
    description:
      "We are building something special. A team driven by ambition, united by purpose and determined to make its mark.",
    image: stadiumImg,
    primaryText: "Discover Our Vision",
    primaryLink: "/about",
    secondaryText: "Explore the Club",
    secondaryLink: "/about",
  },
  {
    category: "THE SQUAD",
    label: "ONE FAMILY",
    title: "UNITED",
    highlight: "AS ONE.",
    description:
      "Different talents. One badge. One ambition. Meet the players who proudly represent Sankara Nationals FC.",
    image: Action2,
    primaryText: "Meet the Squad",
    primaryLink: "/players",
    secondaryText: "Our Coaches",
    secondaryLink: "/staff",
  },
  {
    category: "FOOTBALL CULTURE",
    label: "OUR PASSION",
    title: "PLAY WITH",
    highlight: "PRIDE.",
    description:
      "Every challenge is an opportunity. Every moment is a chance to show what our colours stand for.",
    image: Action3,
    primaryText: "Our Story",
    primaryLink: "/about",
    secondaryText: "View Gallery",
    secondaryLink: "/gallery",
  },
  {
    category: "THE JOURNEY",
    label: "BEHIND THE BADGE",
    title: "EVERY GAME",
    highlight: "MATTERS.",
    description:
      "From preparation to the final whistle, our journey is defined by commitment, discipline and teamwork.",
    image: Action4,
    primaryText: "Latest News",
    primaryLink: "/news",
    secondaryText: "Upcoming Matches",
    secondaryLink: "/fixtures",
  },
  {
    category: "THE SUPPORTERS",
    label: "OUR COMMUNITY",
    title: "ONE CLUB.",
    highlight: "ONE DREAM.",
    description:
      "The badge brings us together. The passion keeps us moving. Be part of the Sankara Nationals family.",
    image: Action5,
    primaryText: "Join Our Community",
    primaryLink: "/contact",
    secondaryText: "Discover the Club",
    secondaryLink: "/about",
  },
];

const AUTOPLAY_DELAY = 7000;

export function HeroSection() {
  const [activeIndex, setActiveIndex] = useState(0);

  const activeSlide = slides[activeIndex];

  const nextSlide = () => {
    setActiveIndex((current) => (current + 1) % slides.length);
  };

  const previousSlide = () => {
    setActiveIndex((current) => (current - 1 + slides.length) % slides.length);
  };

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveIndex((current) => (current + 1) % slides.length);
    }, AUTOPLAY_DELAY);

    return () => clearInterval(interval);
  }, []);

  return (
    <section
      className="relative isolate min-h-[620px] h-[calc(100svh-80px)] max-h-[850px] overflow-hidden bg-black text-white"
      aria-label="Featured club stories"
    >
      {/* BACKGROUND SLIDES */}
      <AnimatePresence mode="sync">
        <motion.div
          key={activeIndex}
          initial={{ opacity: 0, scale: 1.06 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.2, ease: "easeInOut" }}
          className="absolute inset-0 -z-20"
        >
          <Image
            src={activeSlide.image}
            alt="Sankara Nationals FC featured football story"
            fill
            priority
            sizes="100vw"
            placeholder="blur"
            className="object-cover object-center"
          />
        </motion.div>
      </AnimatePresence>

      {/* CINEMATIC OVERLAYS */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-black/90 via-black/55 to-black/10" />

      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/90 via-transparent to-black/25" />

      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-transparent via-transparent to-black/30" />

      {/* BLUE BRAND ACCENT */}
      <div className="absolute left-0 top-0 h-full w-1 bg-[#ffd014]" />

      {/* MAIN CONTENT */}
      <div className="container-custom relative flex h-full min-h-[650px] flex-col justify-center pb-20 pt-16 sm:pb-24 sm:pt-20">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeIndex}
            initial={{ opacity: 0, y: 35 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.65, ease: "easeOut" }}
            className="max-w-5xl"
          >
            {/* CATEGORY */}
            <div className="md:mb-6 flex items-center gap-3">
              <span className="h-[2px] w-10 bg-[#ffd014]" />

              <span className="text-xs font-bold uppercase tracking-[0.25em] text-[#ffd014]">
                {activeSlide.category}
              </span>

              <span className="text-xs text-white/50">
                / {activeSlide.label}
              </span>
            </div>

            {/* HEADLINE */}
            <h1 className="text-5xl font-black uppercase leading-[0.88] tracking-[-0.06em] sm:text-7xl md:text-8xl lg:text-[104px] xl:text-[116px]">
              <span className="block">{activeSlide.title}</span>

              <span className="mt-2 block text-[#ffd014]">
                {activeSlide.highlight}
              </span>
            </h1>

            {/* DESCRIPTION */}
            <p className="mt-4 max-w-xl text-sm leading-7 text-white/75 sm:text-base sm:leading-8">
              {activeSlide.description}
            </p>

            {/* ACTION BUTTONS */}
            <div className="mt-5 md:mb-13 flex flex-wrap items-center gap-3 sm:mt-10">
              {/* PRIMARY — Yellow accent */}
              <Link
                href={activeSlide.primaryLink}
                style={{ color: "#02167f" }}
                className="group inline-flex h-12 flex-shrink-0 items-center justify-center gap-2 rounded-none bg-[#ffd014] px-8 text-[11px] font-black uppercase tracking-[0.12em] shadow-[0_6px_20px_rgba(255,208,20,0.35)] transition-all duration-200 hover:bg-white hover:shadow-[0_8px_28px_rgba(255,208,20,0.45)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ffd014] focus-visible:ring-offset-2"
              >
                {activeSlide.primaryText}
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
              </Link>

              <Link
                href={activeSlide.secondaryLink}
                className="group inline-flex h-12 flex-shrink-0 items-center justify-center rounded-none border border-white/40 bg-transparent px-8 text-[11px] font-black uppercase tracking-[0.12em] text-white backdrop-blur-sm transition-all duration-200 hover:border-[#ffd014] hover:bg-[#ffd014] hover:text-[#02167f] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2"
              >
                {activeSlide.secondaryText}
              </Link>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* SLIDE NAVIGATION */}
        <div className="absolute bottom-4 left-0 right-0 container-custom sm:bottom-8">
          <div className="flex items-center justify-between gap-3 border-t border-white/20 pt-4 sm:pt-5">
            {/* SLIDE INDICATORS */}
            <div className="hidden items-center gap-3 sm:flex">
              {slides.map((slide, index) => (
                <button
                  key={slide.category}
                  onClick={() => setActiveIndex(index)}
                  aria-label={`Go to slide ${index + 1}`}
                  aria-current={activeIndex === index ? "true" : undefined}
                  className="group flex items-center gap-2"
                >
                  <span
                    className={`h-[3px] transition-all duration-500 ${
                      activeIndex === index
                        ? "w-12 bg-[#ffd014]"
                        : "w-6 bg-white/40 group-hover:bg-white"
                    }`}
                  />
                  <span
                    className={`text-[10px] font-bold ${
                      activeIndex === index ? "text-white" : "text-white/40"
                    }`}
                  >
                    0{index + 1}
                  </span>
                </button>
              ))}

              <span className="ml-3 hidden text-[10px] font-semibold uppercase tracking-[0.2em] text-white/40 md:block">
                Featured Stories
              </span>
            </div>

            {/* MOBILE COUNTER — visible only on mobile */}
            <div className="flex items-center gap-2 sm:hidden">
              <span className="text-[11px] font-bold text-white tabular-nums">
                0{activeIndex + 1}
              </span>
              <span className="text-[11px] text-white/40">/</span>
              <span className="text-[11px] text-white/40 tabular-nums">
                0{slides.length}
              </span>
            </div>

            {/* PREV / NEXT — always visible */}
            <div className="flex items-center gap-2 mb-5 md:mb-2 ">
              <button
                onClick={previousSlide}
                aria-label="Previous slide"
                className="flex h-10 w-10 items-center justify-center border border-white/30 text-white transition hover:border-[#ffd014] hover:bg-[#ffd014] hover:text-[#02167f]"
              >
                <ChevronLeft size={20} />
              </button>
              <button
                onClick={nextSlide}
                aria-label="Next slide"
                className="flex h-10 w-10 items-center justify-center border border-white/30 text-white transition hover:border-[#ffd014] hover:bg-[#ffd014] hover:text-[#02167f]"
              >
                <ChevronRight size={20} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* RIGHT SIDE VERTICAL BRAND TEXT */}
      <div className="absolute right-5 top-1/2 hidden -translate-y-1/2 rotate-90 text-[10px] font-bold uppercase tracking-[0.35em] text-white/40 xl:block">
        SANKARA NATIONALS FC
      </div>
    </section>
  );
}
