"use client";

import { useRef, useState } from "react";
import { motion, useScroll, useTransform, MotionValue } from "framer-motion";
import { FiArrowUpRight, FiGithub } from "react-icons/fi";

interface Project {
  title: string;
  category: string;
  description: string;
  tags: string[];
  liveUrl: string;
  githubUrl?: string;
  accent: string;
}

// ΕΔΩ ΒΑΖΕΙΣ ΤΑ ΔΙΚΑ ΣΟΥ PROJECTS ΚΑΙ ΤΑ VERCEL LINKS ΤΟΥΣ
const projects: Project[] = [
  {
    title: "Aether Coffee & Roastery",
    category: "01 / LOCAL BUSINESS WEBSITE",
    description:
      "Σύγχρονη ιστοσελίδα παρουσίασης και ψηφιακού καταλόγου για τοπικό καφέ-μπαρ, σχεδιασμένη για ταχύτατη φόρτωση από κινητό και άμεσες κρατήσεις.",
    tags: ["Next.js", "Tailwind CSS", "Framer Motion"],
    liveUrl: "https://portofolio-xi-ashen.vercel.app/",
    githubUrl: "https://github.com/OikonomouEvangelos",
    accent: "from-purple-600/30 via-indigo-600/10 to-zinc-950",
  },
  {
    title: "Kinesis Physio Clinic",
    category: "02 / MEDICAL & HEALTHCARE",
    description:
      "Καθαρή, επαγγελματική ιστοσελίδα φυσικοθεραπευτηρίου με παρουσίαση υπηρεσιών, χάρτη πρόσβασης και φόρμα άμεσου ραντεβού.",
    tags: ["React", "TypeScript", "SEO Ready"],
    liveUrl: "https://portofolio-xi-ashen.vercel.app/",
    githubUrl: "https://github.com/OikonomouEvangelos",
    accent: "from-fuchsia-600/25 via-purple-600/10 to-zinc-950",
  },
  {
    title: "Vanguard Real Estate",
    category: "03 / LANDING PAGE & CATALOG",
    description:
      "Πλατφόρμα προβολής ακινήτων με φίλτρα αναζήτησης, διαδραστικές κάρτες και άμεση επικοινωνία με σύμβουλο.",
    tags: ["Next.js", "Tailwind CSS", "UI/UX"],
    liveUrl: "https://portofolio-xi-ashen.vercel.app/",
    githubUrl: "https://github.com/OikonomouEvangelos",
    accent: "from-indigo-500/30 via-purple-600/10 to-zinc-950",
  },
];

