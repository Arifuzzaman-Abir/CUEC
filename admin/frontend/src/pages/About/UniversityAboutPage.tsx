import React from 'react';
import {
  Building2,
  Compass,
  Target,
  BookOpen,
  Cpu,
  Home,
  Trophy,
  Utensils,
  Bus,
  MapPin,
  Award,
  CheckCircle2,
  Sparkles
} from 'lucide-react';

interface UniversityAboutPageProps {
  setActiveTab?: (tab: string) => void;
}

const FACILITIES = [
  {
    icon: Cpu,
    title: 'Modern Classrooms & Specialized Labs',
    description:
      'Air-conditioned multimedia classrooms alongside well-equipped computer, cybersecurity, physics, chemistry, electrical, mechanical, and textile engineering laboratories.'
  },
  {
    icon: BookOpen,
    title: 'Automated Central Library',
    description:
      'Extensive print collection, academic journals, thesis archives, and digital e-resource databases supporting undergraduate and postgraduate research.'
  },
  {
    icon: Home,
    title: 'Separate Residential Hostels',
    description:
      'Safe, well-managed on-campus residential halls with modern amenities separately arranged for male and female students.'
  },
  {
    icon: Trophy,
    title: 'Sports Grounds & Indoor Arena',
    description:
      'Expansive green campus fields for cricket, football, and athletics plus indoor games facilities supporting university-wide tournaments.'
  },
  {
    icon: Utensils,
    title: 'Campus Cafeteria & Common Rooms',
    description:
      'Hygienic campus dining spaces, dedicated student common rooms, and peaceful prayer facilities across the permanent campus.'
  },
  {
    icon: Bus,
    title: 'Transport, Health & Campus Safety',
    description:
      'Dedicated university bus routes connecting Dhaka and Savar, student health & medical support, fire-safety systems, and active student clubs.'
  }
];

const MILESTONES = [
  {
    year: 'August 6, 2002',
    title: 'Foundation of City University',
    detail:
      'Founded by late Alhaj Mockbul Hossain, MP (Founder Chairman), beginning with Computer Science & Engineering (CSE) and Business Administration (BBA).'
  },
  {
    year: 'Government & UGC Approved',
    title: 'Permanent Charter & Accreditation',
    detail:
      'Approved by the Government of Bangladesh and the University Grants Commission (UGC), receiving its Permanent Certificate in October 2013.'
  },
  {
    year: 'Permanent Campus',
    title: 'Khagan, Birulia, Savar, Dhaka',
    detail:
      'Purpose-built green campus housing faculties across Engineering, Science, Business, Agriculture, Law, and Arts & Humanities.'
  }
];

