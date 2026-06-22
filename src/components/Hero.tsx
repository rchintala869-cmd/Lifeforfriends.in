import friendsBg from '../assets/images/seven_male_friends_background_1782146365816.jpg';

export function Hero() {
  return (
    <div className="relative w-full h-[50vh] md:h-[60vh] flex flex-col items-center justify-center text-center overflow-hidden">
      {/* Background Image */}
      <div 
        className="absolute inset-0 bg-cover bg-center z-0"
        style={{ backgroundImage: `url(${friendsBg})` }}
      />
      
      {/* Dark Overlay for Sophisticated Dark theme */}
      <div className="absolute inset-0 bg-zinc-950/70 z-10" />

      {/* Content */}
      <div className="relative z-20 px-6 max-w-4xl mx-auto flex flex-col items-center">
        <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-zinc-100 mb-6 font-serif">
          Life for Friend
        </h1>
        <div className="w-24 h-1 bg-zinc-700/50 mb-8 rounded-full" />
        <blockquote className="text-lg md:text-2xl font-light italic text-zinc-300 leading-relaxed font-serif">
          "True friendship comes when the silence between two people is comfortable."
        </blockquote>
      </div>
      
      {/* Gradient fade to match page background */}
      <div className="absolute bottom-0 w-full h-32 bg-gradient-to-t from-zinc-950 to-transparent z-20" />
    </div>
  );
}
