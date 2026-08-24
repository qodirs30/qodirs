export const metadata = { title: 'Kamus Role Dev' };

const roles = [
  {
    emoji: '🎨',
    name: 'UI Designer',
    en: 'User Interface Designer',
    desc: 'Merancang tampilan visual: warna, tipografi, layout, komponen. Outputnya mockup & design system.',
    skills: ['Figma', 'Design System', 'Color Theory', 'Typography'],
    vibe: 'Yang bikin aplikasi lo keliatan mahal.',
  },
  {
    emoji: '🧭',
    name: 'UX Designer',
    en: 'User Experience Designer',
    desc: 'Memastikan produk nyaman dipakai: riset user, user flow, wireframe, usability testing.',
    skills: ['User Research', 'Wireframing', 'Prototyping', 'Information Architecture'],
    vibe: 'Yang bikin user gak bingung & gak kabur.',
  },
  {
    emoji: '🖥️',
    name: 'Frontend Developer',
    en: 'Client-side Developer',
    desc: 'Membangun antarmuka yang hidup: mengubah desain jadi kode, interaksi, animasi, responsif.',
    skills: ['HTML/CSS/JS', 'React/Next.js/Vue', 'Tailwind', 'API Integration'],
    vibe: 'Jembatan antara desain dan logika.',
  },
  {
    emoji: '⚙️',
    name: 'Backend Developer',
    en: 'Server-side Developer',
    desc: 'Membangun logika di balik layar: API, database, autentikasi, bisnis logic, keamanan.',
    skills: ['Node/Python/Go/PHP', 'Database SQL/NoSQL', 'REST/GraphQL', 'Auth & Security'],
    vibe: 'Dapur yang bikin semuanya jalan.',
  },
  {
    emoji: '📱',
    name: 'Mobile Developer',
    en: 'App Developer',
    desc: 'Membangun aplikasi iOS/Android. Native (Swift/Kotlin) atau cross-platform (Flutter/React Native).',
    skills: ['Flutter/React Native', 'Swift/Kotlin', 'Store Deployment', 'Push Notification'],
    vibe: 'Yang bikin produk ada di kantong user.',
  },
  {
    emoji: '🛠️',
    name: 'DevOps Engineer',
    en: 'Development Operations',
    desc: 'Mengotomatikan deploy, monitoring server, CI/CD, scaling infrastruktur.',
    skills: ['Docker', 'CI/CD', 'Cloud (AWS/GCP)', 'Monitoring'],
    vibe: 'Yang bikin app gak down pas rame.',
  },
  {
    emoji: '🧪',
    name: 'QA Engineer',
    en: 'Quality Assurance',
    desc: 'Memastikan aplikasi bebas bug: testing manual, automated test, edge case hunting.',
    skills: ['Test Automation', 'Cypress/Playwright', 'API Testing', 'Test Planning'],
    vibe: 'Penjaga geretan sebelum fitur rilis.',
  },
  {
    emoji: '📊',
    name: 'Data Engineer',
    en: 'Data Infrastructure',
    desc: 'Membangun pipeline data: collect, clean, simpan data dalam skala besar untuk analisis/AI.',
    skills: ['SQL/Python', 'ETL Pipeline', 'Spark', 'Data Warehouse'],
    vibe: 'Bensin untuk AI & analytics.',
  },
  {
    emoji: '🤖',
    name: 'AI/ML Engineer',
    en: 'Machine Learning Engineer',
    desc: 'Membangun & deploy model AI: training, fine-tuning, RAG, integrasi LLM ke produk.',
    skills: ['Python', 'PyTorch/TensorFlow', 'LLM APIs', 'Vector DB'],
    vibe: 'Paling dicari era vibe coding ini.',
  },
  {
    emoji: '🛡️',
    name: 'Security Engineer',
    en: 'Cybersecurity',
    desc: 'Melindungi sistem: penetration testing, audit keamanan, secure coding practices.',
    skills: ['OWASP', 'Ethical Hacking', 'Cryptography', 'Network Security'],
    vibe: 'Musuh para hacker.',
  },
  {
    emoji: '🚢',
    name: 'Product Manager',
    en: 'PM',
    desc: 'Menentukan WHAT to build & WHY: riset pasar, prioritas fitur, roadmap, koordinasi tim.',
    skills: ['Roadmapping', 'User Research', 'Analytics', 'Komunikasi'],
    vibe: 'Kapten kapal produk.',
  },
  {
    emoji: '✍️',
    name: 'Technical Writer',
    en: 'Docs Engineer',
    desc: 'Menulis dokumentasi: API docs, tutorial, README yang enak dibaca developer lain.',
    skills: ['Markdown', 'API Docs', 'Tutorial Design', 'Diagramming'],
    vibe: 'Pahlawan tanpa tanda jasa.',
  },
];

export default function RolesPage() {
  return (
    <div className="max-w-6xl mx-auto px-4 pt-12">
      <h1 className="text-3xl font-extrabold mb-2">Kamus Role Dev</h1>
      <p className="text-ink-soft mb-8">
        Kenali peran-peran di dunia pengembangan produk digital — siapa ngapain, skill apa
        yang dibutuhin.
      </p>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {roles.map((r) => (
          <article key={r.name} className="glass rounded-2xl p-6 flex flex-col hover:shadow-xl transition-shadow">
            <div className="text-3xl mb-3">{r.emoji}</div>
            <h2 className="font-bold text-lg">{r.name}</h2>
            <p className="text-xs text-primary-dark font-medium mb-2">{r.en}</p>
            <p className="text-sm text-ink-soft leading-relaxed flex-1">{r.desc}</p>

            <div className="flex flex-wrap gap-1.5 mt-4">
              {r.skills.map((s) => (
                <span
                  key={s}
                  className="bg-white/70 border border-slate-200 rounded-full px-2.5 py-0.5 text-xs text-ink-soft"
                >
                  {s}
                </span>
              ))}
            </div>

            <p className="mt-4 text-sm italic text-primary-dark">💡 {r.vibe}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
