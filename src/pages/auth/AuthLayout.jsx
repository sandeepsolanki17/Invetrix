export default function AuthLayout({ children }) {
  return (
    <div className="min-h-screen flex">
      {/* Left decorative panel */}
      <div className="hidden lg:flex flex-col justify-center items-center flex-1 bg-gradient-to-br from-sky-50 via-white to-blue-50 p-12 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-20 w-64 h-64 bg-accent rounded-full blur-3xl" />
          <div className="absolute bottom-20 right-20 w-80 h-80 bg-blue-400 rounded-full blur-3xl" />
        </div>
        <div className="relative z-10 text-center">
          <img src="/logo.png" alt="INVENTRIX" className="w-20 h-20 object-contain mx-auto mb-4" />
          <h1 className="text-4xl font-bold font-heading text-text-primary mb-2">INVENTRIX</h1>
          <p className="text-text-muted text-lg italic mb-10">Every stock move, mastered.</p>

          {/* Inventory illustration */}
          <div className="max-w-md mx-auto">
            <img
              src="/inventory-hero.png"
              alt="Warehouse inventory management"
              className="w-full rounded-2xl shadow-lg border border-brand-border"
            />
          </div>

          {/* Feature highlights */}
          <div className="mt-8 flex gap-6 justify-center text-sm text-text-muted">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-accent" />
              Real-time Tracking
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-emerald-500" />
              Smart Reordering
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-purple-500" />
              Analytics
            </div>
          </div>
        </div>
      </div>
      {/* Right form panel */}
      <div className="flex-1 flex items-center justify-center p-8 bg-white">
        <div className="w-full max-w-md">{children}</div>
      </div>
    </div>
  );
}
