"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, useMotionValue, useSpring, useTransform, useMotionTemplate } from "framer-motion";
import { useRef, useState, useEffect } from "react";

// Web Audio API magic bell sound generator (safe envelope)
const playMysticBell = () => {
  try {
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const now = ctx.currentTime;

    const playTone = (freq: number, type: OscillatorType, duration: number, vol: number) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(vol, now + 0.02);
      gain.gain.setTargetAtTime(0, now + 0.02, duration / 5);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration);
    };

    // Metallic bell recipe
    playTone(880, 'sine', 2.0, 0.4);  // fundamental
    playTone(1760, 'sine', 1.5, 0.2); // octave
    playTone(2420, 'sine', 1.0, 0.1); // inharmonic
    playTone(3520, 'sine', 0.5, 0.05); // high inharmonic
  } catch (e) {
    // silently fail if audio context is blocked
  }
};

const SERVICES = [
  {
    title: "Trải bài Tarot",
    subtitle: "Thông điệp vũ trụ",
    description: "78 lá bài quyền năng mở ra cánh cửa tiềm thức, kết bạn với những thông điệp ẩn giấu từ quá khứ, hiện tại và tương lai.",
    icon: "✧",
    href: "/reading",
    color: "var(--mystic-400)",
    bg: "radial-gradient(circle at 50% 0%, rgba(139,92,246,0.15), rgba(10,11,26,0.9))",
    border: "rgba(139,92,246,0.3)",
    glow: "rgba(139,92,246,0.5)",
    symbol: "☽"
  },
  {
    title: "Thần Số Học",
    subtitle: "Mật mã linh hồn",
    description: "Giải mã bản đồ rung động của các con số được khắc họa từ lúc bạn chạm ngõ cuộc đời. Tìm ra sứ mệnh và nợ nghiệp.",
    icon: "⚝",
    href: "/numerology",
    color: "var(--gold-400)",
    bg: "radial-gradient(circle at 50% 0%, rgba(212,168,83,0.15), rgba(10,11,26,0.9))",
    border: "rgba(212,168,83,0.3)",
    glow: "rgba(212,168,83,0.5)",
    symbol: "☉"
  },
  {
    title: "Tử Vi Bát Tự",
    subtitle: "Quy luật thiên mệnh",
    description: "Khám phá vòng xoáy Thiên - Địa - Nhân qua 12 cung hoàng đạo phương Đông và các vì sao tinh tú soi chiếu cuộc đời.",
    icon: "☯",
    href: "/tu-vi",
    color: "var(--rose-400)",
    bg: "radial-gradient(circle at 50% 0%, rgba(251,113,133,0.12), rgba(10,11,26,0.9))",
    border: "rgba(251,113,133,0.3)",
    glow: "rgba(251,113,133,0.5)",
    symbol: "☰"
  }
];

