import { Binary, Calculator } from 'lucide-react';
import TabbedApp from '../../components/TabbedApp';
import EncodeApp from './EncodeApp';
import BaseApp from '../base/BaseApp';

// "Encode / Decode" hub: encoders (base64/url/jwt/hash/uuid) + number-base &
// byte-size converter.
export default function EncodeHub() {
  return (
    <TabbedApp
      ariaLabel="Encoding tools"
      tabs={[
        { id: 'encode', label: 'Encode / Decode', icon: Binary, Component: EncodeApp },
        { id: 'base', label: 'Base Convert', icon: Calculator, Component: BaseApp },
      ]}
    />
  );
}