function StackedCard({
  project,
  index,
  total,
  progress,
}: {
  project: Project;
  index: number;
  total: number;
  progress: MotionValue<number>;
}) {
  const cardRef = useRef<HTMLAnchorElement>(null);
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0 });
  const [glowPos, setGlowPos] = useState({ x: 50, y: 50 });

  // Υπολογισμός θέσης της κάρτας στη στοίβα ανάλογα με το scroll (0 -> total - 1)
  const activeIndex = useTransform(progress, [0, 1], [0, total - 1]);

  // diff = 0 όταν είναι η ενεργή μπροστινή κάρτα
  // diff > 0 για τις κάρτες που περιμένουν από πίσω (1, 2...)
  // diff < 0 για τις κάρτες που πέρασαν και φεύγουν προς τα πάνω
  const diff = useTransform(activeIndex, (latest) => index - latest);

  // Κάθετη μετατόπιση: οι πίσω κάρτες ξεπροβάλλουν λίγο πιο πάνω (-34px ανά θέση), η παλιά φεύγει ψηλά
  const y = useTransform(diff, [-1, 0, 1, 2], [-180, 0, -34, -68]);

  // 3D Βάθος (Scale): η ενεργή είναι 1, οι πίσω μικραίνουν προοδευτικά
  const scale = useTransform(diff, [-1, 0, 1, 2], [1.04, 1, 0.93, 0.86]);

  // Διαφάνεια: η μπροστινή 100% καθαρή, οι πίσω φαίνονται αχνά (0.45 -> 0.18), η παλιά σβήνει
  const opacity = useTransform(diff, [-0.8, -0.2, 0, 1, 2], [0, 0.4, 1, 0.42, 0.16]);

  // Μόνο η μπροστινή κάρτα δέχεται κλικ & hover (ώστε να μην πατιούνται κατά λάθος οι πίσω)
  const pointerEvents = useTransform(diff, (d) =>
    d > -0.45 && d < 0.45 ? "auto" : "none"
  );

  const handleMouseMove = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const yPos = e.clientY - rect.top;

    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const rotateY = ((x - centerX) / centerX) * 6;
    const rotateX = -((yPos - centerY) / centerY) * 6;

    setTilt({ rotateX, rotateY });
    setGlowPos({
      x: (x / rect.width) * 100,
      y: (yPos / rect.height) * 100,
    });
  };

  const handleMouseLeave = () => {
    setTilt({ rotateX: 0, rotateY: 0 });
  };

  return (
    <motion.div
      style={{
        y,
        scale,
        opacity,
        zIndex: total - index,
        pointerEvents,
        perspective: "1200px",
      }}
      className="absolute inset-0 flex items-center justify-center will-change-transform"
    >
      <motion.a
        ref={cardRef}
        href={project.liveUrl}
        target="_blank"
        rel="noreferrer"
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        animate={{
          rotateX: tilt.rotateX,
          rotateY: tilt.rotateY,
        }}
        transition={{ type: "spring", stiffness: 260, damping: 24 }}
        style={{ transformStyle: "preserve-3d" }}
        className="group relative flex flex-col justify-between w-full max-w-3xl border border-dashed border-zinc-700/90 bg-zinc-950/95 p-7 sm:p-10 shadow-[0_25px_70px_rgba(0,0,0,0.85)] backdrop-blur-xl transition-colors duration-300 hover:border-purple-400"
      >
        {/* Γωνιακά σημαδάκια */}
        <div className="absolute -left-1 -top-1 h-3 w-3 border-l-2 border-t-2 border-purple-500/60 transition-colors group-hover:border-purple-400" />
        <div className="absolute -right-1 -top-1 h-3 w-3 border-r-2 border-t-2 border-purple-500/60 transition-colors group-hover:border-purple-400" />
        <div className="absolute -bottom-1 -left-1 h-3 w-3 border-b-2 border-l-2 border-purple-500/60 transition-colors group-hover:border-purple-400" />
        <div className="absolute -bottom-1 -right-1 h-3 w-3 border-b-2 border-r-2 border-purple-500/60 transition-colors group-hover:border-purple-400" />

        {/* Δυναμικό Spotlight Glow στον κέρσορα */}
        <div
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          style={{
            background: `radial-gradient(circle at ${glowPos.x}\%${glowPos.y}%, rgba(168, 85, 247, 0.16), transparent 65%)`,
          }}
        />

        {/* Επάνω μέρος: Browser Preview */}
        <div
          style={{ transform: "translateZ(20px)" }}
          className={`relative mb-7 h-48 sm:h-56 w-full overflow-hidden rounded-lg border border-zinc-800 bg-gradient-to-br ${project.accent} p-5 flex flex-col justify-between`}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-zinc-700 group-hover:bg-purple-400 transition-colors" />
              <span className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
              <span className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
            </div>
            <span className="flex items-center gap-1.5 rounded-full border border-purple-500/30 bg-zinc-950/80 px-3 py-1 text-xs font-mono text-purple-300">
              Visit Live Site <FiArrowUpRight className="w-3.5 h-3.5" />
            </span>
          </div>

          <div className="my-auto text-center">
            <span className="inline-block rounded border border-white/10 bg-zinc-950/75 px-4 py-2 font-mono text-sm text-zinc-200 backdrop-blur-md">
              {project.title.toLowerCase().replace(/\s+/g, "")}.vercel.app
            </span>
          </div>

          <div className="flex justify-between items-center text-[11px] font-mono text-zinc-500">
            <span>CLICK CARD TO OPEN IN VERCEL</span>
            <span className="text-emerald-400">● LIVE</span>
          </div>
        </div>

        {/* Μεσαίο μέρος: Πληροφορίες Project */}
        <div style={{ transform: "translateZ(15px)" }}>
          <p className="mb-2 text-xs font-bold tracking-[0.22em] text-purple-400 uppercase">
            {project.category}
          </p>
          <div className="flex items-center justify-between gap-4 mb-3">
            <h3 className="text-2xl sm:text-3xl font-black tracking-tight text-zinc-100 group-hover:text-purple-300 transition-colors">
              {project.title}
            </h3>
            <FiArrowUpRight className="w-7 h-7 shrink-0 text-zinc-400 transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:text-purple-400" />
          </div>

          <p className="text-sm sm:text-base leading-relaxed text-zinc-400 mb-6">
            {project.description}
          </p>
        </div>

        {/* Κάτω μέρος: Tags & GitHub */}
        <div
          style={{ transform: "translateZ(10px)" }}
          className="flex items-center justify-between pt-4 border-t border-zinc-900"
        >
          <div className="flex flex-wrap gap-2">
            {project.tags.map((tag) => (
              <span
                key={tag}
                className="text-xs font-mono text-zinc-300 bg-zinc-900 border border-zinc-800 px-3 py-1"
              >
                {tag}
              </span>
            ))}
          </div>

          {project.githubUrl && (
            <span
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                window.open(project.githubUrl, "_blank", "noreferrer");
              }}
              title="View Source Code"
              className="flex items-center gap-1.5 text-xs font-mono text-zinc-400 hover:text-white transition-colors px-2 py-1"
            >
              <FiGithub className="w-4 h-4" /> Code
            </span>
          )}
        </div>
      </motion.a>
    </motion.div>
  );
}

export default function Work() {
  const sectionRef = useRef<HTMLElement>(null);

  // Παρακολουθεί το scroll σε όλο το ύψος του section (300vh για 3 κάρτες)
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  return (
    <section
      ref={sectionRef}
      id="work"
      style={{ height: `${projects.length * 100}vh` }}
      className="relative w-full"
    >
      {/* Sticky Viewport: Κρατάει τη στοίβα των καρτών κεντραρισμένη όσο σκρολάρεις */}
      <div className="sticky top-0 flex h-screen w-full flex-col items-center justify-center overflow-hidden px-6 lg:px-24">
        {/* Τίτλος στην κορυφή */}
        <div className="mb-12 text-center z-20">
          <p className="mb-1.5 text-xs font-bold tracking-[0.25em] text-purple-400 uppercase">
            Selected Projects • Scroll to Explore
          </p>
          <h2 className="text-4xl font-black uppercase tracking-tighter text-zinc-100 sm:text-5xl">
            My Work
          </h2>
        </div>

        {/* Container της 3D Στοίβας */}
        <div className="relative w-full max-w-3xl h-[470px] sm:h-[500px] mt-4">
          {projects.map((project, index) => (
            <StackedCard
              key={project.title}
              project={project}
              index={index}
              total={projects.length}
              progress={scrollYProgress}
            />
          ))}
        </div>
      </div>
    </section>
  );
}