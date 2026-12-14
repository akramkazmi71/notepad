import { ListOrdered, ArrowDownUp } from 'lucide-react';
import TabbedApp from '../../components/TabbedApp';
import ListApp from '../list/ListApp';
import SortApp from '../sort/SortApp';

// "Lines" hub: list converter + sort/dedupe — both operate on lines/lists.
export default function LinesApp() {
  return (
    <TabbedApp
      ariaLabel="Line tools"
      tabs={[
        { id: 'list', label: 'List Converter', icon: ListOrdered, Component: ListApp },
        { id: 'sort', label: 'Sort & Dedupe', icon: ArrowDownUp, Component: SortApp },
      ]}
    />
  );
}
