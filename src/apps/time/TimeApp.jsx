import { Timer as TimerIcon, Globe, Clock } from 'lucide-react';
import TabbedApp from '../../components/TabbedApp';
import TimerApp from '../timer/TimerApp';
import TimezoneApp from '../timezone/TimezoneApp';
import WorldClockApp from '../worldclock/WorldClockApp';

// "Time" hub: timer/stopwatch/pomodoro, timezone converter, world clock.
export default function TimeApp() {
  return (
    <TabbedApp
      ariaLabel="Time tools"
      tabs={[
        { id: 'converter', label: 'Converter', icon: Globe, Component: TimezoneApp },
        { id: 'clock', label: 'World Clock', icon: Clock, Component: WorldClockApp },
        { id: 'timer', label: 'Timer', icon: TimerIcon, Component: TimerApp, keepAlive: true },
      ]}
    />
  );
}
