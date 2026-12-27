import { useState, type FormEvent } from 'react';
import { useWorldStore } from '../../store/useWorldStore';
import {
  CONTACT,
  EDUCATION,
  EXPERIENCE,
  PROFILE,
  PROJECTS,
  SKILLS,
} from '../../data/portfolioData';
import { getSafeExternalUrl, isValidEmail, sanitizeText } from '../../utils/sanitize';

function ExternalLinkButton({ url, label }: { url: string; label: string }) {
  const safe = getSafeExternalUrl(url);
  if (!safe) {
    return (
      <span className="inline-flex items-center rounded-full bg-white/50 border border-white/70 px-3 py-1.5 text-[11px] font-medium text-[#7c72ab]">
        {label} (link pending)
      </span>
    );
  }
  return (
    <a
      href={safe}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1 rounded-full bg-white/80 border border-white px-3.5 py-1.5 text-xs font-semibold text-[#443c7a] hover:bg-white transition"
    >
      {label}
      <span aria-hidden="true">↗</span>
    </a>
  );
}

function ContactForm() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [honeypot, setHoneypot] = useState(''); // Spam trap
  const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');
  const [feedback, setFeedback] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (honeypot) return; // Silent drop for bots

    const cleanName = sanitizeText(name, 80);
    const cleanEmail = sanitizeText(email, 120);
    const cleanMessage = sanitizeText(message, 1200);

    if (!cleanName || !isValidEmail(cleanEmail) || cleanMessage.length < 8) {
      setStatus('error');
      setFeedback('Please enter your name, a valid email, and a message (at least 8 characters).');
      return;
    }

    const endpoint = getSafeExternalUrl(CONTACT.formEndpoint);
    if (endpoint && endpoint.startsWith('https://')) {
      try {
        setStatus('sending');
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ name: cleanName, email: cleanEmail, message: cleanMessage }),
        });
        if (!res.ok) throw new Error('Request failed');
        setStatus('success');
        setFeedback('Message sent! Thank you for reaching out.');
        setName('');
        setEmail('');
        setMessage('');
      } catch {
        setStatus('error');
        setFeedback('Could not reach the form endpoint right now. Please use the email link above.');
      }
      return;
    }

    // Zero-cost mailto fallback when no free-tier form endpoint is configured yet
    const subject = encodeURIComponent(`Portfolio Inquiry from ${cleanName}`);
    const body = encodeURIComponent(`${cleanMessage}\n\n— ${cleanName} (${cleanEmail})`);
    window.location.href = `mailto:${CONTACT.email}?subject=${subject}&body=${body}`;
    setStatus('success');
    setFeedback('Opened your email app with your sanitized message draft.');
  };

  return (
    <form onSubmit={handleSubmit} className="mt-4 space-y-3" noValidate>
      {/* Hidden honeypot against automated spam bots */}
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        value={honeypot}
        onChange={(e) => setHoneypot(e.target.value)}
        className="hidden"
        aria-hidden="true"
      />
      <div className="grid sm:grid-cols-2 gap-3">
        <input
          type="text"
          placeholder="Your name"
          value={name}
          maxLength={80}
          onChange={(e) => setName(e.target.value)}
          className="w-full rounded-xl bg-white/75 border border-white px-3.5 py-2.5 text-sm text-[#352f61] placeholder-[#7f76ad] focus:outline-none focus:ring-2 focus:ring-[#9c8ef2]"
        />
        <input
          type="email"
          placeholder="Your email"
          value={email}
          maxLength={120}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full rounded-xl bg-white/75 border border-white px-3.5 py-2.5 text-sm text-[#352f61] placeholder-[#7f76ad] focus:outline-none focus:ring-2 focus:ring-[#9c8ef2]"
        />
      </div>
      <textarea
        rows={3}
        placeholder="Write your message…"
        value={message}
        maxLength={1200}
        onChange={(e) => setMessage(e.target.value)}
        className="w-full rounded-xl bg-white/75 border border-white px-3.5 py-2.5 text-sm text-[#352f61] placeholder-[#7f76ad] focus:outline-none focus:ring-2 focus:ring-[#9c8ef2] resize-none"
      />
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="submit"
          disabled={status === 'sending'}
          className="rounded-full bg-gradient-to-r from-[#6c7bff] via-[#9273f5] to-[#df83d8] px-6 py-2 text-sm font-semibold text-white shadow-sm hover:scale-[1.02] disabled:opacity-60 transition cursor-pointer"
        >
          {status === 'sending' ? 'Sending…' : 'Send Message'}
        </button>
        {feedback && (
          <p className={`text-xs ${status === 'error' ? 'text-[#b5406b]' : 'text-[#31736b]'}`}>
            {feedback}
          </p>
        )}
      </div>
    </form>
  );
}

