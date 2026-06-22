import { Camera } from 'lucide-react';

export default function VirtualTryOn() {
  return (
    <div className="max-w-4xl mx-auto px-6 py-12 text-center">
      <div className="card-luxury p-16">
        <Camera className="w-16 h-16 text-gold-400 mx-auto mb-6" />
        <h1 className="font-display text-4xl mb-4">Virtual Try-On</h1>
        <p className="text-gray-500 dark:text-gray-400 max-w-lg mx-auto mb-8">
          Experience our AR-powered virtual try-on module. See how our exquisite pieces look on you before you buy.
          This module integrates with WebAR / Three.js for production deployment.
        </p>
        <div className="aspect-video bg-luxury-charcoal/10 dark:bg-luxury-charcoal border-2 border-dashed border-gold-300/50 flex items-center justify-center rounded">
          <p className="text-gold-500 text-sm uppercase tracking-widest">AR Camera Preview — Coming Soon</p>
        </div>
        <button className="btn-gold mt-8" disabled>Launch AR Experience</button>
      </div>
    </div>
  );
}
