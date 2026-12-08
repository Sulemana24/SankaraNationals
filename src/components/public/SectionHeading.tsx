type SectionHeadingProps = {
  eyebrow?: string;
  title: string;
  description?: string;
  centered?: boolean;
  light?: boolean;
};

export function SectionHeading({
  eyebrow,
  title,
  description,
  centered = false,
  light = false,
}: SectionHeadingProps) {
  return (
    <div className={centered ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}>
      {eyebrow && (
        <span
          className={`text-xs font-bold uppercase tracking-[0.2em] ${
            light ? "text-[#ffd014]" : "text-[#02167f]"
          }`}
        >
          {eyebrow}
        </span>
      )}

      <h2
        className={`mt-2 text-2xl font-black uppercase tracking-tight sm:text-3xl md:text-4xl ${
          light ? "text-white" : "text-[#02167f]"
        }`}
      >
        {title}
      </h2>

      {description && (
        <p
          className={`mt-4 text-sm leading-7 md:text-base ${
            light ? "text-white/65" : "text-gray-500"
          }`}
        >
          {description}
        </p>
      )}
    </div>
  );
}
