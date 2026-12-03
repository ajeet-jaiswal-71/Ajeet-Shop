import { useMemo, useState } from 'react';
import { ChefHat } from 'lucide-react';
import { useBusiness } from '../../context/BusinessContext';
import useAsync from '../../hooks/useAsync';
import { getPublicEquipment } from '../../services/cateringApi';
import ContactButtons from '../../components/ContactButtons';
import { EmptyState, ErrorState, Spinner } from '../../components/ui';

const TABS = [['all', 'All'], ['bhati', 'Bhati'], ['chari', 'Chari'], ['kadai', 'Kadai'], ['patila', 'Patila'], ['other', 'Other']];

export default function CateringPublic() {
  const b = useBusiness();
  const { data, loading, error, reload } = useAsync(getPublicEquipment, []);
  const [tab, setTab] = useState('all');
  const list = useMemo(() => (data || []).filter((e) => tab === 'all' || e.category === tab), [data, tab]);
  const tabs = TABS.filter(([k]) => k === 'all' || (data || []).some((e) => e.category === k));
  return (
    <>
      <section className="hero">
        <div className="mx-auto max-w-6xl px-4 py-16 text-center">
          <h1 className="text-3xl font-extrabold md:text-5xl">{b.cateringName}</h1>
          <p className="mt-3 text-lg text-brand-100">Catering equipment on rent for weddings, functions and events</p>
          <ContactButtons className="mt-6 justify-center" whatsappText="Hello Ajeet Catering Services, I would like to rent catering equipment." />
        </div>
      </section>
      <section id="equipment" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-12">
        <h2 className="text-2xl font-bold">Equipment, rates &amp; quantity</h2>
        <p className="mt-1 text-sm text-slate-500">Rates are per day, per piece. Final amount = rate &times; quantity &times; days.</p>
        {tabs.length > 2 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {tabs.map(([k, label]) => (
              <button key={k} onClick={() => setTab(k)} className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${tab === k ? 'bg-brand-600 text-white' : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-brand-50'}`}>{label}</button>
            ))}
          </div>
        )}
        {loading ? <Spinner /> : error ? <ErrorState message={error} onRetry={reload} /> : !list.length ? <EmptyState title="Equipment list coming soon" hint="Please call us for availability." /> : (
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {list.map((e) => (
              <div key={e._id} className="card card-hover flex flex-col">
                {e.imageUrl ? <img src={e.imageUrl} alt={e.name} loading="lazy" className="mb-3 h-36 w-full rounded-xl object-cover" />
                  : <div className="mb-3 flex h-36 items-center justify-center rounded-xl bg-gradient-to-br from-brand-50 to-accent-400/20 text-brand-600"><ChefHat className="h-10 w-10" /></div>}
                <p className="font-semibold">{e.name}</p>
                {e.sku && <p className="sku">SKU: {e.sku}</p>}
                <p className="mt-1 flex-1 text-sm text-slate-600">{e.description}</p>
                <div className="mt-3 flex items-end justify-between border-t pt-3">
                  <p className="price">&#8377;{e.rate}<span className="text-xs font-medium text-slate-500"> / {e.rateUnit === 'per day' ? 'day' : e.rateUnit}</span></p>
                  <span className="chip">Qty: {e.quantity}</span>
                </div>
                {e.inStock !== undefined && <p className={`mt-2 text-xs font-medium ${e.inStock ? 'text-green-700' : 'text-red-600'}`}>{e.inStock ? 'Available' : 'Currently rented out'}</p>}
                <a className="btn-success btn-sm mt-3" target="_blank" rel="noopener noreferrer"
                  href={`https://wa.me/91${b.whatsapp}?text=${encodeURIComponent(`Hello, I would like to rent ${e.name}${e.sku ? ` (SKU ${e.sku})` : ''}.`)}`}>Enquire on WhatsApp</a>
              </div>
            ))}
          </div>
        )}
      </section>
      <section id="contact" className="scroll-mt-20 border-t bg-white">
        <div className="mx-auto max-w-6xl px-4 py-12 text-center">
          <h2 className="text-2xl font-bold">Contact us for Catering Equipment Rental</h2>
          <p className="mt-2 text-slate-600">{b.address.join(', ')}</p>
          <p className="mt-1 text-slate-600">Mobile: {b.phones.join(' / ')} &bull; WhatsApp: {b.whatsapp}</p>
          <ContactButtons className="mt-5 justify-center" />
        </div>
      </section>
    </>
  );
}
