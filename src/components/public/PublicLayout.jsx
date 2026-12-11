import React from 'react';
import { Outlet } from 'react-router-dom';
import { MessageCircle } from 'lucide-react';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { useSiteData } from '../../context/SiteDataContext';

export function PublicLayout() {
  const { siteData } = useSiteData();
  const whatsapp = siteData.settings?.contact?.whatsapp;

  return (
    <div className="min-h-screen flex flex-col bg-[#080D1C] text-white">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />

      {whatsapp && (
        <a
          href={`https://wa.me/${whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(
            'Hello VarAm WebTech! I would like to discuss a website project.'
          )}`}
          target="_blank"
          rel="noreferrer"
          aria-label="Chat with VarAm WebTech on WhatsApp"
          className="fixed bottom-4 right-4 z-40 inline-flex items-center justify-center gap-2 w-11 h-11 sm:w-auto sm:h-auto sm:px-4 sm:py-3 rounded-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-xs shadow-xl shadow-emerald-950/50 transition-transform hover:scale-105"
        >
          <MessageCircle className="w-4 h-4" />
          <span className="hidden sm:inline">WhatsApp Us</span>
        </a>
      )}
    </div>
  );
}