function Card3D({ service, index }: { service: typeof SERVICES[0]; index: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const [isHovered, setIsHovered] = useState(false);
  const [isClicked, setIsClicked] = useState(false);

  const x = useMotionValue(0);
  const y = useMotionValue(0);

  // Track absolute pixel coordinates for glare
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const mouseXSpring = useSpring(x, { stiffness: 300, damping: 30 });
  const mouseYSpring = useSpring(y, { stiffness: 300, damping: 30 });

  const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ["15deg", "-15deg"]);
  const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ["-15deg", "15deg"]);

  // Dynamic glare based on mouse position
  const glareBackground = useMotionTemplate`radial-gradient(circle at ${mouseX}px ${mouseY}px, ${service.glow} 0%, transparent 60%)`;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;

    const currentMouseX = e.clientX - rect.left;
    const currentMouseY = e.clientY - rect.top;

    mouseX.set(currentMouseX);
    mouseY.set(currentMouseY);

    const xPct = currentMouseX / width - 0.5;
    const yPct = currentMouseY / height - 0.5;

    x.set(xPct);
    y.set(yPct);
  };

  const handleMouseEnter = () => {
    setIsHovered(true);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    x.set(0);
    y.set(0);
    mouseX.set(0);
    mouseY.set(0);
  };

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (isClicked) return;
    setIsClicked(true);
    playMysticBell();
    // Play 3D flip animation then navigate
    setTimeout(() => {
      router.push(service.href);
    }, 700);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 100, rotateY: -30 }}
      animate={
        isClicked
          ? { scale: 1.2, rotateY: 180, opacity: 0, zIndex: 50 }
          : { opacity: 1, y: 0, rotateY: 0, scale: 1, zIndex: 1 }
      }
      transition={
        isClicked
          ? { duration: 0.7, ease: "easeInOut" }
          : { duration: 1.2, delay: 0.2 + index * 0.2, type: "spring", stiffness: 40 }
      }
      className="w-full max-w-[300px] h-[380px] sm:max-w-[340px] sm:h-[520px] relative group"
      style={{ perspective: 1200 }}
    >
      <a href={service.href} onClick={handleClick} className="absolute inset-0 z-40 cursor-pointer" aria-label={service.title} />

      <motion.div
        ref={ref}
        onMouseEnter={handleMouseEnter}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={isClicked ? {} : { rotateX, rotateY, transformStyle: "preserve-3d" }}
        className="w-full h-full relative rounded-[2rem] flex flex-col items-center p-5 sm:p-8 text-center transition-shadow duration-700"
      >
        {/* Background Base */}
        <div
          className="absolute inset-0 rounded-[2rem] shadow-2xl transition-all duration-700 pointer-events-none"
          style={{
            background: service.bg,
            border: `1px solid ${service.border}`,
            boxShadow: `inset 0 0 60px rgba(0,0,0,0.9), 0 25px 50px -12px rgba(0,0,0,0.8)`,
          }}
        />

        {/* Dynamic Holographic Glare (Tracks mouse) */}
        <motion.div
          className="absolute inset-0 rounded-[2rem] opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none z-10 mix-blend-screen"
          style={{ background: glareBackground }}
        />

        {/* Passing Shine Sweep Effect */}
        <div
          className="absolute inset-0 rounded-[2rem] overflow-hidden pointer-events-none z-10"
        >
          <div
            className="absolute top-0 left-0 w-full h-full transform -translate-x-full group-hover:translate-x-full transition-transform duration-[1200ms] ease-out pointer-events-none"
            style={{
              background: "linear-gradient(105deg, transparent 20%, rgba(255,255,255,0.02) 35%, rgba(255,255,255,0.08) 40%, rgba(255,255,255,0.02) 45%, transparent 60%)"
            }}
          />
        </div>

        {/* Deep Mystical Glow on Hover (Static ambient glow) */}
        <div
          className="absolute inset-0 rounded-[2rem] opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none"
          style={{ boxShadow: `0 0 40px ${service.glow}30` }}
        />

        {/* Outer Ornamental Border */}
        <div
          className="absolute inset-3 border rounded-[1.5rem] opacity-30 pointer-events-none transition-opacity duration-700 group-hover:opacity-60"
          style={{ borderColor: service.color }}
        />

        {/* Corner Symbols */}
        <div className="absolute top-5 left-5 text-sm opacity-40 font-serif" style={{ color: service.color, transform: "translateZ(20px)" }}>{service.symbol}</div>
        <div className="absolute top-5 right-5 text-sm opacity-40 font-serif" style={{ color: service.color, transform: "translateZ(20px)" }}>{service.symbol}</div>
        <div className="absolute bottom-5 left-5 text-sm opacity-40 font-serif" style={{ color: service.color, transform: "translateZ(20px)" }}>{service.symbol}</div>
        <div className="absolute bottom-5 right-5 text-sm opacity-40 font-serif" style={{ color: service.color, transform: "translateZ(20px)" }}>{service.symbol}</div>

        {/* Floating Icon */}
        <div
          className="relative w-16 h-16 sm:w-24 sm:h-24 mt-2 sm:mt-4 rounded-full flex items-center justify-center text-3xl sm:text-4xl mb-4 sm:mb-6"
          style={{
            transform: "translateZ(60px)",
            color: service.color,
            textShadow: `0 0 20px ${service.color}`,
            border: `1px solid ${service.color}50`,
            boxShadow: `inset 0 0 20px ${service.color}20`,
            background: "rgba(10,11,26,0.5)",
            backdropFilter: "blur(4px)"
          }}
        >
          {service.icon}
        </div>

        {/* Text Content */}
        <div className="relative flex flex-col items-center flex-1" style={{ transform: "translateZ(40px)" }}>
          <span className="text-[10px] uppercase tracking-[0.4em] mb-3 font-medium" style={{ color: service.color, opacity: 0.9 }}>
            {service.subtitle}
          </span>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold mb-3 sm:mb-4 tracking-wide" style={{ color: "var(--star-100)" }}>
            {service.title}
          </h2>
          <div className="w-12 h-px mb-5 opacity-50" style={{ background: service.color }} />
          <p className="text-xs sm:text-sm leading-relaxed max-w-[240px] hidden sm:block" style={{ color: "var(--star-200)", opacity: 0.65 }}>
            {service.description}
          </p>
        </div>

        {/* Action Button Area */}
        <div
          className="relative w-full py-4 text-xs font-bold tracking-[0.2em] uppercase transition-all duration-500 overflow-hidden"
          style={{ transform: "translateZ(30px)" }}
        >
          <span className="relative z-10 transition-colors" style={{ color: service.color, textShadow: `0 0 10px ${service.color}` }}>
            Khai Mở Tương Lai
          </span>
          <div className="absolute bottom-1 left-1/2 -translate-x-1/2 w-0 h-px bg-current group-hover:w-[60%] transition-all duration-700" style={{ color: service.color, boxShadow: `0 0 10px ${service.color}` }} />
        </div>
      </motion.div>
    </motion.div>
  );
}

