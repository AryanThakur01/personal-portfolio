import { Outlet, createRootRoute } from '@tanstack/react-router';
import { AskAryan } from '../components/ask-aryan';
import { BootLoader } from '../components/motion/boot-loader';
import { CommandPalette } from '../components/motion/command-palette';
import { SystemGlitch } from '../components/motion/system-glitch';
import { TooltipProvider } from '../components/tooltip';
import { Toaster } from '../components/ui/toaster';
import { MotionProvider } from '../hooks/use-motion-context';

export const Route = createRootRoute({
  component: RootComponent,
});

function RootComponent() {
  return (
    <MotionProvider>
      <TooltipProvider>
        <BootLoader />
        <CommandPalette />
        <SystemGlitch />
        <div id="app-shell" className="bg-bg min-h-screen text-text font-sans pt-12">
          <Outlet />
        </div>
        <Toaster />
        <AskAryan />
      </TooltipProvider>
    </MotionProvider>
  );
}
