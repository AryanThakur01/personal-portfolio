import { Outlet, createRootRoute } from '@tanstack/react-router';
import { AskAryan } from '../components/ask-aryan';
import { TooltipProvider } from '../components/tooltip';
import { Toaster } from '../components/ui/toaster';

export const Route = createRootRoute({
  component: RootComponent,
});

function RootComponent() {
  return (
    <TooltipProvider>
      <div className="bg-bg min-h-screen text-text font-sans pt-12">
        <Outlet />
      </div>
      <Toaster />
      <AskAryan />
    </TooltipProvider>
  );
}
