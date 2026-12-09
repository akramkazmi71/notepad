import { ShellProvider } from './main/store';
import AppShell from './main/AppShell';

// Composition root: the shared store wraps the routed app shell.
export default function App() {
  return (
    <ShellProvider>
      <AppShell />
    </ShellProvider>
  );
}
