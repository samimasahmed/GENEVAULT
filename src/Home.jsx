import { motion, useScroll, useTransform } from "framer-motion";
import Navbar from "./Navbar";

const features = [
  { 
    title: "Military-Grade Encryption", 
    desc: "Your genetic data, medical history, and personal identity are secured with AES-256 encryption, ensuring absolute confidentiality at all times.",
    icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
  },
  { 
    title: "Dynamic Lineage Mapping", 
    desc: "Visualize your ancestry with a stunning, interactive interface that seamlessly traces hereditary traits and genetic connections across generations.",
    icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="7" r="4"></circle><path d="M12 11v11"></path><path d="M5 19h14"></path></svg>
  },
  { 
    title: "AI Predictive Analytics", 
    desc: "Leverage advanced machine learning algorithms to proactively identify potential genetic predispositions and personal health trajectories.",
    icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline></svg>
  },
  { 
    title: "Zero-Knowledge Architecture", 
    desc: "Built entirely on a privacy-first framework. Only you hold the decryption keys to your deeply personal family health data.",
    icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>
  },
];

const steps = [
  { num: "01", title: "Create Vault", desc: "Setup your secure health vault in seconds." },
  { num: "02", title: "Build Tree", desc: "Map relationships across your entire lineage." },
  { num: "03", title: "Upload History", desc: "Store conditions, labs, and diagnoses safely." },
  { num: "04", title: "AI Analysis", desc: "Receive automated predictive genetic mapping." },
];

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.2, delayChildren: 0.1 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 30, scale: 0.95 },
  show: { opacity: 1, y: 0, scale: 1, transition: { type: "spring", stiffness: 300, damping: 24 } }
};

