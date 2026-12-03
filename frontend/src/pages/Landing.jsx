import { Link } from 'react-router-dom';
import { Printer, ChefHat, MapPin, Phone, MessageCircle, ArrowRight } from 'lucide-react';
import { useBusiness } from '../context/BusinessContext';

export default function Landing() {
  const b = useBusiness();
  return (
    <div className="min-h-screen bg-gradient-to-b from-brand-50 via-white to-slate-50">
      <section className="hero">
        <div className="mx-auto max-w-4xl px-4 py-16 text-center md:py-24">
          <span className="inline-block rounded-full bg-white/15 px-3 py-1 text-xs font-semibold tracking-wide text-brand-100">DEHRADUN &bull; SUDHOWALA</span>
          <h1 className="mt-4 text-4xl font-extrabold md:text-6xl">{b.name}</h1>
          <p className="mx-auto mt-4 max-w-xl text-lg text-brand-100">Printing, documentation, digital services and catering equipment on rent - all in one place.</p>
          <p className="mt-4 flex items-center justify-center gap-1 text-sm text-brand-200"><MapPin className="h-4 w-4" />{b.address.slice(1, 4).join(', ')}</p>
        </div>
      </section>
      <div className="mx-auto -mt-10 max-w-4xl px-4 pb-12">
        <div className="grid gap-5 md:grid-cols-2">
          <Link to="/shop" className="card card-hover group">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-brand-600 text-white"><Printer className="h-6 w-6" /></span>
            <h2 className="mt-4 text-xl font-semibold">Printing &amp; Digital Services</h2>
            <p className="mt-1 text-sm text-slate-600">Printouts, photocopy, lamination, PAN, Aadhaar, scanning, form filling and more. See rates, request online and track status.</p>
            <p className="mt-4 flex items-center gap-1 text-sm font-semibold text-brand-700">Open shop <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" /></p>
          </Link>
          <Link to="/catering" className="card card-hover group">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-accent-500 text-slate-900"><ChefHat className="h-6 w-6" /></span>
            <h2 className="mt-4 text-xl font-semibold">Catering Equipment Rental</h2>
            <p className="mt-1 text-sm text-slate-600">Bhati, chari, kadai, patila and more on rent. See per-day rates and quantity available.</p>
            <p className="mt-4 flex items-center gap-1 text-sm font-semibold text-brand-700">View equipment &amp; rates <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" /></p>
          </Link>
        </div>
        <div className="mt-8 flex flex-col items-center justify-center gap-3 text-sm text-slate-600 sm:flex-row sm:gap-6">
          <a href={`tel:+91${b.phones[0]}`} className="flex items-center gap-1.5 hover:text-brand-700"><Phone className="h-4 w-4" />{b.phones.join(' / ')}</a>
          <a href={b.whatsappLink} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 hover:text-green-700"><MessageCircle className="h-4 w-4" />WhatsApp {b.whatsapp}</a>
        </div>
        <p className="mt-6 text-center text-xs text-slate-400"><Link to="/admin/login">Staff login</Link></p>
      </div>
    </div>
  );
}