export default function PortfolioModal() {
  const modal = useWorldStore((s) => s.modal);
  const openModal = useWorldStore((s) => s.openModal);
  const activeSkillId = useWorldStore((s) => s.activeSkillId);
  const setActiveSkillId = useWorldStore((s) => s.setActiveSkillId);

  if (!modal) return null;

  const selectedProject =
    modal.type === 'project-detail'
      ? PROJECTS.find((p) => p.id === modal.projectId) ?? PROJECTS[0]
      : null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2e2654]/28 backdrop-blur-sm">
      <div className="glass-panel relative w-full max-w-2xl max-h-[86vh] overflow-y-auto rounded-3xl p-6 sm:p-7 animate-fade-up">
        <button
          type="button"
          onClick={() => openModal(null)}
          aria-label="Close panel"
          className="sticky top-0 float-right flex h-8 w-8 items-center justify-center rounded-full bg-white/75 text-[#433b72] hover:bg-white shadow-sm cursor-pointer"
        >
          ✕
        </button>

        {/* ABOUT ME */}
        {modal.type === 'about' && (
          <div className="space-y-4">
            <h2 className="font-display text-2xl font-semibold text-[#332c5c]">About Trishita</h2>
            <p className="text-sm leading-relaxed text-[#463e73]">{PROFILE.shortBio}</p>
            <p className="text-xs italic text-[#6c629c] bg-white/45 rounded-xl p-3 border border-white/60">
              {PROFILE.aboutSummary}
            </p>
            <div>
              <h3 className="font-display text-sm font-semibold text-[#3f376e] mb-2">Interests</h3>
              <div className="flex flex-wrap gap-2">
                {PROFILE.interests.map((item) => (
                  <span key={item} className="rounded-full bg-white/70 border border-white px-3 py-1 text-xs text-[#4a4180]">
                    {item}
                  </span>
                ))}
              </div>
            </div>
            <div>
              <h3 className="font-display text-sm font-semibold text-[#3f376e] mb-2">Personality</h3>
              <div className="flex flex-wrap gap-2">
                {PROFILE.personalityTraits.map((item) => (
                  <span key={item} className="rounded-full bg-[#eee7ff] px-3 py-1 text-xs font-medium text-[#544896]">
                    {item}
                  </span>
                ))}
              </div>
            </div>
            <p className="text-xs italic text-[#6c629c] bg-white/45 rounded-xl p-3 border border-white/60">
              Aspirations: {PROFILE.aspirations}
            </p>
          </div>
        )}

        {/* SKILLS */}
        {modal.type === 'skills' && (
          <div className="space-y-4">
            <h2 className="font-display text-2xl font-semibold text-[#332c5c]">Technical Skills</h2>
            <p className="text-xs text-[#645a96]">
              Click any floating 3D crystal orb on Skills Island or choose one below to inspect.
            </p>
            <div className="grid sm:grid-cols-2 gap-3">
              {SKILLS.map((skill) => {
                const selected = activeSkillId === skill.id;
                return (
                  <button
                    key={skill.id}
                    type="button"
                    onClick={() => setActiveSkillId(skill.id)}
                    className={`rounded-2xl p-4 text-left border transition cursor-pointer ${
                      selected
                        ? 'bg-white/85 border-[#9587ea] shadow-sm'
                        : 'bg-white/50 border-white/70 hover:bg-white/75'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display text-sm font-semibold text-[#332c5c] flex items-center gap-2">
                        <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: skill.color }} />
                        {skill.name}
                      </span>
                      <span className="text-[10px] font-medium text-[#6f64a8]">{skill.category}</span>
                    </div>
                    <p className="mt-1.5 text-xs text-[#544b82] leading-relaxed">{skill.note}</p>
                    <p className="mt-1 text-[10px] italic text-[#7a70aa]">{skill.levelLabel}</p>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* PROJECTS LIST */}
        {modal.type === 'projects' && (
          <div className="space-y-4">
            <h2 className="font-display text-2xl font-semibold text-[#332c5c]">Projects</h2>
            <p className="text-xs text-[#645a96]">
              Select any project card to view its problem statement, tech stack, and editable links.
            </p>
            <div className="grid sm:grid-cols-2 gap-3">
              {PROJECTS.map((project) => (
                <button
                  key={project.id}
                  type="button"
                  onClick={() => openModal({ type: 'project-detail', projectId: project.id })}
                  className="rounded-2xl p-4 text-left bg-white/58 border border-white/75 hover:bg-white/85 transition cursor-pointer"
                >
                  <div className="h-1.5 w-12 rounded-full mb-3" style={{ backgroundColor: project.accentColor }} />
                  <h3 className="font-display text-sm font-semibold text-[#332c5c]">{project.title}</h3>
                  <p className="mt-1 text-xs text-[#584f86]">{project.tagline}</p>
                  <span className="mt-3 inline-block text-[11px] font-semibold text-[#5e52a8]">
                    Inspect details →
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* PROJECT DETAIL */}
        {modal.type === 'project-detail' && selectedProject && (
          <div className="space-y-4">
            <button
              type="button"
              onClick={() => openModal({ type: 'projects' })}
              className="text-xs font-medium text-[#5e52a8] hover:underline cursor-pointer"
            >
              ← Back to all projects
            </button>
            <div className="h-1.5 w-16 rounded-full" style={{ backgroundColor: selectedProject.accentColor }} />
            <h2 className="font-display text-2xl font-semibold text-[#332c5c]">
              {selectedProject.title}
            </h2>
            <p className="text-sm text-[#4a4278]">{selectedProject.tagline}</p>

            <div className="space-y-3 text-sm text-[#463e73]">
              <div className="rounded-2xl bg-white/55 border border-white/70 p-3.5">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#685ea0] mb-1">Overview</div>
                <p className="text-xs leading-relaxed">{selectedProject.description}</p>
              </div>
              <div className="rounded-2xl bg-white/55 border border-white/70 p-3.5">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#685ea0] mb-1">Problem Statement</div>
                <p className="text-xs leading-relaxed">{selectedProject.problemStatement}</p>
              </div>
              <div className="rounded-2xl bg-white/55 border border-white/70 p-3.5">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#685ea0] mb-1">My Contribution</div>
                <p className="text-xs leading-relaxed">{selectedProject.contribution}</p>
              </div>
            </div>

            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#685ea0] mb-2">Technologies</div>
              <div className="flex flex-wrap gap-1.5">
                {selectedProject.technologies.map((tech) => (
                  <span key={tech} className="rounded-full bg-white/75 border border-white px-3 py-1 text-xs text-[#453d78]">
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-dashed border-[#a69ae0] bg-white/40 p-4 text-center text-xs text-[#665c96]">
              Visuals: {selectedProject.visualNote}
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              <ExternalLinkButton url={selectedProject.githubUrl} label="GitHub Repo" />
              <ExternalLinkButton url={selectedProject.liveUrl} label="Live Demo" />
            </div>
          </div>
        )}

        {/* EDUCATION */}
        {modal.type === 'education' && (
          <div className="space-y-4">
            <h2 className="font-display text-2xl font-semibold text-[#332c5c]">Education</h2>
            <div className="space-y-3">
              {EDUCATION.map((edu) => (
                <div key={edu.id} className="rounded-2xl bg-white/58 border border-white/75 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-lg font-semibold text-[#332c5c]">{edu.degree}</h3>
                    <span className="text-[11px] font-medium text-[#6c629c]">{edu.period}</span>
                  </div>
                  <p className="text-xs font-medium text-[#544b86] mt-0.5">{edu.institution}</p>
                  <p className="text-xs text-[#685e99] mt-1">Focus: {edu.focus}</p>
                  <ul className="mt-2 list-disc list-inside text-xs text-[#544b82] space-y-1">
                    {edu.highlights.map((h) => (
                      <li key={h}>{h}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* CAREER */}
        {modal.type === 'career' && (
          <div className="space-y-4">
            <h2 className="font-display text-2xl font-semibold text-[#332c5c]">Career & Internships</h2>
            <div className="space-y-3">
              {EXPERIENCE.map((exp) => (
                <div key={exp.id} className="rounded-2xl bg-white/58 border border-white/75 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-base font-semibold text-[#332c5c] flex items-center gap-2">
                      <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: exp.accentColor }} />
                      {exp.organization}
                    </h3>
                    <span className="text-[11px] font-medium text-[#6c629c]">{exp.period}</span>
                  </div>
                  <p className="text-xs font-medium text-[#544b86] mt-0.5">
                    {exp.role} · {exp.location}
                  </p>
                  <p className="text-xs text-[#534a80] mt-2 leading-relaxed">{exp.summary}</p>
                  <ul className="mt-2 list-disc list-inside text-xs text-[#544b82] space-y-1">
                    {exp.highlights.map((h) => (
                      <li key={h}>{h}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* CONTACT */}
        {modal.type === 'contact' && (
          <div className="space-y-3">
            <h2 className="font-display text-2xl font-semibold text-[#332c5c]">Contact Trishita</h2>
            <p className="text-xs text-[#5f558f]">
              Links and contact form include input sanitization and spam protection. Replace placeholder links in{' '}
              <code className="bg-white/65 px-1.5 py-0.5 rounded">src/data/portfolioData.ts</code>.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <ExternalLinkButton url={`mailto:${CONTACT.email}`} label="Email" />
              <ExternalLinkButton url={CONTACT.linkedinUrl} label="LinkedIn" />
              <ExternalLinkButton url={CONTACT.githubUrl} label="GitHub" />
              <ExternalLinkButton url={CONTACT.resumeUrl} label="Resume PDF" />
            </div>
            <ContactForm />
          </div>
        )}
      </div>
    </div>
  );
}
