import eyeOffSvg from '../assets/icons/eye-off.svg?raw';
import eyeSvg from '../assets/icons/eye.svg?raw';
import infoSvg from '../assets/icons/info.svg?raw';
import lockSvg from '../assets/icons/lock.svg?raw';
import plusSvg from '../assets/icons/plus.svg?raw';
import shieldSvg from '../assets/icons/shield.svg?raw';
import slidersSvg from '../assets/icons/sliders.svg?raw';
import trashSvg from '../assets/icons/trash.svg?raw';
import logoSvg from '../assets/logo.svg?raw';

type IconName =
  | 'logo'
  | 'plus'
  | 'trash'
  | 'lock'
  | 'eye'
  | 'eyeOff'
  | 'info'
  | 'shield'
  | 'sliders';

const ICONS: Record<IconName, string> = {
  logo: logoSvg,
  plus: plusSvg,
  trash: trashSvg,
  lock: lockSvg,
  eye: eyeSvg,
  eyeOff: eyeOffSvg,
  info: infoSvg,
  shield: shieldSvg,
  sliders: slidersSvg,
};

export function createIcon(name: IconName): SVGElement {
  const parser = new DOMParser();
  const parsed = parser.parseFromString(ICONS[name], 'image/svg+xml');
  const svg = parsed.documentElement;
  return document.importNode(svg, true) as unknown as SVGElement;
}

export function hydrateIcons(root: ParentNode = document): void {
  for (const placeholder of root.querySelectorAll<HTMLElement>('[data-icon]')) {
    const name = placeholder.dataset.icon as IconName | undefined;
    if (name && name in ICONS) {
      placeholder.replaceChildren(createIcon(name));
    }
  }
}