/** 
 * Animates a giant mystical astrology/alchemy wheel behind the main content.
 */
function MysticalBackground() {
  return (
    <div className="fixed inset-0 z-0 flex items-center justify-center overflow-hidden pointer-events-none opacity-[0.15]">
      {/* Outer rotating wheel */}
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 120, repeat: Infinity, ease: "linear" }}
        className="absolute w-[800px] h-[800px] md:w-[1200px] md:h-[1200px] rounded-full border border-mystic-500/20"
        style={{ backgroundImage: `repeating-conic-gradient(from 0deg, transparent 0deg 10deg, rgba(212,168,83,0.05) 10deg 20deg)` }}
      >
        <div className="absolute inset-0 border-[4px] border-dashed border-gold-500/10 rounded-full" />
      </motion.div>

      {/* Inner counter-rotating wheel */}
      <motion.div
        animate={{ rotate: -360 }}
        transition={{ duration: 80, repeat: Infinity, ease: "linear" }}
        className="absolute w-[600px] h-[600px] md:w-[900px] md:h-[900px] rounded-full border border-gold-500/20 flex items-center justify-center"
      >
        {/* Geometric patterns inside */}
        <div className="w-full h-full rotate-45 border border-mystic-500/20 absolute" />
        <div className="w-full h-full rotate-12 border border-mystic-500/20 absolute" />
        <div className="w-3/4 h-3/4 rounded-full border border-gold-400/20 absolute" />
      </motion.div>

      {/* Center intense glow */}
      <div
        className="absolute w-64 h-64 rounded-full blur-[100px]"
        style={{ background: "radial-gradient(circle, rgba(139,92,246,0.8) 0%, rgba(212,168,83,0.4) 100%)" }}
      />
    </div>
  );
}

