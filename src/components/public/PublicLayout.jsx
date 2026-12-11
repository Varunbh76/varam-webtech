import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { MessageCircle } from 'lucide-react';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { useSiteData } from '../../context/SiteDataContext';

export function PublicLayout() {
  const { siteData } = useSiteData();
  const location = useLocation();
  const whatsapp = siteData.settings?.contact?.whatsapp;

  return (
    <div className="min-h-screen flex flex-col bg-[#080D1C] text-white">
      <Navbar />
      <main className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.28, ease: 'easeOut' }}
          >
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </main>
      <Footer />

      {whatsapp && (
        <motion.a
          href={`https://wa.me/${whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(
            'Hello VarAm WebTech! I would like to discuss a website project.'
          )}`}
          target="_blank"
          rel="noreferrer"
          aria-label="Chat with VarAm WebTech on WhatsApp"
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          whileHover={{ scale: 1.07 }}
          whileTap={{ scale: 0.95 }}
          transition={{ duration: 0.3 }}
          className="fixed bottom-4 right-4 z-40 inline-flex items-center justify-center gap-2 w-11 h-11 sm:w-auto sm:h-auto sm:px-4 sm:py-3 rounded-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-xs shadow-xl shadow-emerald-950/50"
        >
          <span className="absolute inset-0 rounded-full bg-emerald-400/40 animate-ping pointer-events-none" />
          <MessageCircle className="w-4 h-4 relative z-10" />
          <span className="hidden sm:inline relative z-10">WhatsApp Us</span>
        </motion.a>
      )}
    </div>
  );
}
