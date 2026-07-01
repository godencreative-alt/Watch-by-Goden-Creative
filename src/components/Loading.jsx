const Loading = () => (
  <div className="flex justify-center items-center h-[60vh] w-full">
    <div className="flex flex-col items-center gap-4">
      <div className="flex gap-1.5">
        <span className="w-3 h-3 rounded-full bg-indigo animate-bounce" style={{ animationDelay: '0ms' }} />
        <span className="w-3 h-3 rounded-full bg-sakura animate-bounce" style={{ animationDelay: '150ms' }} />
        <span className="w-3 h-3 rounded-full bg-amber animate-bounce" style={{ animationDelay: '300ms' }} />
      </div>
      <p className="font-display text-xl tracking-wide neon-text">Loading</p>
    </div>
  </div>
);

export default Loading;
