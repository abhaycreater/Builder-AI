// import React from 'react'

// const LoginLeft = () => {
//   return (
//     <div className="hidden lg:flex lg:w-2/5 bg-[url('/bg-img.png')] bg-cover bg-center bg-no-repeat flex-col justify-between p-12 shrink-0 select-none">
//       <div className='flex items-center gap-3'>
//         <img src="/logo.svg" alt="Logo" className='size-9.5 '/>
//         <span className='text-4xl font-medium text-white'>Builder AI</span>
//       </div>
//       <div>
//         <h2 className='text-3xl text-white font-medium leading-snug mb-3 tracking-tight'>Build your presence on web</h2>
//         <p className='text-zinc-300'>
//             Describe What you need, preview instantly, and costomize your site in real-time. React with clean JSX , verified layoutes, and instant code exports.
//         </p>
//         <p className='text-zinc-300 text-sm mt-12'>
//             {new Date().getFullYear()} BuilderAI
//         </p>
//       </div>
//     </div>
//   )
// }

// export default LoginLeft

import React from 'react';
import { SparklesIcon, ArrowUpRightIcon } from 'lucide-react';

const LoginLeft = () => {
  return (
    <div className="hidden lg:flex lg:w-2/5 xl:w-1/2 min-h-screen bg-[url('/bg-img.png')] bg-cover bg-center bg-no-repeat flex-col justify-between p-10 xl:p-14 shrink-0 select-none relative overflow-hidden">

      {/* Dark overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-zinc-950/80 via-zinc-950/50 to-black/80" />

      {/* Decorative glow */}
      <div className="absolute -top-32 -left-32 size-96 bg-red-600/20 rounded-full blur-3xl" />
      <div className="absolute -bottom-32 -right-32 size-96 bg-amber-500/20 rounded-full blur-3xl" />

      {/* Logo */}
      <div className="relative z-10 flex items-center gap-3">

        <img
          src="/logo.svg"
          alt="Builder AI Logo"
          className="size-10 object-contain"
        />

        <span className="text-3xl xl:text-4xl font-semibold tracking-tight text-white">
          Builder <span className="text-amber-400">AI</span>
        </span>

      </div>

      {/* Main content */}
      <div className="relative z-10 max-w-xl">

        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-white/20 bg-white/10 backdrop-blur-md mb-6">
          <SparklesIcon size={14} className="text-amber-400" />

          <span className="text-[10px] font-semibold tracking-widest text-white/90 uppercase">
            Build smarter with AI
          </span>
        </div>

        <h2 className="text-4xl xl:text-5xl font-semibold text-white leading-tight tracking-tight mb-5">
          Build your presence
          <br />
          on the <span className="text-amber-400">web.</span>
        </h2>

        <p className="text-zinc-300 text-sm xl:text-base leading-7 max-w-md">
          Describe what you need, preview instantly, and customize your site
          in real time. Generate clean JSX, verified layouts, and export
          production-ready code with the power of AI.
        </p>

        {/* Feature highlights */}
        <div className="flex flex-wrap gap-3 mt-8">

          <span className="px-3 py-2 rounded-lg bg-white/10 border border-white/10 text-xs text-zinc-200 backdrop-blur-sm">
            AI Website Generation
          </span>

          <span className="px-3 py-2 rounded-lg bg-white/10 border border-white/10 text-xs text-zinc-200 backdrop-blur-sm">
            Live Preview
          </span>

          <span className="px-3 py-2 rounded-lg bg-white/10 border border-white/10 text-xs text-zinc-200 backdrop-blur-sm">
            Code Export
          </span>

        </div>

      </div>

      {/* Footer */}
      <div className="relative z-10 flex items-center justify-between border-t border-white/20 pt-5">

        <p className="text-zinc-400 text-xs">
          © {new Date().getFullYear()} BuilderAI
        </p>

        <div className="flex items-center gap-1.5 text-zinc-400 text-xs">
          <span>Build something amazing</span>
          <ArrowUpRightIcon size={13} />
        </div>

      </div>

    </div>
  );
};

export default LoginLeft;