export default function HomePage() {
  const [mounted, setMounted] = useState(false);
  const [showIntro, setShowIntro] = useState(true);
  const [introReady, setIntroReady] = useState(false);

  useEffect(() => {
    setMounted(true);
    // Only show intro once per session
    if (sessionStorage.getItem("tarot_onboarded")) {
      setShowIntro(false);
    } else {
      setIntroReady(true);
    }
  }, []);

  const handleEnter = () => {
    playMysticBell();
    setShowIntro(false);
    sessionStorage.setItem("tarot_onboarded", "true");
  };

  // Prevent hydration mismatch by waiting for client mount
  if (!mounted) {
    return null;
  }

  if (showIntro && introReady) {
    return (
      <main className="fixed inset-0 z-50 flex items-center justify-center bg-cosmic-950 overflow-hidden">
        <MysticalBackground />

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 2, ease: "easeOut" }}
          className="relative z-10 flex flex-col items-center justify-center text-center px-4 max-w-2xl"
        >
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.5, delay: 0.5 }}
          >
            <p className="font-serif italic text-2xl md:text-3xl leading-relaxed mb-12" style={{ color: "var(--star-100)", textShadow: "0 0 20px rgba(255,255,255,0.2)" }}>
              "Bên trong bạn là cả một vũ trụ đang chờ được đánh thức.<br />
              Bạn đang tìm kiếm điều gì giữa ngân hà này?"
            </p>
          </motion.div>

          <motion.button
            onClick={handleEnter}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 2.5 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="group relative px-10 py-4 rounded-full overflow-hidden border"
            style={{ borderColor: "var(--gold-400)", background: "rgba(10,11,26,0.5)" }}
          >
            <div className="absolute inset-0 bg-gold-400/10 group-hover:bg-gold-400/20 transition-colors duration-300" />
            <div className="absolute inset-x-0 -bottom-px h-px bg-gradient-to-r from-transparent via-gold-400 to-transparent opacity-50" />

            <div className="flex items-center gap-3 relative z-10">
              <span className="text-xl text-gold-400">✧</span>
              <span className="font-serif tracking-[0.2em] font-bold text-lg text-gold-400">BƯỚC VÀO</span>
              <span className="text-xl text-gold-400">✧</span>
            </div>
          </motion.button>
        </motion.div>
      </main>
    );
  }

  return (
    <main className="min-h-screen w-full flex flex-col items-center justify-center py-10 sm:py-20 px-4 relative overflow-hidden bg-cosmic-900">
      <MysticalBackground />

      <div className="max-w-7xl w-full flex flex-col items-center relative z-10 pt-10">

        {/* Esoteric Title Section */}
        <motion.div
          initial={{ opacity: 0, y: 30, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 1.5, ease: "easeOut" }}
          className="text-center mb-10 sm:mb-20 flex flex-col items-center"
        >
          <motion.div
            animate={{ scale: [1, 1.05, 1], filter: ["brightness(1)", "brightness(1.3)", "brightness(1)"] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            className="mb-8 relative"
          >
            <div className="absolute inset-0 border border-gold-400/50 rotate-45" />
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full border border-gold-400/80 bg-cosmic-900 relative z-10 shadow-[0_0_50px_rgba(212,168,83,0.3)]">
              <span className="text-4xl" style={{ color: "var(--gold-400)", textShadow: "0 0 20px var(--gold-400)" }}>👁️</span>
            </div>
          </motion.div>

          <h1 className="font-serif text-4xl sm:text-6xl md:text-8xl font-bold mb-4 tracking-tighter mix-blend-screen" style={{
            color: "var(--star-100)",
            textShadow: "0 4px 60px rgba(212,168,83,0.4)"
          }}>
            Tarot <span style={{ color: "var(--gold-400)" }}>VN</span>
          </h1>
          <p className="font-serif italic text-xl md:text-2xl mt-4" style={{ color: "var(--mystic-400)", letterSpacing: "0.15em", opacity: 0.9 }}>
            "Kẻ tìm kiếm sẽ thấy, cửa gõ sẽ mở"
          </p>
        </motion.div>

        {/* 3D Cards Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8 w-full place-items-center">
          {SERVICES.map((service, idx) => (
            <Card3D key={service.title} service={service} index={idx} />
          ))}
        </div>

      </div>
    </main>
  );
}