const Home = ({ goLogin }) => {
  const { scrollY } = useScroll();
  const y1 = useTransform(scrollY, [0, 1000], [0, 300]);
  const y2 = useTransform(scrollY, [0, 1000], [0, -200]);

  return (
    <div className="theme-transition" style={{ minHeight: "100vh", position: "relative", overflow: "hidden" }}>
      {/* Dynamic Background Elements */}
      <motion.div style={{
        position: "absolute", top: "-10%", left: "-10%", width: "50vw", height: "50vw",
        background: "var(--accent-primary)", filter: "blur(120px)", opacity: 0.15, borderRadius: "50%", zIndex: 0, pointerEvents: "none",
        y: y1
      }} />
      <motion.div style={{
        position: "absolute", bottom: "-20%", right: "-10%", width: "60vw", height: "60vw",
        background: "var(--accent-secondary)", filter: "blur(150px)", opacity: 0.1, borderRadius: "50%", zIndex: 0, pointerEvents: "none",
        y: y2
      }} />

      <div style={{ position: "relative", zIndex: 10 }}>
        <Navbar goLogin={goLogin} />

        {/* Hero Section */}
        <motion.section
          variants={containerVariants}
          initial="hidden"
          animate="show"
          style={{ maxWidth: "1280px", margin: "0 auto", padding: "6rem 2rem 5rem", textAlign: "center" }}
        >
          <motion.div variants={itemVariants}>
            <span style={{
              display: "inline-flex", alignItems: "center", gap: "0.5rem", padding: "0.5rem 1.25rem", borderRadius: "999px",
              background: "var(--info-bg)", border: "1px solid var(--info-border)", fontSize: "0.85rem", fontWeight: 700, color: "var(--accent-primary)", marginBottom: "2rem"
            }}>
              The Future of Family Genetics
            </span>
          </motion.div>

          <motion.h1 variants={itemVariants} style={{
            fontSize: "clamp(3rem, 6vw, 5rem)", fontWeight: 900, lineHeight: 1.1, letterSpacing: "-0.04em", marginBottom: "1.5rem", color: "var(--text-primary)"
          }}>
            Secure Your Family's <br/>
            <span className="gradient-text">Genetic Legacy</span>
          </motion.h1>

          <motion.p variants={itemVariants} style={{
            fontSize: "1.25rem", color: "var(--text-secondary)", maxWidth: "700px", margin: "0 auto 3rem", lineHeight: 1.6
          }}>
            Analyze inherited health risks, build interactive family trees, and safeguard medical histories using state-of-the-art encryption and AI.
          </motion.p>

          <motion.div variants={itemVariants} style={{ display: "flex", justifyContent: "center", gap: "1.25rem", flexWrap: "wrap" }}>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={goLogin}
              className="premium-btn"
              style={{
                height: "56px", padding: "0 2.5rem", borderRadius: "16px", fontSize: "1.1rem", fontWeight: 700, cursor: "pointer"
              }}
            >
              Start Free Vault
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => document.getElementById("features")?.scrollIntoView({ behavior: "smooth" })}
              className="glass"
              style={{
                height: "56px", padding: "0 2.5rem", borderRadius: "16px", color: "var(--text-primary)", fontSize: "1.1rem", fontWeight: 700, cursor: "pointer", border: "1px solid var(--border-primary)"
              }}
            >
              Discover More
            </motion.button>
          </motion.div>
        </motion.section>

        {/* Features Grid */}
        <section id="features" style={{ maxWidth: "1280px", margin: "0 auto", padding: "5rem 2rem" }}>
          <div style={{ textAlign: "center", marginBottom: "4rem" }}>
            <h2 style={{ fontSize: "2.5rem", fontWeight: 800, color: "var(--text-primary)", letterSpacing: "-0.03em" }}>Core Capabilities</h2>
            <p style={{ color: "var(--text-secondary)", marginTop: "0.5rem", fontSize: "1.15rem" }}>Powerful tools designed for generational scale.</p>
          </div>

          <motion.div 
            variants={containerVariants}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: "-100px" }}
            style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "2rem" }}
          >
            {features.map((f, i) => (
              <motion.div key={i} variants={itemVariants} whileHover={{ y: -8 }} className="card-layer" style={{ padding: "2.5rem" }}>
                <div style={{
                  width: "48px", height: "48px", borderRadius: "12px", background: "var(--info-bg)", color: "var(--accent-primary)",
                  display: "flex", alignItems: "center", justifyContent: "center", marginBottom: "1.5rem"
                }}>
                  {f.icon}
                </div>
                <h3 style={{ fontSize: "1.3rem", fontWeight: 800, color: "var(--text-primary)", marginBottom: "0.75rem" }}>{f.title}</h3>
                <p style={{ fontSize: "1rem", color: "var(--text-secondary)", lineHeight: 1.6, margin: 0 }}>{f.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </section>

        {/* How It Works Steps */}
        <section id="how-it-works" style={{ maxWidth: "1280px", margin: "0 auto", padding: "5rem 2rem" }}>
          <div style={{ textAlign: "center", marginBottom: "4rem" }}>
            <h2 style={{ fontSize: "2.5rem", fontWeight: 800, color: "var(--text-primary)", letterSpacing: "-0.03em" }}>The Pathway</h2>
            <p style={{ color: "var(--text-secondary)", marginTop: "0.5rem", fontSize: "1.15rem" }}>From zero to complete genetic awareness.</p>
          </div>

          <motion.div 
            variants={containerVariants}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: "-100px" }}
            style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "2rem" }}
          >
            {steps.map((s, i) => (
              <motion.div key={i} variants={itemVariants} className="glass" style={{ padding: "2.5rem", borderRadius: "24px", position: "relative", overflow: "hidden" }}>
                <div className="gradient-text" style={{ fontSize: "4rem", fontWeight: 900, opacity: 0.15, position: "absolute", top: "-10px", right: "20px" }}>
                  {s.num}
                </div>
                <h3 style={{ fontSize: "1.2rem", fontWeight: 800, color: "var(--text-primary)", marginBottom: "0.75rem", position: "relative", zIndex: 1 }}>
                  {s.title}
                </h3>
                <p style={{ fontSize: "0.95rem", color: "var(--text-tertiary)", lineHeight: 1.6, margin: 0, position: "relative", zIndex: 1 }}>
                  {s.desc}
                </p>
              </motion.div>
            ))}
          </motion.div>
        </section>

        {/* Footer */}
        <footer className="glass" style={{
          borderTop: "1px solid var(--border-primary)", padding: "3rem 2rem", textAlign: "center", borderTopLeftRadius: "30px", borderTopRightRadius: "30px", borderBottom: "none"
        }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "0.75rem", marginBottom: "1rem" }}>
            <div style={{ 
              width: "32px", height: "32px", borderRadius: "8px", 
              background: "var(--accent-gradient)", display: "flex", 
              alignItems: "center", justifyContent: "center", color: "white" 
            }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 2v20"></path><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>
              </svg>
            </div>
            <span style={{ fontWeight: 800, fontSize: "1.25rem", letterSpacing: "-0.02em", color: "var(--text-primary)" }}>GeneVault</span>
          </div>
          <p style={{ fontSize: "0.9rem", color: "var(--text-tertiary)", margin: 0 }}>
            © {new Date().getFullYear()} GeneVault. Preserving the future.
          </p>
        </footer>
      </div>
    </div>
  );
};

export default Home;
