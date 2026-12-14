// Flair registry: maps a theme id → its { LogoMark, Flair } module. Adding a
// character theme means adding its module file + one import line here.
import { useShell } from '../../main/store';

import * as spiderman from './spiderman';
import * as batman from './batman';
import * as superman from './superman';
import * as wonderwoman from './wonderwoman';
import * as flash from './flash';
import * as greenlantern from './greenlantern';
import * as cyborg from './cyborg';
import * as nightwing from './nightwing';
import * as justiceleague from './justiceleague';
import * as ironman from './ironman';
import * as captainamerica from './captainamerica';
import * as thor from './thor';
import * as avengers from './avengers';
import * as daredevil from './daredevil';
import * as deadpool from './deadpool';
import * as wolverine from './wolverine';
import * as drstrange from './drstrange';
import * as deathstroke from './deathstroke';
import * as darkseid from './darkseid';
import * as thanos from './thanos';
import * as drdoom from './drdoom';
import * as lightningmcqueen from './lightningmcqueen';
import * as optimusprime from './optimusprime';
import * as joker from './joker';
import * as venom from './venom';

const MODULES = [
  spiderman, batman, superman, wonderwoman, flash, greenlantern, cyborg,
  nightwing, justiceleague, ironman, captainamerica, thor, avengers, daredevil,
  deadpool, wolverine, drstrange, deathstroke, darkseid, thanos, drdoom,
  lightningmcqueen, optimusprime, joker, venom,
];

const FLAIR = Object.fromEntries(MODULES.map((m) => [m.id, m]));

// The themed header glyph for a theme, or null if it has no flair module.
export function themeLogoMark(themeId) {
  return FLAIR[themeId]?.LogoMark ?? null;
}

// Renders the active theme's animated header flair inside a lane that clips it
// to the header box and sits behind the controls. Returns nothing otherwise.
export function ThemeFlair() {
  const { activeThemeId } = useShell();
  const mod = FLAIR[activeThemeId];
  if (!mod?.Flair) return null;
  const Flair = mod.Flair;
  return (
    <div className="flair-lane" aria-hidden="true">
      <Flair />
    </div>
  );
}
