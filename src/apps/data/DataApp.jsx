import { Braces, Repeat } from 'lucide-react';
import TabbedApp from '../../components/TabbedApp';
import FormatApp from '../format/FormatApp';
import ConvertApp from '../convert/ConvertApp';

// "Data" hub: format (pretty/minify) + convert (JSON/YAML/CSV/XML…).
export default function DataApp() {
  return (
    <TabbedApp
      ariaLabel="Data tools"
      tabs={[
        { id: 'format', label: 'Format', icon: Braces, Component: FormatApp },
        { id: 'convert', label: 'Convert', icon: Repeat, Component: ConvertApp },
      ]}
    />
  );
}
