import { IdlePanel } from './IdlePanel';

export function IdlePage() {
  return (
    <div className="fade-in mx-auto grid h-full max-w-xl place-items-center overflow-y-auto p-4">
      <div className="w-full">
        <h1 className="plate mx-auto mb-4 text-lg"><span className="text-gold">TREO MÁY</span></h1>
        <IdlePanel />
      </div>
    </div>
  );
}
