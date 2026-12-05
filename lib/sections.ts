// Product sections and categories. Category ids are the `category` values in the Supabase
// products table, plus two derived from titles (firewall, wifi-access-points).
// Any new database category not listed here still appears, under "accessories".

export interface Section {
  id: string;
  title: string;
  blurb: string;
  service: string; // /services/<service> and the contact form's service field
  notes: string[]; // what to share for an accurate quote
  cats: [id: string, title: string][];
}

export const SECTIONS: Section[] = [
  {
    id: 'computers',
    title: 'Laptops & Computers',
    blurb: 'New and refurbished laptops, desktops and monitors.',
    service: 'hardware-procurement',
    notes: ['Quantity', 'Processor, memory and storage', 'Operating system needed', 'Warranty period'],
    cats: [
      ['new-laptop', 'New Laptops'],
      ['laptop', 'Refurbished Laptops'],
      ['new-desktop', 'New Desktops'],
      ['desktop', 'Refurbished Desktops'],
      ['monitor', 'Monitors'],
    ],
  },
  {
    id: 'security',
    title: 'CCTV & Security',
    blurb: 'CCTV cameras, NVR/DVR, biometric attendance and security devices.',
    service: 'cctv-surveillance',
    notes: ['Number of cameras or devices', 'Indoor or outdoor', 'Days of recording needed', 'Cable distance and installation'],
    cats: [
      ['cctv-camera', 'CCTV Cameras'],
      ['cctv', 'NVR, DVR & CCTV Accessories'],
      ['biometric', 'Biometric & Access Control'],
      ['security-systems', 'Alarms, Locks & Security Devices'],
    ],
  },
  {
    id: 'networking',
    title: 'Networking',
    blurb: 'Firewalls, switches, WiFi, routers and cabling.',
    service: 'it-infrastructure',
    notes: ['Number of users and devices', 'Internet lines and speed', 'PoE or fiber needs', 'Area to cover'],
    cats: [
      ['firewall', 'Firewalls'],
      ['network-switch', 'Network Switches'],
      ['wifi-access-points', 'WiFi Access Points'],
      ['networking', 'Routers & WiFi Adapters'],
      ['network-accessories', 'Network Accessories'],
      ['lan-cable', 'LAN Cables'],
    ],
  },
  {
    id: 'printers',
    title: 'Printers & Ink',
    blurb: 'Printers, ink, toner, spare parts and barcode equipment.',
    service: 'hardware-procurement',
    notes: ['Printer model', 'Pages per day', 'Colour or black and white', 'Quantity'],
    cats: [
      ['printer', 'Printers'],
      ['printer-ink', 'Ink & Toner'],
      ['printer-spare-parts', 'Printer Spare Parts'],
      ['barcode', 'Barcode Printers & Scanners'],
    ],
  },
  {
    id: 'computer-parts',
    title: 'Computer Parts',
    blurb: 'Processors, motherboards, RAM, SSDs, graphics cards and cabinets.',
    service: 'hardware-procurement',
    notes: ['Your computer or motherboard model', 'Exact part or capacity needed', 'Quantity', 'Whether you need fitting'],
    cats: [
      ['storage', 'SSD, Hard Drives & NAS'],
      ['ram', 'RAM'],
      ['processor', 'Processors'],
      ['motherboard', 'Motherboards'],
      ['graphics-card', 'Graphics Cards'],
      ['cabinet', 'Cabinets'],
      ['smps', 'SMPS / Power Supplies'],
      ['cpu-cooler', 'CPU Coolers'],
      ['computer-parts', 'Expansion Cards & Other Parts'],
    ],
  },
  {
    id: 'laptop-parts',
    title: 'Laptop Parts',
    blurb: 'Batteries, chargers, keyboards, screens and spare parts.',
    service: 'hardware-procurement',
    notes: ['Laptop brand and exact model', 'Part needed', 'Quantity', 'Whether you need fitting'],
    cats: [
      ['laptop-battery', 'Laptop Batteries'],
      ['laptop-charger', 'Laptop Chargers'],
      ['laptop-keyboard', 'Laptop Keyboards'],
      ['laptop-parts', 'Laptop Spare Parts'],
      ['laptop-accessories', 'Laptop Accessories'],
    ],
  },
  {
    id: 'office',
    title: 'Office, Power & Software',
    blurb: 'UPS, projectors, telephones, air conditioners and software licences.',
    service: 'hardware-procurement',
    notes: ['Product and quantity', 'Room size or load, if relevant', 'Installation needed', 'Licence period, for software'],
    cats: [
      ['ups', 'UPS & Power Backup'],
      ['software', 'Software & Antivirus'],
      ['projector', 'Projectors'],
      ['telephone', 'Telephones'],
      ['air-conditioner', 'Air Conditioners'],
    ],
  },
  {
    id: 'accessories',
    title: 'Cables & Accessories',
    blurb: 'Keyboards, mice, cables, converters, storage and audio.',
    service: 'hardware-procurement',
    notes: ['Exact product or model', 'Quantity', 'Device it is for', 'Cable length, if relevant'],
    cats: [
      ['accessory', 'Keyboards, Mice & Accessories'],
      ['computer-cables', 'Computer Cables'],
      ['hdmi-cable', 'HDMI Cables'],
      ['converter', 'Converters & Adapters'],
      ['usb-hub', 'USB Hubs'],
      ['pendrive', 'Pen Drives'],
      ['memory-card', 'Memory Cards'],
      ['headphones', 'Headphones'],
      ['speaker', 'Speakers'],
      ['webcam', 'Webcams'],
      ['wall-mount', 'Wall Mounts & Stands'],
      ['mobile-accessories', 'Mobile Accessories'],
    ],
  },
];

const CAT_SECTION = new Map(SECTIONS.flatMap((s) => s.cats.map(([id]) => [id, s.id] as const)));
const CAT_TITLE = new Map(SECTIONS.flatMap((s) => s.cats));

export const sectionFor = (category: string) => CAT_SECTION.get(category) ?? 'accessories';
export const sectionById = (id: string) => SECTIONS.find((s) => s.id === id);
export const categoryTitle = (category: string) =>
  CAT_TITLE.get(category) ?? category.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
// Order categories by their position in SECTIONS; unknown ones last.
const ORDER = SECTIONS.flatMap((s) => s.cats.map(([id]) => id));
export const categoryRank = (category: string) => {
  const i = ORDER.indexOf(category);
  return i === -1 ? ORDER.length : i;
};
