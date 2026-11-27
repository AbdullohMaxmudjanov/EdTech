import { Link } from 'react-router-dom';
import { ArrowLeft, Compass } from 'lucide-react';
import { Button } from '../components/ui';

export default function NotFound() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-5 text-center">
      <Compass size={48} className="mb-5 text-gold-500" />
      <p className="eyebrow mb-2">404 — Page not found</p>
      <h1 className="font-display text-4xl font-bold text-navy-900 dark:text-white">This path is not on our map</h1>
      <p className="mt-3 max-w-md text-slate-500">The page you are looking for may have moved. Let's get you back to your education journey.</p>
      <Link to="/" className="mt-7"><Button size="lg"><ArrowLeft size={17} /> Back to home</Button></Link>
    </div>
  );
}