export const UniversityAboutPage: React.FC<UniversityAboutPageProps> = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-10 space-y-12">
      {/* Hero Section */}
      <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-[#500000] via-[#850000] to-[#D40000] text-white shadow-2xl border border-red-900/40">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center">
          <div className="lg:col-span-7 p-6 sm:p-10 space-y-5 relative z-10">

            <div className="flex items-center gap-4">
              <a
                href="https://cityuniversity.ac.bd/"
                target="_blank"
                rel="noopener noreferrer"
                className="w-16 h-16 rounded-2xl bg-white p-1.5 shadow-xl ring-2 ring-white/70 shrink-0 hover:scale-105 transition-transform flex items-center justify-center"
                title="Visit City University Official Website"
              >
                <img
                  src="/city-university-logo.jpg"
                  alt="City University Official Logo"
                  className="w-full h-full object-contain rounded-xl"
                />
              </a>
              <div>
                <h1 className="text-3xl sm:text-4xl font-extrabold font-heading tracking-tight">
                  About City University
                </h1>
                <p className="text-sm sm:text-base text-red-100 italic font-medium">
                  ...creating a culture of excellence
                </p>
              </div>
            </div>

            <p className="text-sm text-red-50/95 leading-relaxed max-w-2xl">
              Founded in 2002 by late Alhaj Mockbul Hossain, MP, City University is committed to accessible, high-standard higher education, scientific research, and vibrant co-curricular student leadership at its permanent green campus in Khagan, Birulia, Savar, Dhaka.
            </p>
          </div>

          <div className="lg:col-span-5 h-64 lg:h-full min-h-[280px] relative">
            <img
              src="/images/Cityuniversitynight_8d1ad3d9.png"
              alt="City University Permanent Campus"
              onError={(e) => {
                e.currentTarget.src = '/images/sports_field.jpg';
              }}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t lg:bg-gradient-to-r from-[#850000] via-[#850000]/30 to-transparent" />
            <div className="absolute bottom-4 left-4 right-4 bg-black/60 backdrop-blur-md rounded-xl p-3 border border-white/15 flex items-center gap-2.5 text-xs">
              <MapPin className="w-4 h-4 text-amber-300 shrink-0" />
              <span>Permanent Campus: Khagan, Birulia, Savar, Dhaka-1216</span>
            </div>
          </div>
        </div>
      </div>

      {/* Establishment & Heritage */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-neutral-200 dark:border-neutral-800 pb-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#D40000] dark:text-red-400 flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5" />
              Establishment & Institutional Heritage
            </span>
            <h2 className="text-2xl font-extrabold font-heading text-neutral-900 dark:text-white mt-1">
              Founded for Accessible Excellence Since 2002
            </h2>
          </div>
          <span className="text-xs font-mono px-3 py-1 rounded-full bg-red-50 dark:bg-red-950/60 text-[#D40000] dark:text-red-300 font-bold border border-red-200 dark:border-red-900">
            Established: August 6, 2002
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {MILESTONES.map((item) => (
            <div
              key={item.year}
              className="p-6 rounded-2xl bg-white dark:bg-[#17050E] border border-neutral-200 dark:border-[#380E1C] shadow-xs space-y-2.5"
            >
              <span className="inline-block px-2.5 py-1 rounded-lg bg-red-100 dark:bg-red-950/80 text-[#D40000] dark:text-red-300 text-xs font-extrabold uppercase">
                {item.year}
              </span>
              <h3 className="font-bold text-base text-neutral-900 dark:text-white font-heading">
                {item.title}
              </h3>
              <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed">
                {item.detail}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Vision & Mission */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Vision Card */}
        <div className="p-7 rounded-3xl bg-gradient-to-br from-red-50 to-white dark:from-[#210712] dark:to-[#14050D] border border-red-200 dark:border-[#4A1325] shadow-sm space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#D40000] text-white flex items-center justify-center shadow-md">
              <Compass className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#D40000] dark:text-red-400">
                Our Guiding Purpose
              </span>
              <h2 className="text-xl font-extrabold font-heading text-neutral-900 dark:text-white">
                University Vision
              </h2>
            </div>
          </div>

          <p className="text-sm text-neutral-700 dark:text-neutral-200 leading-relaxed">
            To <strong>&ldquo;create a culture of excellence&rdquo;</strong> in higher education, technological innovation, and scholarly research—developing capable, ethical, and forward-thinking graduates equipped to lead national and global socio-economic progress in the 21st century.
          </p>

          <div className="p-4 rounded-2xl bg-white/80 dark:bg-[#1A0810] border border-red-100 dark:border-red-950/60 flex items-start gap-2.5 text-xs text-neutral-600 dark:text-neutral-300">
            <Sparkles className="w-4 h-4 text-[#D40000] shrink-0 mt-0.5" />
            <span>
              Empowering future engineers, researchers, entrepreneurs, and community leaders through academic rigor and active campus life.
            </span>
          </div>
        </div>

        {/* Mission Card */}
        <div className="p-7 rounded-3xl bg-white dark:bg-[#17050E] border border-neutral-200 dark:border-[#380E1C] shadow-sm space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-amber-500 text-red-950 flex items-center justify-center shadow-md">
              <Target className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#D40000] dark:text-red-400">
                Core Commitments
              </span>
              <h2 className="text-xl font-extrabold font-heading text-neutral-900 dark:text-white">
                University Mission
              </h2>
            </div>
          </div>

          <ul className="space-y-2.5 text-xs sm:text-sm text-neutral-700 dark:text-neutral-300">
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
              <span>Uphold equal opportunity, transparency, and non-discrimination across all academic and student programs.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
              <span>Deliver quality higher education and practical research at an affordable cost while maintaining high instructional standards.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
              <span>Nurture an invigorating learning environment that encourages critical thinking and supports meritorious students from diverse backgrounds.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
              <span>Serve communities through outreach, skill-building workshops, and co-curricular student leadership.</span>
            </li>
          </ul>
        </div>
      </section>

      {/* Campus Facilities */}
      <section className="space-y-6">
        <div className="border-b border-neutral-200 dark:border-neutral-800 pb-4">
          <span className="text-xs font-bold uppercase tracking-wider text-[#D40000] dark:text-red-400 flex items-center gap-1.5">
            <Award className="w-3.5 h-3.5" />
            Campus Infrastructure & Student Life
          </span>
          <h2 className="text-2xl font-extrabold font-heading text-neutral-900 dark:text-white mt-1">
            University Facilities & Support Services
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {FACILITIES.map((fac) => {
            const Icon = fac.icon;
            return (
              <div
                key={fac.title}
                className="p-6 rounded-2xl bg-white dark:bg-[#17050E] border border-neutral-200 dark:border-[#380E1C] hover:border-red-400 dark:hover:border-red-600 transition-all shadow-xs space-y-3"
              >
                <div className="w-11 h-11 rounded-xl bg-[#FDF0F3] dark:bg-[#2C0A17] text-[#D40000] dark:text-[#E5486B] flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-base text-neutral-900 dark:text-white font-heading">
                  {fac.title}
                </h3>
                <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed">
                  {fac.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
