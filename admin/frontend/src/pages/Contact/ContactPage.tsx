import React, { useState } from 'react';
import { Mail, Phone, MapPin, Send, CheckCircle, Clock, Globe, Shield } from 'lucide-react';
import { Button } from '../../components/Button/index.ts';
import { Card } from '../../components/Card/index.ts';

export const ContactPage: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('General Inquiry');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !message) return;
    setSubmitted(true);
    setTimeout(() => {
      setName('');
      setEmail('');
      setMessage('');
      setSubmitted(false);
    }, 4000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Page Header */}
      <div className="text-center space-y-3 max-w-3xl mx-auto">
        <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-red-100 text-[#D40000] dark:bg-red-950/60 dark:text-red-300">
          Official Support & Inquiries
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-neutral-900 dark:text-white">
          Contact Student Affairs & Club Councils
        </h1>
        <p className="text-neutral-600 dark:text-neutral-300 text-sm sm:text-base">
          Have queries about Computer Club wings, cultural registrations, or leadership? Get in touch with our club directors and administration.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Contact Info Cards */}
        <div className="space-y-4">
          <Card className="p-6 space-y-4">
            <h3 className="text-lg font-bold text-neutral-900 dark:text-white flex items-center gap-2">
              <MapPin className="w-5 h-5 text-[#D40000]" />
              Campus Location
            </h3>
            <p className="text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed">
              City University Permanent Campus<br />
              Khagan, Birulia, Savar, Dhaka-1216, Bangladesh
            </p>
          </Card>

          <Card className="p-6 space-y-4">
            <h3 className="text-lg font-bold text-neutral-900 dark:text-white flex items-center gap-2">
              <Mail className="w-5 h-5 text-[#D40000]" />
              Official Emails
            </h3>
            <ul className="text-sm text-neutral-600 dark:text-neutral-300 space-y-2">
              <li><strong className="text-neutral-800 dark:text-neutral-200">Central Affairs:</strong> info@cityuniversity.edu.bd</li>
              <li><strong className="text-neutral-800 dark:text-neutral-200">Computer Club:</strong> computerclub@cityuniversity.edu</li>
              <li><strong className="text-neutral-800 dark:text-neutral-200">Events & Clubs:</strong> events@cityuniversity.edu</li>
            </ul>
          </Card>

          <Card className="p-6 space-y-4">
            <h3 className="text-lg font-bold text-neutral-900 dark:text-white flex items-center gap-2">
              <Phone className="w-5 h-5 text-[#D40000]" />
              Hotlines & Hours
            </h3>
            <ul className="text-sm text-neutral-600 dark:text-neutral-300 space-y-2">
              <li><strong className="text-neutral-800 dark:text-neutral-200">Helpdesk:</strong> +880 1819-800300</li>
              <li><strong className="text-neutral-800 dark:text-neutral-200">Office Hours:</strong> Sunday – Thursday, 9:00 AM – 5:00 PM</li>
            </ul>
          </Card>

          {/* Official Varsity Portal Link Card */}
          <Card className="p-6 border-red-200/80 dark:border-red-900/60 bg-gradient-to-br from-red-50/50 to-white dark:from-red-950/20 dark:to-[#16060D] space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-white p-1 shadow-sm ring-1 ring-red-200 dark:ring-red-900 flex items-center justify-center shrink-0">
                <img src="/city-university-logo.jpg" alt="City University Logo" className="w-full h-full object-contain rounded-full" />
              </div>
              <div>
                <h4 className="font-bold text-sm text-neutral-900 dark:text-white">Official University Web</h4>
                <p className="text-xs text-neutral-500 dark:text-neutral-400">Main varsity academic portal</p>
              </div>
            </div>
            <a
              href="https://cityuniversity.ac.bd/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-between w-full px-3.5 py-2 rounded-xl bg-[#D40000] hover:bg-[#A30000] text-white text-xs font-bold transition-all shadow-xs"
              title="Visit City University Official Website: https://cityuniversity.ac.bd/"
            >
              <span>Visit cityuniversity.ac.bd</span>
              <Globe className="w-3.5 h-3.5 ml-2" />
            </a>
          </Card>
        </div>

        {/* Contact Form */}
        <Card className="p-6 sm:p-8 lg:col-span-2">
          {submitted ? (
            <div className="text-center py-12 space-y-4">
              <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
                <CheckCircle className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold text-neutral-900 dark:text-white">Message Dispatched Successfully</h3>
              <p className="text-sm text-neutral-600 dark:text-neutral-300 max-w-md mx-auto">
                Thank you for reaching out. The relevant club controller or administrative office will respond to your university email within 24–48 hours.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <h2 className="text-xl font-bold text-neutral-900 dark:text-white">Send Us a Direct Message</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1.5">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Md Arifuzzaman"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-800/80 text-sm focus:ring-2 focus:ring-[#D40000] focus:border-transparent outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1.5">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="student@cityuniversity.edu"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-800/80 text-sm focus:ring-2 focus:ring-[#D40000] focus:border-transparent outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1.5">
                  Subject Category
                </label>
                <select
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-800/80 text-sm focus:ring-2 focus:ring-[#D40000] focus:border-transparent outline-none"
                >
                  <option value="General Inquiry">General Club Inquiry</option>
                  <option value="Computer Club">Computer Club (Programming / Cyber / Research)</option>
                  <option value="Events & Clubs">Events & Clubs (Sports / Cultural / Tour)</option>
                  <option value="Event Ticketing">Event Registration & Ticketing Assistance</option>
                  <option value="Executive Membership">Executive & Controller Applications</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1.5">
                  Message Description *
                </label>
                <textarea
                  required
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Detail your question, inquiry, or feedback..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-800/80 text-sm focus:ring-2 focus:ring-[#D40000] focus:border-transparent outline-none resize-none"
                />
              </div>

              <div className="pt-2">
                <Button type="submit" variant="primary" icon={<Send className="w-4 h-4" />}>
                  Dispatch Message
                </Button>
              </div>
            </form>
          )}
        </Card>
      </div>
    </div>
  );
};
