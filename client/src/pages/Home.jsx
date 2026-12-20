
import Navbar from "../components/Navbar";
import {
  Code2,
  Palette,
  Camera,
  Languages,
  Music2,
  BriefcaseBusiness,
  ArrowRight,
  Users,
  Repeat2,
  GraduationCap,
  Search,
  Handshake,
  Sparkles,
  CheckCircle2,
  BookOpen,
  Star,
} from "lucide-react";
import "../App.css";

const categories = [
  { icon: Code2, title: "Technology", description: "Programming, web development and software skills", color: "purple" },
  { icon: Palette, title: "Design", description: "UI/UX, graphic design and creative thinking", color: "pink" },
  { icon: BriefcaseBusiness, title: "Business", description: "Marketing, entrepreneurship and management", color: "orange" },
  { icon: Camera, title: "Photography", description: "Photography, editing and visual storytelling", color: "blue" },
  { icon: Music2, title: "Music", description: "Instruments, singing and music production", color: "green" },
  { icon: Languages, title: "Languages", description: "Communication and learning new languages", color: "yellow" },
];

const steps = [
  {
    number: "01",
    icon: Users,
    title: "Create Your Profile",
    description: "Showcase the skills you can teach and the skills you want to learn.",
  },
  {
    number: "02",
    icon: Search,
    title: "Find Your Match",
    description: "Discover people whose skills match your learning interests.",
  },
  {
    number: "03",
    icon: Handshake,
    title: "Exchange & Grow",
    description: "Connect with others and exchange knowledge through learning.",
  },
];

function Home() {
  return (
    <div className="home-page">
      <Navbar />

      <main>
        {/* HERO SECTION */}
        <section className="hero-section" id="home">
          <div className="hero-container">
            <div className="hero-left">
              <div className="hero-label">
                <Sparkles size={15} />
                A COMMUNITY BUILT ON SHARED KNOWLEDGE
              </div>

              <h1>
                Learn a Skill.
                <br />
                Share a Skill.
                <br />
                <span>Grow Together.</span>
              </h1>

              <p className="hero-description">
                Everyone has something valuable to teach.
                SkillSwap brings learners and skill sharers together
                to create meaningful learning experiences.
              </p>

              <div className="hero-actions">
                <a href="/register" className="primary-btn">
                  Get Started <ArrowRight size={18} />
                </a>
                <a href="#how-it-works" className="secondary-btn">
                  Discover How It Works
                </a>
              </div>

              <div className="hero-trust">
                <div className="trust-icon">
                  <Users size={20} />
                </div>
                <div>
                  <strong>Learn from people like you</strong>
                  <span>Share knowledge. Build connections.</span>
                </div>
              </div>
            </div>

            {/* RIGHT SIDE VISUAL */}
            <div className="hero-right">
              <div className="visual-background"></div>

              <div className="visual-heading">
                <span>THE SKILLS CIRCLE</span>
                <h3>Knowledge grows when shared.</h3>
              </div>

              <div className="visual-card visual-card-one">
                <div className="visual-icon purple-icon">
                  <Code2 size={25} />
                </div>
                <div>
                  <strong>Web Development</strong>
                  <span>HTML • CSS • React</span>
                </div>
                <CheckCircle2 className="visual-check" size={19} />
              </div>

              <div className="visual-card visual-card-two">
                <div className="visual-icon orange-icon">
                  <Palette size={25} />
                </div>
                <div>
                  <strong>UI / UX Design</strong>
                  <span>Design • Creativity</span>
                </div>
                <CheckCircle2 className="visual-check" size={19} />
              </div>

              <div className="visual-card visual-card-three">
                <div className="visual-icon blue-icon">
                  <Languages size={25} />
                </div>
                <div>
                  <strong>Communication</strong>
                  <span>Speaking • Languages</span>
                </div>
                <CheckCircle2 className="visual-check" size={19} />
              </div>

              <div className="visual-center">
                <div className="center-icon">
                  <GraduationCap size={43} />
                </div>
                <strong>SkillSwap</strong>
                <span>LEARN • SHARE • GROW</span>
              </div>

              <div className="floating-note note-top">
                <Star size={16} fill="currentColor" />
                Learn something new
              </div>

              <div className="floating-note note-bottom">
                <Repeat2 size={17} />
                Exchange knowledge
              </div>
            </div>
          </div>
        </section>

        {/* BENEFITS */}
        <section className="benefits-section">
          <div className="benefits-container">
            <div className="benefit-item">
              <div className="benefit-icon">
                <BookOpen size={23} />
              </div>
              <div>
                <h3>Learn Anything</h3>
                <p>Explore new skills</p>
              </div>
            </div>

            <div className="benefit-divider"></div>

            <div className="benefit-item">
              <div className="benefit-icon">
                <Repeat2 size={23} />
              </div>
              <div>
                <h3>Exchange Skills</h3>
                <p>Give and receive knowledge</p>
              </div>
            </div>

            <div className="benefit-divider"></div>

            <div className="benefit-item">
              <div className="benefit-icon">
                <Users size={23} />
              </div>
              <div>
                <h3>Build Connections</h3>
                <p>Connect with learners</p>
              </div>
            </div>
          </div>
        </section>

        {/* CATEGORIES */}
        <section className="categories-section" id="skills">
          <div className="section-container">
            <div className="section-heading">
              <span className="section-label">EXPLORE POSSIBILITIES</span>
              <h2>Discover Skills to <span>Exchange</span></h2>
              <p>
                Find your interest, share your expertise and discover
                something new every day.
              </p>
            </div>

            <div className="category-grid">
              {categories.map((category) => {
                const Icon = category.icon;

                return (
                  <div className="category-card" key={category.title}>
                    <div className={`category-icon ${category.color}`}>
                      <Icon size={25} />
                    </div>

                    <h3>{category.title}</h3>
                    <p>{category.description}</p>

                    <a href="/register" className="category-link">
                      Explore skills <ArrowRight size={16} />
                    </a>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section className="how-section" id="how-it-works">
          <div className="section-container">
            <div className="section-heading">
              <span className="section-label">GET STARTED</span>
              <h2>How <span>SkillSwap</span> Works</h2>
              <p>
                Start your skill exchange journey with three simple steps.
              </p>
            </div>

            <div className="steps-grid">
              {steps.map((step) => {
                const Icon = step.icon;

                return (
                  <div className="step-card" key={step.number}>
                    <div className="step-top">
                      <div className="step-icon">
                        <Icon size={27} />
                      </div>
                      <span>{step.number}</span>
                    </div>

                    <h3>{step.title}</h3>
                    <p>{step.description}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* CALL TO ACTION */}
        <section className="cta-section">
          <div className="cta-content">
            <span className="section-label">YOUR NEXT STEP STARTS HERE</span>
            <h2>Have a Skill? There's Someone Ready to Learn.</h2>
            <p>
              Join the SkillSwap community and turn your knowledge
              into someone else's opportunity.
            </p>

            <a href="/register" className="primary-btn cta-btn">
              Join SkillSwap <ArrowRight size={18} />
            </a>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="footer">
        <div className="footer-container">
          <div>
            <h3>Skill<span>Swap</span></h3>
            <p>A community where knowledge connects people.</p>
          </div>

          <div className="footer-right">
            <span>Learn. Share. Grow.</span>
            <p>© {new Date().getFullYear()} SkillSwap. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default Home;
