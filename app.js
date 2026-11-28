/* Backpacking Route – plan a backpacking route through Southeast Asia and Japan:
   Thailand, Laos, Cambodia, Vietnam, Malaysia, Singapore, Indonesia, the Philippines and Japan.
   Everything runs in the browser; your route is stored only on this device. */
(function () {
  'use strict';

  const CFG = window.BR_CONFIG || {};
  const STORE_KEY = 'br-state-v1';

  // ---------------------------------------------------------------------------
  // Data
  // ---------------------------------------------------------------------------

  // Daily cost per person in EUR from the cost sheet (incl. inflation to departure, 1 EUR = 1.16 USD).
  // Places: [name, tags, priority 1-3, minimum nights, lat, lng, island, price factor vs the country average,
  //          island group: in island countries, a trip between groups is a flight (or a ferry when close)]
  const META = {
    th: {
      name: 'Thailand', code: 'TH', color: '#0F766E', ink: '#FFFFFF', bar: '#2BB3A3', dot: '#0F766E',
      sub: 'Bangkok, Chiang Mai, the islands', hub: { lat: 13.75, lng: 100.50 },
      rates: { backpack: 30.51, mid: 69.74, luxury: 139.48 },
      pool: [
        ['Bangkok', ['city', 'party'], 3, 1, 13.75, 100.50, false, 1.1],
        ['Kanchanaburi', ['nature'], 2, 1, 14.02, 99.53, false, 0.85],
        ['Ayutthaya', ['city'], 2, 1, 14.35, 100.57, false, 0.9],
        ['Sukhothai', ['city'], 1, 1, 17.01, 99.82, false, 0.8],
        ['Chiang Mai', ['city', 'nature'], 3, 1, 18.79, 98.98, false, 0.85],
        ['Pai', ['nature', 'party'], 2, 1, 19.36, 98.44, false, 0.75],
        ['Chiang Rai', ['city', 'nature'], 1, 1, 19.91, 99.83, false, 0.85],
        ['Phuket', ['party', 'nature'], 1, 1, 7.88, 98.39, false, 1.4],
        ['Koh Phi Phi', ['party', 'nature'], 2, 1, 7.74, 98.77, true, 1.5],
        ['Krabi', ['nature'], 2, 1, 8.06, 98.92, false, 1.15],
        ['Koh Lanta', ['nature'], 1, 1, 7.62, 99.04, true, 1.15],
        ['Khao Sok', ['nature'], 2, 2, 8.91, 98.53, false, 1.0],
        ['Koh Samui', ['nature'], 1, 1, 9.51, 100.01, true, 1.5],
        ['Koh Phangan', ['party'], 3, 1, 9.73, 100.03, true, 1.3],
        ['Koh Tao', ['nature'], 2, 1, 10.10, 99.84, true, 1.25]
      ]
    },
    la: {
      name: 'Laos', code: 'LA', color: '#237032', ink: '#FFFFFF', bar: '#51CF66', dot: '#237032',
      sub: 'Luang Prabang, Vang Vieng, 4000 Islands', hub: { lat: 17.97, lng: 102.63 },
      rates: { backpack: 29.27, mid: 53.21, luxury: 133.03 },
      pool: [
        ['4000 Islands', ['nature', 'party'], 3, 1, 13.95, 105.93, true, 0.85],
        ['Champasak', ['city'], 1, 1, 14.89, 105.87, false, 0.8],
        ['Pakse', ['city'], 1, 1, 15.12, 105.80, false, 0.9],
        ['Bolaven Plateau', ['nature'], 2, 2, 15.18, 106.23, false, 0.9],
        ['Tad Lo', ['nature'], 1, 1, 15.53, 106.36, false, 0.8],
        ['Savannakhet', ['city'], 1, 1, 16.55, 104.75, false, 0.85],
        ['Thakhek Loop', ['nature'], 2, 3, 17.40, 104.80, false, 1.0],
        ['Vientiane', ['city'], 1, 1, 17.97, 102.63, false, 1.05],
        ['Vang Vieng', ['party', 'nature'], 3, 1, 18.92, 102.45, false, 1.0],
        ['Phonsavan', ['nature'], 1, 1, 19.45, 103.20, false, 0.9],
        ['Luang Prabang', ['city', 'nature'], 3, 1, 19.89, 102.13, false, 1.15],
        ['Huay Xai', ['nature'], 1, 2, 20.27, 100.41, false, 0.9],
        ['Luang Namtha', ['nature'], 1, 1, 20.95, 101.40, false, 0.85],
        ['Nong Khiaw', ['nature'], 2, 1, 20.57, 102.61, false, 0.85],
        ['Muang Ngoi', ['nature'], 1, 1, 20.71, 102.68, false, 0.8]
      ]
    },
    kh: {
      name: 'Cambodia', code: 'KH', color: '#C2255C', ink: '#FFFFFF', bar: '#F06595', dot: '#C2255C',
      sub: 'Angkor, Phnom Penh, Koh Rong', hub: { lat: 11.56, lng: 104.92 },
      rates: { backpack: 28.92, mid: 61.34, luxury: 157.74 },
      pool: [
        ['Battambang', ['city', 'nature'], 2, 1, 13.10, 103.20, false, 0.85],
        ['Siem Reap', ['city', 'nature'], 3, 2, 13.36, 103.86, false, 1.25],
        ['Koh Ker', ['nature'], 1, 1, 13.78, 104.54, false, 0.8],
        ['Kampong Thom', ['nature'], 1, 1, 12.71, 104.89, false, 0.8],
        ['Phnom Penh', ['city'], 3, 1, 11.56, 104.92, false, 1.1],
        ['Kampot', ['nature'], 2, 1, 10.61, 104.18, false, 0.9],
        ['Kep', ['nature'], 1, 1, 10.48, 104.32, false, 0.95],
        ['Sihanoukville', ['party'], 1, 1, 10.63, 103.52, false, 1.0],
        ['Koh Rong', ['party', 'nature'], 2, 1, 10.72, 103.24, true, 1.25],
        ['Koh Rong Samloem', ['nature'], 2, 1, 10.60, 103.30, true, 1.2],
        ['Kampong Cham', ['city'], 1, 1, 11.99, 105.46, false, 0.8],
        ['Kratie', ['nature'], 1, 1, 12.49, 106.02, false, 0.8],
        ['Mondulkiri', ['nature'], 1, 2, 12.45, 107.19, false, 0.9],
        ['Ratanakiri', ['nature'], 1, 2, 13.74, 106.99, false, 0.9],
        ['Stung Treng', ['nature'], 1, 1, 13.53, 105.97, false, 0.75]
      ]
    },
    vn: {
      name: 'Vietnam', code: 'VN', color: '#FFC93C', ink: '#14213D', bar: '#FFC93C', dot: '#B07A00',
      sub: 'Hanoi, Ha Giang, Hoi An, Saigon', hub: { lat: 21.03, lng: 105.85 },
      rates: { backpack: 28.89, mid: 52.53, luxury: 148.84 },
      pool: [
        ['Sapa', ['nature'], 1, 2, 22.34, 103.84, false, 1.0],
        ['Ha Giang Loop', ['nature'], 3, 3, 22.82, 104.98, false, 1.15],
        ['Hanoi', ['city', 'party'], 3, 1, 21.03, 105.85, false, 1.05],
        ['Ha Long Bay', ['nature'], 2, 1, 20.95, 107.05, false, 1.4],
        ['Cat Ba', ['nature', 'party'], 2, 1, 20.73, 107.05, true, 1.0],
        ['Ninh Binh', ['nature'], 2, 1, 20.25, 105.97, false, 0.9],
        ['Phong Nha', ['nature'], 2, 1, 17.59, 106.28, false, 0.95],
        ['Hue', ['city'], 1, 1, 16.46, 107.59, false, 0.9],
        ['Hoi An', ['city', 'party'], 3, 1, 15.88, 108.33, false, 1.05],
        ['Da Nang', ['city'], 1, 1, 16.05, 108.20, false, 1.0],
        ['Nha Trang', ['party'], 1, 1, 12.24, 109.19, false, 1.0],
        ['Da Lat', ['nature'], 2, 1, 11.94, 108.44, false, 0.9],
        ['Ho Chi Minh City', ['city', 'party'], 2, 1, 10.78, 106.70, false, 1.1],
        ['Mekong Delta', ['nature'], 1, 1, 10.03, 105.78, false, 0.85],
        ['Phu Quoc', ['nature'], 1, 1, 10.23, 103.96, true, 1.3]
      ]
    },
    my: {
      name: 'Malaysia', code: 'MY', color: '#1D4ED8', ink: '#FFFFFF', bar: '#5B8DEF', dot: '#1D4ED8',
      sub: 'Kuala Lumpur, Penang, the islands, Borneo', hub: { lat: 3.15, lng: 101.69 },
      rates: { backpack: 34.66, mid: 82.32, luxury: 173.31 },
      pool: [
        ['Kuala Lumpur', ['city', 'party'], 3, 1, 3.15, 101.69, false, 1.1, 'pen'],
        ['Melaka', ['city'], 2, 1, 2.20, 102.25, false, 0.95, 'pen'],
        ['Cameron Highlands', ['nature'], 2, 1, 4.47, 101.38, false, 0.9, 'pen'],
        ['Ipoh', ['city'], 1, 1, 4.60, 101.09, false, 0.85, 'pen'],
        ['Penang', ['city', 'party'], 3, 1, 5.41, 100.33, false, 0.95, 'pen'],
        ['Langkawi', ['nature', 'party'], 2, 1, 6.29, 99.73, true, 1.15, 'pen'],
        ['Perhentian Islands', ['nature', 'party'], 2, 1, 5.91, 102.74, true, 1.2, 'pen'],
        ['Taman Negara', ['nature'], 2, 2, 4.38, 102.40, false, 1.0, 'pen'],
        ['Tioman', ['nature'], 1, 1, 2.81, 104.16, true, 1.15, 'pen'],
        ['Johor Bahru', ['city'], 1, 1, 1.46, 103.76, false, 0.9, 'pen'],
        ['Kota Kinabalu', ['city', 'nature'], 2, 1, 5.98, 116.07, false, 1.0, 'borneo'],
        ['Mount Kinabalu', ['nature'], 2, 2, 6.01, 116.54, false, 1.3, 'borneo'],
        ['Semporna', ['nature', 'party'], 2, 2, 4.48, 118.61, false, 1.2, 'borneo'],
        ['Sepilok', ['nature'], 1, 1, 5.87, 117.95, false, 1.0, 'borneo'],
        ['Kuching', ['city', 'nature'], 2, 1, 1.55, 110.35, false, 0.95, 'borneo'],
        ['Bako', ['nature'], 1, 1, 1.72, 110.47, false, 0.95, 'borneo']
      ]
    },
    sg: {
      name: 'Singapore', code: 'SG', color: '#E11D48', ink: '#FFFFFF', bar: '#FB7185', dot: '#E11D48',
      sub: 'City, hawker food, Sentosa', hub: { lat: 1.29, lng: 103.85 },
      rates: { backpack: 93.7, mid: 190.86, luxury: 347.02 },
      pool: [
        ['Singapore', ['city', 'party'], 3, 1, 1.29, 103.85, false, 1.0, 'sg'],
        ['Sentosa', ['party', 'nature'], 1, 1, 1.25, 103.83, false, 1.25, 'sg']
      ]
    },
    id: {
      name: 'Indonesia', code: 'ID', color: '#C2410C', ink: '#FFFFFF', bar: '#FB923C', dot: '#C2410C',
      sub: 'Bali, Gili, Java\'s volcanoes, Komodo', hub: { lat: -8.65, lng: 115.22 },
      rates: { backpack: 28.71, mid: 62.65, luxury: 174.02 },
      pool: [
        ['Ubud', ['nature', 'city'], 3, 1, -8.51, 115.26, false, 1.0, 'jb'],
        ['Canggu', ['party', 'nature'], 3, 1, -8.65, 115.13, false, 1.15, 'jb'],
        ['Uluwatu', ['nature', 'party'], 2, 1, -8.83, 115.09, false, 1.15, 'jb'],
        ['Nusa Penida', ['nature'], 2, 1, -8.73, 115.54, true, 1.1, 'jb'],
        ['Amed', ['nature'], 1, 1, -8.34, 115.65, false, 0.95, 'jb'],
        ['Gili Islands', ['party', 'nature'], 3, 1, -8.35, 116.04, true, 1.15, 'jb'],
        ['Lombok', ['nature'], 1, 1, -8.89, 116.28, true, 0.9, 'jb'],
        ['Mount Rinjani', ['nature'], 1, 3, -8.31, 116.40, true, 1.1, 'jb'],
        ['Yogyakarta', ['city', 'nature'], 3, 2, -7.80, 110.36, false, 0.85, 'jb'],
        ['Mount Bromo', ['nature'], 2, 1, -7.94, 112.95, false, 0.9, 'jb'],
        ['Ijen', ['nature'], 1, 1, -8.06, 114.24, false, 0.9, 'jb'],
        ['Jakarta', ['city', 'party'], 1, 1, -6.20, 106.85, false, 1.05, 'jb'],
        ['Labuan Bajo', ['nature'], 2, 2, -8.50, 119.88, false, 1.25, 'flores'],
        ['Lake Toba', ['nature'], 1, 2, 2.67, 98.86, false, 0.8, 'sumatra'],
        ['Bukit Lawang', ['nature'], 1, 2, 3.55, 98.12, false, 0.85, 'sumatra']
      ]
    },
    ph: {
      name: 'Philippines', long: 'the Philippines', code: 'PH', color: '#6D28D9', ink: '#FFFFFF', bar: '#A78BFA', dot: '#6D28D9',
      sub: 'Palawan, Cebu, Bohol, Siargao', hub: { lat: 14.58, lng: 120.98 },
      rates: { backpack: 29.96, mid: 74.9, luxury: 176.23 },
      pool: [
        ['Manila', ['city', 'party'], 2, 1, 14.58, 120.98, false, 1.1, 'luzon'],
        ['Banaue', ['nature'], 1, 2, 16.92, 121.06, false, 0.85, 'luzon'],
        ['Sagada', ['nature'], 1, 2, 17.08, 120.90, false, 0.85, 'luzon'],
        ['El Nido', ['nature', 'party'], 3, 2, 11.18, 119.39, false, 1.25, 'palawan'],
        ['Coron', ['nature'], 3, 2, 12.00, 120.20, true, 1.2, 'palawan'],
        ['Port Barton', ['nature'], 2, 1, 10.41, 119.15, false, 0.95, 'palawan'],
        ['Puerto Princesa', ['city', 'nature'], 1, 1, 9.74, 118.74, false, 1.0, 'palawan'],
        ['Cebu City', ['city', 'party'], 2, 1, 10.31, 123.89, false, 1.0, 'visayas'],
        ['Moalboal', ['nature', 'party'], 2, 1, 9.95, 123.40, false, 0.95, 'visayas'],
        ['Bohol', ['nature'], 2, 2, 9.55, 123.78, true, 1.0, 'visayas'],
        ['Siquijor', ['nature'], 2, 2, 9.20, 123.51, true, 0.95, 'visayas'],
        ['Dumaguete', ['city'], 1, 1, 9.31, 123.31, true, 0.9, 'visayas'],
        ['Siargao', ['nature', 'party'], 3, 3, 9.85, 126.05, false, 1.2, 'siargao'],
        ['Boracay', ['party', 'nature'], 2, 2, 11.97, 121.92, true, 1.35, 'boracay']
      ]
    },
    jp: {
      name: 'Japan', code: 'JP', color: '#475569', ink: '#FFFFFF', bar: '#94A3B8', dot: '#475569',
      sub: 'Tokyo, Kyoto, Osaka, Mount Fuji', hub: { lat: 35.68, lng: 139.69 },
      rates: { backpack: 83.26, mid: 173.46, luxury: 346.92 },
      pool: [
        ['Tokyo', ['city', 'party'], 3, 2, 35.68, 139.69, false, 1.1, 'main'],
        ['Hakone', ['nature'], 2, 1, 35.23, 139.11, false, 1.2, 'main'],
        ['Kawaguchiko (Mount Fuji)', ['nature'], 2, 1, 35.50, 138.76, false, 1.0, 'main'],
        ['Nikko', ['nature', 'city'], 1, 1, 36.75, 139.60, false, 0.95, 'main'],
        ['Matsumoto', ['city', 'nature'], 1, 1, 36.24, 137.97, false, 0.9, 'main'],
        ['Takayama', ['city', 'nature'], 2, 1, 36.15, 137.25, false, 0.9, 'main'],
        ['Kanazawa', ['city'], 1, 1, 36.56, 136.65, false, 0.9, 'main'],
        ['Kyoto', ['city', 'nature'], 3, 2, 35.01, 135.77, false, 1.05, 'main'],
        ['Nara', ['city', 'nature'], 1, 1, 34.69, 135.80, false, 0.9, 'main'],
        ['Osaka', ['city', 'party'], 3, 1, 34.69, 135.50, false, 0.95, 'main'],
        ['Naoshima', ['nature'], 1, 1, 34.46, 133.99, true, 1.1, 'main'],
        ['Hiroshima', ['city'], 2, 1, 34.39, 132.46, false, 0.9, 'main'],
        ['Fukuoka', ['city', 'party'], 1, 1, 33.59, 130.40, false, 0.9, 'main'],
        ['Sapporo', ['city', 'nature'], 1, 2, 43.06, 141.35, false, 0.95, 'hokkaido'],
        ['Okinawa', ['nature', 'party'], 1, 2, 26.21, 127.68, false, 1.0, 'okinawa']
      ]
    }
  };
  // Airports with flights between the countries, used when you arrive or leave by plane
  const AIRPORTS = {
    th: [{ name: 'Bangkok', lat: 13.69, lng: 100.75 }, { name: 'Chiang Mai', lat: 18.77, lng: 98.96 }, { name: 'Phuket', lat: 8.11, lng: 98.31 }, { name: 'Krabi', lat: 8.10, lng: 98.98 }, { name: 'Koh Samui', lat: 9.55, lng: 100.06 }],
    la: [{ name: 'Vientiane', lat: 17.99, lng: 102.56 }, { name: 'Luang Prabang', lat: 19.90, lng: 102.16 }, { name: 'Pakse', lat: 15.13, lng: 105.78 }],
    kh: [{ name: 'Phnom Penh', lat: 11.35, lng: 104.85 }, { name: 'Siem Reap', lat: 13.37, lng: 104.22 }],
    vn: [{ name: 'Hanoi', lat: 21.22, lng: 105.81 }, { name: 'Da Nang', lat: 16.04, lng: 108.20 }, { name: 'Ho Chi Minh City', lat: 10.82, lng: 106.66 }, { name: 'Phu Quoc', lat: 10.17, lng: 103.99 }],
    // In the island countries: the island group of each airport, and intl: false for domestic-only airports
    my: [{ name: 'Kuala Lumpur', lat: 2.74, lng: 101.70, group: 'pen' }, { name: 'Penang', lat: 5.30, lng: 100.28, group: 'pen' }, { name: 'Langkawi', lat: 6.33, lng: 99.73, group: 'pen' }, { name: 'Kota Bharu', lat: 6.17, lng: 102.29, group: 'pen', intl: false }, { name: 'Kota Kinabalu', lat: 5.94, lng: 116.05, group: 'borneo' }, { name: 'Kuching', lat: 1.48, lng: 110.35, group: 'borneo' }, { name: 'Tawau', lat: 4.32, lng: 118.13, group: 'borneo', intl: false }],
    sg: [{ name: 'Singapore', lat: 1.36, lng: 103.99, group: 'sg' }],
    id: [{ name: 'Bali', lat: -8.75, lng: 115.17, group: 'jb' }, { name: 'Jakarta', lat: -6.13, lng: 106.66, group: 'jb' }, { name: 'Yogyakarta', lat: -7.90, lng: 110.06, group: 'jb' }, { name: 'Surabaya', lat: -7.38, lng: 112.79, group: 'jb' }, { name: 'Lombok', lat: -8.76, lng: 116.28, group: 'jb' }, { name: 'Labuan Bajo', lat: -8.49, lng: 119.89, group: 'flores', intl: false }, { name: 'Medan', lat: 3.64, lng: 98.88, group: 'sumatra' }],
    ph: [{ name: 'Manila', lat: 14.51, lng: 121.02, group: 'luzon' }, { name: 'Cebu', lat: 10.31, lng: 123.98, group: 'visayas' }, { name: 'Puerto Princesa', lat: 9.74, lng: 118.76, group: 'palawan', intl: false }, { name: 'El Nido', lat: 11.20, lng: 119.42, group: 'palawan', intl: false }, { name: 'Coron', lat: 12.12, lng: 120.10, group: 'palawan', intl: false }, { name: 'Siargao', lat: 9.86, lng: 126.01, group: 'siargao', intl: false }, { name: 'Boracay', lat: 11.92, lng: 121.95, group: 'boracay', intl: false }, { name: 'Bohol', lat: 9.57, lng: 123.77, group: 'visayas', intl: false }, { name: 'Dumaguete', lat: 9.33, lng: 123.30, group: 'visayas', intl: false }],
    jp: [{ name: 'Tokyo', lat: 35.55, lng: 139.78, group: 'main' }, { name: 'Osaka', lat: 34.43, lng: 135.23, group: 'main' }, { name: 'Nagoya', lat: 34.86, lng: 136.81, group: 'main' }, { name: 'Hiroshima', lat: 34.44, lng: 132.92, group: 'main' }, { name: 'Fukuoka', lat: 33.59, lng: 130.45, group: 'main' }, { name: 'Sapporo', lat: 42.78, lng: 141.69, group: 'hokkaido' }, { name: 'Okinawa', lat: 26.20, lng: 127.65, group: 'okinawa' }]
  };
  // Airports with flights to other countries
  const intlAirports = (cid) => AIRPORTS[cid].filter((a) => a.intl !== false);
  // The places most people go to. They always count a little, and a lot when you only have a few days.
  const MUST_SEE = {
    th: { 'Bangkok': 2, 'Chiang Mai': 1 },
    la: { 'Luang Prabang': 2, 'Vang Vieng': 1, '4000 Islands': 1 },
    kh: { 'Siem Reap': 2, 'Phnom Penh': 1 },
    vn: { 'Hanoi': 2, 'Hoi An': 2, 'Ho Chi Minh City': 1, 'Ha Long Bay': 1 },
    my: { 'Kuala Lumpur': 2, 'Penang': 2, 'Langkawi': 1, 'Perhentian Islands': 1, 'Cameron Highlands': 1 },
    sg: { 'Singapore': 2 },
    id: { 'Ubud': 2, 'Gili Islands': 1, 'Canggu': 1, 'Yogyakarta': 1, 'Nusa Penida': 1 },
    ph: { 'El Nido': 2, 'Coron': 1, 'Siargao': 1, 'Bohol': 1 },
    jp: { 'Tokyo': 2, 'Kyoto': 2, 'Osaka': 1 }
  };

  // Where you land when you fly in from home
  const ARRIVAL = { th: ['Bangkok'], la: ['Vientiane', 'Luang Prabang'], kh: ['Phnom Penh', 'Siem Reap'], vn: ['Hanoi', 'Ho Chi Minh City'],
    my: ['Kuala Lumpur'], sg: ['Singapore'], id: ['Bali', 'Jakarta'], ph: ['Manila', 'Cebu'], jp: ['Tokyo', 'Osaka'] };
  function nearestAirport(cid, pt) {
    const list = intlAirports(cid);
    if (!pt) return list[0];
    return list.reduce((a, b) => (km(b, pt) < km(a, pt) ? b : a));
  }

  // Getting around. Buses cost about $2 per hour of travel plus a small base; a ferry adds about $12.
  // Mid-range and luxury mean better buses, private transfers or domestic flights.
  const USD_PER_EUR = 1.16;
  const TRANSPORT_MULT = { backpack: 1, mid: 1.6, luxury: 3.5 };
  // Getting around inside a country: road speed in km/h (Thai highways are quick, mountain roads in Laos and
  // Vietnam slow), price per hour of travel in USD, ferry surcharge in USD, what you mostly travel by, and in
  // island countries from how many km a trip becomes a domestic flight
  const TRANSPORT = {
    th: { speed: 60, perHour: 2.2, ferry: 12, mode: 'Bus' },
    la: { speed: 45, perHour: 2.2, ferry: 12, mode: 'Bus' },
    kh: { speed: 45, perHour: 2.2, ferry: 12, mode: 'Bus' },
    vn: { speed: 45, perHour: 2.2, ferry: 12, mode: 'Bus' },
    my: { speed: 65, perHour: 2.2, ferry: 15, mode: 'Bus', flyOver: 600 },
    sg: { speed: 60, perHour: 2.2, ferry: 12, mode: 'Bus' },
    id: { speed: 45, perHour: 2.2, ferry: 25, mode: 'Bus', flyOver: 600 },
    ph: { speed: 40, perHour: 2.5, ferry: 15, mode: 'Bus', flyOver: 400 },
    // Japan: mostly trains, priced per km (about $0.16 a km, like a mix of shinkansen and local trains)
    jp: { speed: 130, perKm: 0.16, ferry: 15, mode: 'Train', flyOver: 700 }
  };
  // One-way flight, per person, in EUR: [low, high]. Regional, long regional (over 2,500 km) and domestic.
  const FLIGHT = { backpack: [40, 110], mid: [60, 140], luxury: [100, 220] };
  const FLIGHT_LONG = { backpack: [110, 260], mid: [160, 340], luxury: [300, 650] };
  const DOMESTIC = { backpack: [30, 90], mid: [50, 120], luxury: [90, 200] };
  function flightPrice(style, a, b) { return a && b && km(a, b) > 2500 ? FLIGHT_LONG[style] : FLIGHT[style]; }
  // A flight counts as this much travel (km) when the app weighs it against going overland
  const FLIGHT_EFFORT_KM = 350;
  const FLY_PENALTY_KM = 500;

  // Most extra km (straight line) a place may add to the route per night you stay there
  const DETOUR_PER_NIGHT = 180;
  // How many km of travel one point of 'how good is this place' is worth when choosing border crossings
  const KM_PER_POINT = 60;

  // All countries, and a value per country (fresh for each, so lists are never shared)
  const CIDS = Object.keys(META);
  const byCountry = (v) => CIDS.reduce((o, c) => { o[c] = typeof v === 'function' ? v(c) : v; return o; }, {});
  // Preferred order when two routes are equally good: the classic overland loop first
  const COUNTRY_ORDER = ['th', 'la', 'kh', 'vn', 'my', 'sg', 'id', 'ph', 'jp'];
  const TAG_LABEL = { nature: 'Nature', city: 'City', party: 'Party' };
  const STYLE_LABEL = { backpack: 'Backpack', mid: 'Mid-range', luxury: 'Luxury' };

  // Land crossings. Status checked November 2026.
  const CROSSINGS = [
    { pair: ['th', 'la'], names: { th: 'Nong Khai', la: 'Thanaleng (Vientiane)' }, lat: 17.88, lng: 102.72, note: 'Friendship Bridge I over the Mekong, just outside Vientiane', open: true },
    { pair: ['th', 'la'], names: { th: 'Chiang Khong', la: 'Huay Xai' }, lat: 20.23, lng: 100.45, note: 'Friendship Bridge IV, start of the Mekong slow boat', open: true },
    { pair: ['th', 'la'], names: { th: 'Mukdahan', la: 'Savannakhet' }, lat: 16.57, lng: 104.73, note: 'Friendship Bridge II over the Mekong', open: true },
    { pair: ['th', 'la'], names: { th: 'Chong Mek', la: 'Vang Tao' }, lat: 15.13, lng: 105.48, note: 'Quiet crossing, about an hour from Pakse', open: true },
    { pair: ['th', 'kh'], names: { th: 'Aranyaprathet', kh: 'Poipet' }, lat: 13.67, lng: 102.55, note: '', open: false },
    { pair: ['th', 'kh'], names: { th: 'Hat Lek', kh: 'Cham Yeam' }, lat: 11.65, lng: 102.91, note: '', open: false },
    { pair: ['kh', 'la'], names: { kh: 'Trapeang Kriel', la: 'Nong Nok Khiene' }, lat: 13.93, lng: 105.98, note: 'The only Cambodia–Laos crossing, right by the 4000 Islands', open: true },
    { pair: ['kh', 'vn'], names: { kh: 'Bavet', vn: 'Moc Bai' }, lat: 11.07, lng: 106.17, note: 'Busiest crossing, on the Phnom Penh – Saigon road', open: true },
    { pair: ['kh', 'vn'], names: { kh: 'Prek Chak', vn: 'Xa Xia (Ha Tien)' }, lat: 10.42, lng: 104.45, note: 'Coastal crossing near Kep, ferries on to Phu Quoc', open: true },
    { pair: ['kh', 'vn'], names: { kh: 'Kaam Samnor', vn: 'Vinh Xuong' }, lat: 10.92, lng: 105.18, note: 'River crossing by boat on the Mekong', open: true },
    { pair: ['la', 'vn'], names: { la: 'Sop Hun', vn: 'Tay Trang' }, lat: 21.30, lng: 102.99, note: 'Mountain crossing near Dien Bien Phu', open: true },
    { pair: ['la', 'vn'], names: { la: 'Nong Haet', vn: 'Nam Can' }, lat: 19.38, lng: 104.15, note: 'Mountain crossing east of Phonsavan', open: true },
    { pair: ['la', 'vn'], names: { la: 'Nam Phao', vn: 'Cau Treo' }, lat: 18.40, lng: 105.13, note: 'Main crossing on the Vientiane – Vinh road', open: true },
    { pair: ['la', 'vn'], names: { la: 'Dansavanh', vn: 'Lao Bao' }, lat: 16.62, lng: 106.59, note: 'Central crossing on the road to Hue', open: true },
    { pair: ['th', 'my'], names: { th: 'Sadao', my: 'Bukit Kayu Hitam' }, lat: 6.52, lng: 100.42, note: 'New road crossing (opened July 2026, 05:00–23:00), buses and minivans from Hat Yai to Penang. Check travel advice for Thailand\'s far south', open: true },
    { pair: ['th', 'my'], names: { th: 'Padang Besar', my: 'Padang Besar' }, lat: 6.66, lng: 100.32, note: 'Train crossing from Hat Yai into Malaysia', open: true },
    { pair: ['th', 'my'], names: { th: 'Satun', my: 'Langkawi' }, lat: 6.55, lng: 99.95, note: 'Daily ferry from Satun to Kuah on Langkawi, about 1.5 hours', open: true, ferry: true },
    { pair: ['my', 'sg'], names: { my: 'Johor Bahru', sg: 'Woodlands' }, lat: 1.45, lng: 103.77, note: 'Bus over the Causeway from Johor Bahru, slow at rush hour. The new RTS Link train is due around the end of 2026', open: true }
  ];

  // ---------------------------------------------------------------------------
  // Small helpers
  // ---------------------------------------------------------------------------

  const $ = (sel, root) => (root || document).querySelector(sel);
  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  function eur(n) { return '€' + Math.round(n).toLocaleString('en-GB'); }
  function km(a, b) {
    const r = Math.PI / 180;
    const dLat = (b.lat - a.lat) * r, dLng = (b.lng - a.lng) * r;
    const h = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
    return 2 * 6371 * Math.asin(Math.sqrt(h));
  }
  // Distance by road, roughly. Straight line, except in Cambodia: the road from Siem Reap or Battambang
  // to the south coast goes round the Tonle Sap lake and the Cardamom Mountains, through Phnom Penh.
  const PHNOM_PENH = { lat: 11.56, lng: 104.92 };
  const KH_NORTHWEST = [12.4, 14.6, 102.3, 104.6], KH_COAST = [10.3, 11.2, 103.0, 104.6];
  const inBox = (p, b) => p.lat > b[0] && p.lat < b[1] && p.lng > b[2] && p.lng < b[3];
  function dist(a, b) {
    if ((inBox(a, KH_NORTHWEST) && inBox(b, KH_COAST)) || (inBox(b, KH_NORTHWEST) && inBox(a, KH_COAST))) return km(a, PHNOM_PENH) + km(PHNOM_PENH, b);
    return km(a, b);
  }
  // A country's name inside a sentence: 'the Philippines'
  function inName(cid) { return META[cid].long || META[cid].name; }
  function poolEntry(cid, name) { return META[cid].pool.find((p) => p[0] === name); }
  function toStop(p, nights, score) {
    return { place: p[0], tags: p[1], score: score, nights: nights, lat: p[4], lng: p[5], island: p[6], factor: p[7] || 1, group: p[8] || null };
  }
  // Is the trip from a to b a domestic flight? Only in island countries: between island groups, or very far
  function flightHop(a, b, tp, d) {
    if (!tp || !tp.flyOver) return false;
    if (d == null) d = dist(a, b);
    if (a.group && b.group && a.group !== b.group) return d > 120;
    return d > tp.flyOver;
  }
  // How hard a trip is, in km: a flight counts as a fixed effort however far it goes
  function effort(a, b, tp) {
    const d = dist(a, b);
    return flightHop(a, b, tp, d) ? FLIGHT_EFFORT_KM + 0.1 * d : d;
  }
  // The two countries' ways of getting around, mixed, for the trip across a border
  function mixTransport(c1, c2) {
    const a = TRANSPORT[c1], b = TRANSPORT[c2];
    return { speed: (a.speed + b.speed) / 2, perHour: ((a.perHour || 2.2) + (b.perHour || 2.2)) / 2, ferry: (a.ferry + b.ferry) / 2, mode: 'Bus' };
  }
  // A trip from a to b, optionally via a border crossing. tp: how you get around (TRANSPORT)
  function hop(a, b, style, via, tp) {
    tp = tp || TRANSPORT.la;
    const d = via ? dist(a, via) + dist(via, b) : dist(a, b);
    if (!via && flightHop(a, b, tp, d)) {
      const f = DOMESTIC[style];
      return { hrs: 4, eur: (f[0] + f[1]) / 2, ferry: false, fly: true, low: f[0], high: f[1] };
    }
    const ferry = !!((a.island || b.island) && a.place !== b.place) || !!(!via && a.group && b.group && a.group !== b.group) || !!(via && via.ferry);
    const hrs = Math.max(1, Math.round(d * 1.3 / tp.speed + (ferry ? 1.5 : 0) + (via ? 1.5 : 0)));
    const usd = ((tp.perKm ? 2 + tp.perKm * d * 1.3 : 2 + tp.perHour * hrs) + (ferry ? tp.ferry : 0)) * TRANSPORT_MULT[style];
    return { hrs: hrs, eur: usd / USD_PER_EUR, ferry: ferry, fly: false };
  }
  // 'Bus ≈ 3 hrs · €7', 'Ferry + bus ≈ …', 'Train ≈ …' or 'Flight ≈ €30–90'
  function hopText(h, cid) {
    if (h.fly) return 'Flight ≈ €' + h.low + '–' + h.high;
    const mode = (TRANSPORT[cid] || TRANSPORT.la).mode;
    return (h.ferry ? 'Ferry + ' + mode.toLowerCase() : mode) + ' ≈ ' + h.hrs + (h.hrs === 1 ? ' hr' : ' hrs') + ' · ' + eur(h.eur);
  }
  function announce(text) { const el = $('#announce'); if (el) { el.textContent = ''; setTimeout(() => { el.textContent = text; }, 30); } }

  const ICON = {
    route: '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#FFC93C" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="18" r="2.5"></circle><circle cx="18" cy="6" r="2.5"></circle><path d="M8.5 18H15a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h6.5"></path></svg>',
    info: '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"></circle><path d="M12 11v6M12 7.5h.01"></path></svg>',
    arrowR: '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"></path></svg>',
    arrowL: '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M11 6l-6 6 6 6"></path></svg>',
    up: '<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6 15l6-6 6 6"></path></svg>',
    down: '<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"></path></svg>',
    x: '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"></path></svg>',
    xSmall: '<svg aria-hidden="true" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"></path></svg>',
    search: '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#5B6478" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"></circle><path d="M20 20l-4-4"></path></svg>',
    share: '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"></circle><circle cx="6" cy="12" r="3"></circle><circle cx="18" cy="19" r="3"></circle><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"></path></svg>',
    border: '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#FFC93C" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="16" height="13" rx="3"></rect><path d="M4 11h16M8 21l1.5-4M16 21l-1.5-4"></path></svg>',
    plane: '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.5 13.5L3 11l1.5-1.5 7.5 1L16 6.5c1-1 2.6-1.3 3.3-.6.7.7.4 2.3-.6 3.3l-4 4 1 7.5L14.2 22l-2.5-7.5-3.2 3.2.3 2.3-1.3 1.3-1.5-3.3-3.3-1.5 1.3-1.3 2.3.3z"></path></svg>',
    check: '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5 9-10"></path></svg>',
    checkDark: '<svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#14213D" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5 9-10"></path></svg>',
    bus: '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="16" height="15" rx="3"></rect><path d="M4 11h16M8 18v3M16 18v3"></path></svg>',
    boat: '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 15l2 5h14l2-5H3zM6 15V9h12v6M12 9V4M12 4l4 3"></path></svg>',
    borderDark: '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="16" height="13" rx="3"></rect><path d="M4 11h16M8 21l1.5-4M16 21l-1.5-4"></path></svg>',
    planeDark: '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.5 13.5L3 11l1.5-1.5 7.5 1L16 6.5c1-1 2.6-1.3 3.3-.6.7.7.4 2.3-.6 3.3l-4 4 1 7.5L14.2 22l-2.5-7.5-3.2 3.2.3 2.3-1.3 1.3-1.5-3.3-3.3-1.5 1.3-1.3 2.3.3z"></path></svg>',
    flag: '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 21V4M5 4h11l-2 4 2 4H5"></path></svg>',
    map: '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2-6-2zM9 4v14M15 6v14"></path></svg>',
    fit: '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"></path></svg>',
    chevL: '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"></path></svg>',
    chevR: '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"></path></svg>',
    thumbUp: '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 11v9H4v-9h3zM7 11l4-8c1.7 0 3 1.3 3 3v3h5a2 2 0 0 1 2 2.3l-1.2 7A2 2 0 0 1 17.8 20H7"></path></svg>',
    thumbDown: '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 13V4h3v9h-3zM17 13l-4 8c-1.7 0-3-1.3-3-3v-3H5a2 2 0 0 1-2-2.3l1.2-7A2 2 0 0 1 6.2 4H17"></path></svg>'
  };

  // ---------------------------------------------------------------------------
  // Route logic
  // ---------------------------------------------------------------------------

  // Best open crossing between two countries.
  // mode 'set': rough, any stops count · 'path': planning, last + first stop · 'live': user's route, the stop you leave from weighs most
  function pickCrossing(a, b, listA, listB, mode) {
    const all = CROSSINGS.filter((c) => c.pair.indexOf(a) >= 0 && c.pair.indexOf(b) >= 0);
    const open = all.filter((c) => c.open);
    if (!open.length) return { kind: all.length ? 'closed' : 'none' };
    const near = (list, c, which) => {
      if (!list.length) return 0;
      if (mode !== 'set') return km(which === 'last' ? list[list.length - 1] : list[0], c);
      return Math.min.apply(null, list.map((x) => km(x, c)));
    };
    let best = null, bestCost = Infinity;
    open.forEach((c) => {
      const cost = near(listA, c, 'last') + (mode === 'live' ? 0.5 : 1) * near(listB, c, 'first');
      if (cost < bestCost) { bestCost = cost; best = c; }
    });
    return { kind: 'land', c: best };
  }

  // Order stops as a short path from start to end (nearest neighbour, then 2-opt)
  function orderStops(list, start, end, tp) {
    if (list.length < 2) return list;
    const e = (p, q) => effort(p, q, tp);
    const d = (p, q) => (p && q ? e(p, q) : 0);
    const cost = (seq) => {
      let t = d(start, seq[0]) + d(seq[seq.length - 1], end);
      for (let i = 0; i < seq.length - 1; i++) t += e(seq[i], seq[i + 1]);
      return t;
    };
    const rest = list.slice();
    let seq = [];
    let cur = start;
    if (!cur) {
      let fi = 0;
      if (end) rest.forEach((x, i) => { if (e(x, end) > e(rest[fi], end)) fi = i; });
      cur = rest[fi];
      seq.push(rest.splice(fi, 1)[0]);
    }
    while (rest.length) {
      let bi = 0;
      rest.forEach((x, i) => { if (e(cur, x) < e(cur, rest[bi])) bi = i; });
      cur = rest[bi];
      seq.push(rest.splice(bi, 1)[0]);
    }
    let best = cost(seq), improved = true, guard = 0;
    while (improved && guard < 50) {
      improved = false; guard++;
      for (let i = 0; i < seq.length - 1; i++) {
        for (let j = i + 1; j < seq.length; j++) {
          const cand = seq.slice(0, i).concat(seq.slice(i, j + 1).reverse(), seq.slice(j + 1));
          const c = cost(cand);
          if (c < best - 0.5) { best = c; seq = cand; improved = true; }
        }
      }
    }
    return seq;
  }

  function pathCost(seq, start, end, tp) {
    if (!seq.length) return 0;
    let t = (start ? effort(start, seq[0], tp) : 0) + (end ? effort(seq[seq.length - 1], end, tp) : 0);
    for (let i = 0; i < seq.length - 1; i++) t += effort(seq[i], seq[i + 1], tp);
    return t;
  }

  // Order a country's stops between how you arrive and how you leave.
  // entry: a crossing point, 'fly' (pick the airport that fits best) or 'arrive' (first country: a big international airport)
  // exit: a crossing point, 'fly' or null (free)
  function arrangeFull(cid, list, entry, exit) {
    const starts = entry === 'arrive' ? AIRPORTS[cid].filter((a) => ARRIVAL[cid].indexOf(a.name) >= 0) : (entry === 'fly' ? intlAirports(cid) : [entry || null]);
    const ends = exit === 'fly' ? intlAirports(cid) : [exit || null];
    const tp = TRANSPORT[cid];
    let best = null;
    starts.forEach((a) => ends.forEach((b) => {
      // Land at an airport in a city you stay in: you start there
      const first = a && a.name && typeof entry === 'string' ? list.find((x) => x.place === a.name) : null;
      const seq = list.length < 2 ? list.slice() : (first ? [first].concat(orderStops(list.filter((x) => x !== first), first, b, tp)) : orderStops(list, a, b, tp));
      const c = pathCost(seq, a, b, tp);
      if (!best || c < best.c) best = { seq: seq, c: c, a: a, b: b };
    }));
    return best;
  }
  function arrange(cid, list, entry, exit) { return arrangeFull(cid, list, entry, exit).seq; }

  // How you arrive in and leave a country in the current route
  function routeEnds(s, cid, mode) {
    const i = s.order.indexOf(cid);
    const prev = s.order[i - 1], next = s.order[i + 1];
    const viaLand = (a, b) => { const r = pickCrossing(a, b, s.stops[a], s.stops[b], mode); return r.kind === 'land' ? r.c : null; };
    return {
      entry: prev ? (viaLand(prev, cid) || 'fly') : 'arrive',
      exit: next ? (viaLand(cid, next) || 'fly') : null
    };
  }

  // What a place is worth to you, apart from where it lies
  function placeValue(s, cid, p) {
    const v = s.vibes, anyVibe = v.nature || v.city || v.party;
    return p[2] * 2 + (anyVibe ? p[1].filter((t) => v[t]).length * 3 : 0) + (MUST_SEE[cid][p[0]] || 0) * 1.5;
  }

  function selectStops(s, cid, days, anchors, skip, from, to) {
    const m = META[cid];
    const picked = s.vibes;
    const anyVibe = picked.nature || picked.city || picked.party;
    // 0 for 8+ days, up to 1 for a very short stay
    const shortness = Math.max(0, Math.min(1, (8 - days) / 6));
    const scored = m.pool.map((p, idx) => {
      const matches = p[1].filter((t) => picked[t]).length;
      const pt = { lat: p[4], lng: p[5] };
      const close = anchors.length ? Math.min.apply(null, anchors.map((a) => km(a, pt))) : Infinity;
      // How far off the way you go for it: from where you enter to where you leave, or from the one known end
      let off = close;
      if (from && from.length && to && to.length) {
        off = Infinity;
        from.forEach((a) => to.forEach((b) => { off = Math.min(off, km(a, pt) + km(pt, b) - km(a, b)); }));
      }
      // Close to where you enter or leave: bonus. Far off the way: costs more the shorter your stay
      const near = anchors.length ? 4 * Math.max(0, 1 - close / 500) : 0;
      const far = anchors.length ? off / (days * 40) : 0;
      const mustLevel = MUST_SEE[cid][p[0]] || 0;
      const base = p[2] * 2 + (anyVibe ? matches * 3 : 0) + near - far + mustLevel * 1.5;
      // The short-stay boost decides which places make it, not how the nights are split
      // Nobody takes the ferry to an island for one night
      return { idx: idx, p: p, pt: pt, min: Math.max(p[3] || 1, p[6] ? 2 : 1), base: base, score: base + mustLevel * 6 * shortness };
    }).filter((c) => c.min <= days && !(skip && skip.indexOf(c.p[0]) >= 0));
    const avg = s.pace === 'relaxed' ? 4 : 2.5;
    const n = days <= 3 ? 1 : Math.max(1, Math.min(scored.length, days, Math.round(days / avg)));
    // Pick one at a time; every next place counts for less the further it is from what you already picked
    const chosen = [];
    let used = 0;
    while (chosen.length < n) {
      let best = null, bestScore = -Infinity;
      scored.forEach((c) => {
        if (chosen.indexOf(c) >= 0 || used + c.min > days) return;
        const spread = chosen.length ? Math.min.apply(null, chosen.map((x) => km(x.pt, c.pt))) / (days * 50) : 0;
        const sc = c.score - spread;
        if (sc > bestScore || (sc === bestScore && best && c.idx < best.idx)) { best = c; bestScore = sc; }
      });
      if (!best) break;
      chosen.push(best); used += best.min;
    }
    const w = (c) => Math.max(1, c.base);
    const sumW = chosen.reduce((a, c) => a + w(c), 0);
    chosen.forEach((c) => { c.nights = Math.max(c.min, Math.floor(days * w(c) / sumW)); });
    let total = chosen.reduce((a, c) => a + c.nights, 0);
    let k = 0;
    while (total < days && chosen.length) { chosen[k % chosen.length].nights++; total++; k++; }
    while (total > days) {
      let big = null;
      chosen.forEach((c) => { if (c.nights > c.min && (!big || c.nights > big.nights)) big = c; });
      if (!big) break;
      big.nights--; total--;
    }
    return chosen.map((c) => toStop(c.p, c.nights, Math.max(1, Math.round(c.score))));
  }

  // Order of the countries: as much overland as possible, and short flights where you must fly.
  // Equally good orders: the one closest to COUNTRY_ORDER wins.
  function linkedByLand(a, b) { return CROSSINGS.some((c) => c.open && c.pair.indexOf(a) >= 0 && c.pair.indexOf(b) >= 0); }
  function orderCountries(cids) {
    const list = cids.slice().sort((a, b) => COUNTRY_ORDER.indexOf(a) - COUNTRY_ORDER.indexOf(b));
    if (list.length < 3) return list;
    const step = {};
    list.forEach((a) => list.forEach((b) => { step[a + b] = linkedByLand(a, b) ? 100 : 1500 + km(META[a].hub, META[b].hub); }));
    let best = null, bestCost = Infinity;
    const walk = (seq, cost) => {
      if (cost > bestCost - 0.001) return;
      if (seq.length === list.length) { best = seq; bestCost = cost; return; }
      list.forEach((c) => { if (seq.indexOf(c) < 0) walk(seq.concat([c]), cost + (seq.length ? step[seq[seq.length - 1] + c] : 0)); });
    };
    walk([], 0);
    return best;
  }

  function buildRoute(s) {
    const order = orderCountries(CIDS.filter((c) => s.days[c] > 0));
    const stops = byCountry(() => []);
    const arrivalPts = (cid) => AIRPORTS[cid].filter((a) => ARRIVAL[cid].indexOf(a.name) >= 0);
    const pts = (x, cid) => (x === 'arrive' ? arrivalPts(cid) : (x && typeof x === 'object' ? [x] : []));
    // Every way to cross between the countries: the open land crossings, or a flight when there are none
    const options = order.slice(0, -1).map((cid, i) => {
      const next = order[i + 1];
      const open = CROSSINGS.filter((c) => c.open && c.pair.indexOf(cid) >= 0 && c.pair.indexOf(next) >= 0);
      // In island countries flying can beat the land border, e.g. to Malaysian Borneo
      const flyToo = TRANSPORT[cid].flyOver || TRANSPORT[next].flyOver;
      return open.length ? (flyToo ? open.concat(['fly']) : open) : ['fly'];
    });
    let combos = [[]];
    options.forEach((opts) => { combos = [].concat.apply([], combos.map((c) => opts.map((o) => c.concat([o])))); });
    const skip = byCountry(() => []);
    // Try each combination and keep the one with the best places for the least travel
    const plan = () => {
      let best = null;
      combos.forEach((combo) => {
        let value = 0, travel = 0;
        const res = {};
        order.forEach((cid, i) => {
          const entry = i === 0 ? 'arrive' : combo[i - 1], exit = i < order.length - 1 ? combo[i] : null;
          const from = pts(entry, cid), to = pts(exit, cid);
          const list = selectStops(s, cid, s.days[cid], from.concat(to), skip[cid], from, to);
          res[cid] = arrangeFull(cid, list, entry, exit);
          list.forEach((x) => { value += placeValue(s, cid, poolEntry(cid, x.place)); });
          travel += res[cid].c;
        });
        travel += combo.filter((x) => x === 'fly').length * FLY_PENALTY_KM;
        const total = value - travel / KM_PER_POINT;
        if (!best || total > best.total) best = { total: total, res: res };
      });
      return best.res;
    };
    let ends = plan();
    for (let round = 0; round < 3; round++) {
      // A place that costs far more travel than the nights you spend there makes way for another one
      let dropped = false;
      order.forEach((cid) => {
        const r = ends[cid], seq = r.seq;
        if (seq.length < 2) return;
        let worst = null;
        seq.forEach((x, k) => {
          if ((MUST_SEE[cid][x.place] || 0) >= 2) return;
          const prev = k > 0 ? seq[k - 1] : r.a, nxt = k < seq.length - 1 ? seq[k + 1] : r.b;
          const tp = TRANSPORT[cid], e = (p, q) => effort(p, q, tp);
          const extra = (prev ? e(prev, x) : 0) + (nxt ? e(x, nxt) : 0) - (prev && nxt ? e(prev, nxt) : 0);
          const perNight = extra / x.nights;
          if (perNight > DETOUR_PER_NIGHT && (!worst || perNight > worst.v)) worst = { place: x.place, v: perNight };
        });
        if (worst) { skip[cid].push(worst.place); dropped = true; }
      });
      if (!dropped) break;
      ends = plan();
    }
    order.forEach((cid) => { stops[cid] = ends[cid].seq; });
    return { order: order, stops: stops };
  }

  // Everything the route screen shows, worked out from the state
  function describeRoute(s) {
    const rs = s.routeStyle;
    const budget = Number(s.maxBudget) || 0;
    let day = 1, stay = 0, transport = 0, flights = 0, flightLow = 0, flightHigh = 0, totalDays = 0, backpackTotal = 0;
    let priciest = null, weakest = null;
    const legs = s.order.map((cid, i) => {
      const m = META[cid];
      const list = s.stops[cid];
      const days = list.reduce((a, x) => a + x.nights, 0);
      const rate = m.rates[rs];
      const stayCost = list.reduce((a, x) => a + x.nights * rate * (x.factor || 1), 0);
      const hops = list.slice(1).map((x, k) => hop(list[k], x, rs, null, TRANSPORT[cid]));
      const moveCost = hops.reduce((a, h) => a + h.eur, 0);
      stay += stayCost; transport += moveCost; totalDays += days;
      backpackTotal += list.reduce((a, x) => a + x.nights * m.rates.backpack * (x.factor || 1), 0) + list.slice(1).reduce((a, x, k) => a + hop(list[k], x, 'backpack', null, TRANSPORT[cid]).eur, 0);
      const perDay = days ? stayCost / days : rate;
      if (days >= 4 && (!priciest || stayCost > priciest.cost)) priciest = { cid: cid, name: inName(cid), cost: stayCost, rate: perDay };
      if (list.length > 1) list.forEach((x) => { if (!weakest || x.score < weakest.score) weakest = { cid: cid, place: x.place, score: x.score, nights: x.nights, rate: rate * (x.factor || 1) }; });
      const range = days > 0 ? 'Day ' + day + '–' + (day + days - 1) : 'No stops yet';
      day += days;
      const next = s.order[i + 1];
      const border = next ? describeBorder(s, cid, next) : null;
      if (border) {
        transport += border.ground;
        if (border.kind !== 'land') { flights += border.flightMid; flightLow += border.flightLow; flightHigh += border.flightHigh; }
        backpackTotal += border.kind === 'land' ? border.groundBackpack : border.groundBackpack + border.flightBackpack;
      }
      return { cid: cid, i: i, m: m, list: list, hops: hops, days: days, rate: perDay, cost: stayCost + moveCost, stayCost: stayCost, moveCost: moveCost, range: range, border: border };
    });
    const total = stay + transport + flights;
    const pct = budget > 0 ? total / budget : 0;
    let status;
    if (budget <= 0) status = { label: 'No budget', bg: '#F1F2F5', fg: '#5B6478', bar: '#B8BECC', text: 'Add a budget on the first screen to see whether your route fits.' };
    else if (pct > 1) status = { label: 'Over budget', bg: '#FDECEC', fg: '#B02525', bar: '#C92A2A', text: 'You are ' + eur(total - budget) + ' over your budget. These changes get you closer:' };
    else if (pct > 0.85) status = { label: 'Tight', bg: '#FFF0DB', fg: '#8A4B00', bar: '#E8890C', text: 'It fits, but only ' + eur(budget - total) + ' is left for surprises. Here is how to keep more:' };
    else status = { label: 'Plenty of room', bg: '#E6F6EA', fg: '#1E6B30', bar: '#2F9E44', text: 'Nice: you keep ' + eur(budget - total) + ' as a buffer.' };
    const tips = [];
    if (budget > 0 && pct > 0.85) {
      if (priciest) tips.push({ text: '3 fewer days in ' + priciest.name, saves: eur(3 * priciest.rate), action: 'save-cut', cid: priciest.cid });
      if (rs !== 'backpack') tips.push({ text: 'Switch the trip to Backpack', saves: eur(total - backpackTotal), action: 'save-backpack' });
      else if (weakest) tips.push({ text: 'Skip ' + weakest.place, saves: eur(weakest.nights * weakest.rate), action: 'save-skip', cid: weakest.cid, place: weakest.place });
    }
    return { legs: legs, total: total, stay: stay, transport: transport, flights: flights, flightLow: flightLow, flightHigh: flightHigh,
      totalDays: totalDays, budget: budget, pct: pct, status: status, tips: tips };
  }

  function describeBorder(s, cid, next) {
    const m = META[cid], nm = META[next];
    const list = s.stops[cid], nextList = s.stops[next];
    const lastStop = list[list.length - 1], firstNext = nextList[0];
    const from = lastStop ? lastStop.place : m.name;
    const to = firstNext ? firstNext.place : nm.name;
    let r = pickCrossing(cid, next, list, nextList, 'live');
    const rs = s.routeStyle;
    // A land border far from your stops, where flying is much quicker (island countries)
    if (r.kind === 'land' && lastStop && firstNext && (TRANSPORT[cid].flyOver || TRANSPORT[next].flyOver)) {
      const a1 = nearestAirport(cid, lastStop), a2 = nearestAirport(next, firstNext);
      if (dist(lastStop, a1) + dist(a2, firstNext) + FLY_PENALTY_KM < dist(lastStop, r.c) + dist(r.c, firstNext)) r = { kind: 'fly', c: r.c };
    }
    if (r.kind !== 'land') {
      const ap1 = nearestAirport(cid, lastStop), ap2 = nearestAirport(next, firstNext);
      // Getting to and from the airports by bus or taxi
      const toAir = (p, ap, style, c) => (p && km(p, ap) > 15 ? hop(p, Object.assign({ place: ap.name }, ap), style, null, TRANSPORT[c]).eur : 5 * TRANSPORT_MULT[style]);
      const ground = toAir(lastStop, ap1, rs, cid) + toAir(firstNext, ap2, rs, next);
      const groundBackpack = toAir(lastStop, ap1, 'backpack', cid) + toAir(firstNext, ap2, 'backpack', next);
      const fl = flightPrice(rs, ap1, ap2), flb = flightPrice('backpack', ap1, ap2);
      const steps = [];
      if (lastStop && lastStop.place !== ap1.name) steps.push('Get from ' + from + ' to ' + ap1.name + ' airport');
      steps.push((steps.length ? 'fly' : 'Fly') + ' to ' + ap2.name);
      if (firstNext && firstNext.place !== ap2.name) steps.push('then on to ' + to);
      const why = r.kind === 'closed'
        ? 'All ' + m.name + '–' + nm.name + ' land crossings have been closed since June 2025, with no reopening date (checked Nov 2026). '
        : (r.kind === 'fly' ? 'There is a land border at ' + r.c.names[cid] + ', but from ' + from + ' flying is much quicker. '
          : inName(cid).replace(/^t/, 'T') + ' and ' + inName(next) + ' do not share a border. ');
      return { kind: r.kind, title: r.kind === 'closed' ? 'Land border closed' : (r.kind === 'fly' ? 'Fly instead' : 'No land border'), name: 'Fly ' + ap1.name + ' → ' + ap2.name, air: [ap1, ap2], flightBackpack: (flb[0] + flb[1]) / 2,
        info: why + steps.join(', ') + '.', price: 'Flight ≈ €' + fl[0] + '–' + fl[1] + ' one way, cheapest when booked early',
        ground: ground, groundBackpack: groundBackpack, flightLow: fl[0], flightHigh: fl[1], flightMid: (fl[0] + fl[1]) / 2 };
    }
    const c = r.c;
    const tp = mixTransport(cid, next);
    const trip = lastStop && firstNext ? hop(lastStop, firstNext, rs, c, tp) : { hrs: 3, eur: 8 * TRANSPORT_MULT[rs] / USD_PER_EUR, ferry: false };
    const tripBackpack = lastStop && firstNext ? hop(lastStop, firstNext, 'backpack', c, tp) : { eur: 8 / USD_PER_EUR };
    const out = { kind: 'land', title: 'Border crossing', name: c.names[cid] + ' → ' + c.names[next], pt: { lat: c.lat, lng: c.lng },
      info: c.note + '. ' + from + ' → border → ' + to + '.',
      price: '≈ ' + trip.hrs + ' hrs' + (trip.ferry ? ' incl. ferry' : '') + ' · ≈ ' + eur(trip.eur) + ' by bus' + (rs === 'backpack' ? '' : ' or transfer') + ', visa not included',
      ground: trip.eur, groundBackpack: tripBackpack.eur, tip: null };
    // Do you leave from a sensible place?
    let closer = null;
    list.slice(0, -1).forEach((x) => { const dd = km(x, c); if (!closer || dd < closer.d) closer = { x: x, d: dd }; });
    const lastGain = lastStop && closer ? km(lastStop, c) - closer.d : 0;
    if (closer && lastGain > 250) {
      out.tip = { text: 'You leave ' + inName(cid) + ' from ' + from + ', ≈ ' + Math.round(km(lastStop, c) * 1.35) + ' km from this border. Ending in ' + closer.x.place + ' saves ≈ ' + Math.round(lastGain * 1.35) + ' km.',
        label: 'End ' + inName(cid) + ' in ' + closer.x.place, action: 'tip-end', cid: cid, place: closer.x.place };
      return out;
    }
    // Is there a more logical first stop just across the border?
    if (firstNext) {
      let nearest = null;
      nm.pool.forEach((p) => { const dd = km({ lat: p[4], lng: p[5] }, c); if (!nearest || dd < nearest.d) nearest = { p: p, d: dd }; });
      const gain = km(c, firstNext) - nearest.d;
      if (nearest.p[0] !== firstNext.place && gain > 250) {
        const inRoute = nextList.some((x) => x.place === nearest.p[0]);
        out.tip = { text: nearest.p[0] + ' is only ≈ ' + Math.round(nearest.d * 1.35) + ' km past the border, ' + Math.round(gain * 1.35) + ' km less than going straight to ' + firstNext.place + '.',
          label: inRoute ? 'Move ' + nearest.p[0] + ' to the start' : 'Start ' + inName(next) + ' in ' + nearest.p[0], action: 'tip-start', cid: next, place: nearest.p[0] };
      }
    }
    return out;
  }

  // ---------------------------------------------------------------------------
  // Sharing: the whole route fits in the link
  // ---------------------------------------------------------------------------

  function routeCode(s) {
    const head = { backpack: 'b', mid: 'm', luxury: 'l' }[s.routeStyle] + (s.pace === 'relaxed' ? 'r' : 'a') +
      ['nature', 'city', 'party'].map((v) => (s.vibes[v] ? '1' : '0')).join('') + (Number(s.maxBudget) || 0);
    const body = s.order.map((cid) => cid + s.stops[cid].map((x) => '.' + META[cid].pool.findIndex((p) => p[0] === x.place).toString(36) + '-' + x.nights).join('')).join('_');
    return head + '~' + body;
  }
  function appBase() { return location.origin + location.pathname; }
  function shareLink(s) { return /^https?:$/.test(location.protocol) ? appBase() + '#r=' + encodeURIComponent(routeCode(s)) : ''; }

  function decodeRoute(code) {
    const parts = code.split('~');
    const head = parts[0] || '', body = parts[1] || '';
    const style = { b: 'backpack', m: 'mid', l: 'luxury' }[head[0]] || 'backpack';
    const order = [];
    const stops = byCountry(() => []);
    body.split('_').forEach((seg) => {
      const cid = seg.slice(0, 2);
      const meta = META[cid];
      if (!meta || order.indexOf(cid) >= 0) return;
      order.push(cid);
      seg.slice(2).split('.').filter(Boolean).forEach((t) => {
        const bits = t.split('-');
        const p = meta.pool[parseInt(bits[0], 36)];
        if (p && !stops[cid].some((x) => x.place === p[0])) stops[cid].push(toStop(p, Math.max(1, Math.min(30, parseInt(bits[1], 10) || 1)), p[2] * 2));
      });
    });
    if (!order.length) return null;
    const days = byCountry(0);
    order.forEach((cid) => { days[cid] = stops[cid].reduce((a, x) => a + x.nights, 0); });
    return {
      order: order, stops: stops, days: days, style: style, routeStyle: style,
      pace: head[1] === 'r' ? 'relaxed' : 'active',
      vibes: { nature: head[2] === '1', city: head[3] === '1', party: head[4] === '1' },
      maxBudget: String(parseInt(head.slice(5), 10) || '')
    };
  }

  function shareText(s, d) {
    const names = s.order.map((c) => inName(c));
    const namesText = names.length > 1 ? names.slice(0, -1).join(', ') + ' & ' + names[names.length - 1] : (names[0] || '');
    const lines = ['My backpacking route: ' + d.totalDays + ' days through ' + namesText + ' (≈ ' + eur(d.total) + ', ' + STYLE_LABEL[s.routeStyle] + ')', ''];
    s.order.forEach((cid) => {
      const list = s.stops[cid];
      const days = list.reduce((a, x) => a + x.nights, 0);
      lines.push(META[cid].name + ', ' + days + ' days: ' + list.map((x) => x.place + ' (' + x.nights + 'n)').join(' → '));
    });
    const link = shareLink(s);
    lines.push('', link ? 'Open my route and plan yours: ' + link : 'Planned with Backpacking Route');
    return lines.join('\n');
  }

  // ---------------------------------------------------------------------------
  // Feedback (Google Form) and visitor stats (GoatCounter) – both optional, see config.js
  // ---------------------------------------------------------------------------

  function formConfig() {
    const raw = (CFG.FEEDBACK_FORM || '').trim();
    if (!raw) return null;
    try {
      const u = new URL(raw);
      const cfg = { action: u.origin + u.pathname.replace(/\/viewform$/, '/formResponse') };
      u.searchParams.forEach((v, k) => {
        if (k.indexOf('entry.') !== 0) return;
        const t = v.trim().toUpperCase();
        if (t === 'RATING') cfg.rating = k;
        else if (t === 'FEEDBACK' || t === 'TEXT') cfg.text = k;
        else if (t === 'ROUTE') cfg.route = k;
      });
      return cfg.rating || cfg.text ? cfg : null;
    } catch (e) { return null; }
  }
  function sendFeedback(rating, text) {
    const cfg = formConfig();
    if (!cfg) return Promise.resolve(false);
    const body = new URLSearchParams();
    if (cfg.rating) body.append(cfg.rating, rating === 'up' ? 'Useful' : 'Not useful');
    if (cfg.text && text) body.append(cfg.text, text);
    if (cfg.route) body.append(cfg.route, shareLink(state) || routeCode(state));
    return fetch(cfg.action, { method: 'POST', mode: 'no-cors', body: body }).then(() => true);
  }
  function initStats() {
    const code = (CFG.GOATCOUNTER_CODE || '').trim();
    if (!code || !/^[a-z0-9-]+$/i.test(code)) return;
    const sc = document.createElement('script');
    sc.async = true;
    sc.src = 'https://gc.zgo.at/count.js';
    sc.setAttribute('data-goatcounter', 'https://' + code + '.goatcounter.com/count');
    document.head.appendChild(sc);
  }
  function track(name) {
    try { if (window.goatcounter && window.goatcounter.count) window.goatcounter.count({ path: name, title: name, event: true }); } catch (e) { /* stats are optional */ }
  }

  // ---------------------------------------------------------------------------
  // State
  // ---------------------------------------------------------------------------

  function defaultState() {
    return {
      screen: 'plan',
      days: byCountry(0), picked: [], countryAdd: false, countryQuery: '',
      style: 'backpack', pace: 'active',
      vibes: { nature: true, city: false, party: true },
      maxBudget: '',
      loadStep: 0,
      routeStyle: 'backpack', order: [], stops: byCountry(() => []),
      editing: false, adding: null, query: '',
      sheet: null, copied: false,
      feedback: null, fbText: '', fbDone: null,
      fromLink: false,
      confirmReset: false,
      view: 'list', mapSel: 0
    };
  }

  let state = defaultState();
  let timers = [];
  let resetTimer = null;

  function save() {
    if (state.fromLink) return; // opening someone else's link never overwrites your own route
    try {
      const keep = {
        days: state.days, picked: state.picked, style: state.style, pace: state.pace, vibes: state.vibes, maxBudget: state.maxBudget,
        routeStyle: state.routeStyle, order: state.order,
        stops: Object.keys(state.stops).reduce((o, cid) => { o[cid] = state.stops[cid].map((x) => [x.place, x.nights, x.score]); return o; }, {}),
        hasRoute: state.order.length > 0
      };
      localStorage.setItem(STORE_KEY, JSON.stringify(keep));
    } catch (e) { /* private mode or storage full: the app still works, it just won't remember */ }
  }

  function restore() {
    const m = (location.hash || '').match(/[#&]r=([^&]+)/);
    if (m) {
      try {
        const shared = decodeRoute(decodeURIComponent(m[1]));
        if (shared) { Object.assign(state, shared, { screen: 'route', fromLink: true }); track('opened-shared-route'); return; }
      } catch (e) { /* a broken link just opens the planner */ }
    }
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (!raw) return;
      const k = JSON.parse(raw);
      ['days', 'style', 'pace', 'vibes', 'maxBudget', 'routeStyle'].forEach((key) => { if (k[key] != null) state[key] = k[key]; });
      state.days = Object.assign(byCountry(0), state.days);
      if (Array.isArray(k.picked)) state.picked = k.picked.filter((c, i) => META[c] && k.picked.indexOf(c) === i);
      if (k.hasRoute && Array.isArray(k.order)) {
        const stops = byCountry(() => []);
        k.order.forEach((cid) => {
          if (!META[cid]) return;
          (k.stops[cid] || []).forEach((t) => { const p = poolEntry(cid, t[0]); if (p) stops[cid].push(toStop(p, t[1], t[2])); });
        });
        state.order = k.order.filter((c) => META[c]);
        state.stops = stops;
        state.screen = 'route';
      }
    } catch (e) { /* ignore a broken save */ }
  }

  // update(patch)           -> full render
  // update(patch, 'quiet')  -> no render (typing); caller refreshes the parts that changed
  function update(patch, mode) {
    const prevScreen = state.screen;
    Object.assign(state, patch);
    save();
    if (mode === 'quiet') return;
    render();
    if (state.screen !== prevScreen) window.scrollTo(0, 0);
  }

  function updStops(cid, fn) {
    const all = Object.assign({}, state.stops);
    all[cid] = fn(all[cid].slice());
    update({ stops: all });
  }

  function clearTimers() { timers.forEach((t) => clearTimeout(t)); timers = []; }

  // The countries on the plan screen. Saves from before the "Add country" button, and shared links,
  // only have days: every country with days is on the list. A country that is not on the list has no days.
  function syncPicked() {
    const picked = (state.picked || []).filter((c) => META[c]);
    COUNTRY_ORDER.forEach((c) => { if (state.days[c] > 0 && picked.indexOf(c) < 0) picked.push(c); });
    const days = Object.assign({}, state.days);
    CIDS.forEach((c) => { if (picked.indexOf(c) < 0) days[c] = 0; });
    state.picked = picked;
    state.days = days;
  }

  // Finding a country by what you type: English and Dutch names, common typos and the best-known islands
  const COUNTRY_ALIASES = {
    th: ['Thailand', 'Thai', 'Thailande', 'Siam', 'Phuket', 'Bangkok'],
    la: ['Laos', 'Lao'],
    kh: ['Cambodia', 'Cambodja', 'Kambodja', 'Cambodge', 'Kampuchea', 'Angkor'],
    vn: ['Vietnam', 'Viet Nam', 'Hanoi'],
    my: ['Malaysia', 'Maleisie', 'Malaisie', 'Borneo', 'Kuala Lumpur'],
    sg: ['Singapore', 'Singapur', 'Singapoer', 'Singapour'],
    id: ['Indonesia', 'Indonesie', 'Bali', 'Java', 'Lombok', 'Gili'],
    ph: ['Philippines', 'Filipijnen', 'Phillipines', 'Philipines', 'Phillippines', 'Filipinas', 'Pilipinas', 'Palawan'],
    jp: ['Japan', 'Japon', 'Nippon', 'Nihon', 'Tokyo']
  };
  // Days a country starts with when you add it (Singapore is a short stop)
  const START_DAYS = { sg: 2 };
  function normName(t) {
    return String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z]/g, '');
  }
  function editDistance(a, b) {
    let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
    for (let i = 1; i <= a.length; i++) {
      const cur = [i];
      for (let j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = cur;
    }
    return prev[b.length];
  }
  // Best first: the name starts with what you typed, then any name that does, then a name that contains it, then a typo
  function matchCountries(query) {
    const q = normName(query);
    if (!q) return [];
    return COUNTRY_ORDER.map((cid) => {
      let best = 9, via = null;
      COUNTRY_ALIASES[cid].forEach((alias, i) => {
        const a = normName(alias);
        let r = 9;
        if (a.indexOf(q) === 0) r = i === 0 ? 0 : 1;
        else if (q.length >= 3 && a.indexOf(q) > 0) r = 2;
        else if (q.length >= 4 && editDistance(q, a.slice(0, q.length)) <= (q.length >= 7 ? 2 : 1)) r = 3;
        if (r < best) { best = r; via = i === 0 ? null : alias; }
      });
      return { cid: cid, rank: best, via: via };
    }).filter((x) => x.rank < 9).sort((a, b) => a.rank - b.rank || COUNTRY_ORDER.indexOf(a.cid) - COUNTRY_ORDER.indexOf(b.cid));
  }

  function addCountry(cid) {
    if (!META[cid]) return;
    if (state.picked.indexOf(cid) >= 0) { const inp = document.getElementById('days-' + cid); if (inp) inp.focus(); return; }
    const days = Object.assign({}, state.days);
    days[cid] = START_DAYS[cid] || 7;
    update({ picked: state.picked.concat([cid]), days: days, countryAdd: false, countryQuery: '' });
    track('country-added');
    const inp = document.getElementById('days-' + cid);
    if (inp) { inp.focus({ preventScroll: true }); try { inp.select(); } catch (e) { /* fine */ } inp.scrollIntoView({ block: 'nearest' }); }
  }

  function removeCountry(cid) {
    const days = Object.assign({}, state.days);
    days[cid] = 0;
    const i = state.picked.indexOf(cid);
    const picked = state.picked.filter((c) => c !== cid);
    update({ picked: picked, days: days, countryQuery: '' });
    // Focus the next country's remove button, else the one before, else the add button or field
    const next = picked[i] || picked[i - 1];
    const target = next ? document.querySelector('[data-action="country-remove"][data-cid="' + next + '"]') : null;
    const fallback = document.querySelector('[data-action="country-open"]') || document.getElementById('br-country');
    const el = target || fallback;
    if (el) el.focus({ preventScroll: true });
    const live = document.getElementById('country-status');
    if (live) live.textContent = META[cid].name + ' removed';
  }

  function generate() {
    const planDays = CIDS.reduce((a, k) => a + (state.days[k] || 0), 0);
    if (!planDays) return;
    const r = buildRoute(state);
    clearTimers();
    if (state.fromLink || /[#&]r=/.test(location.hash)) {
      try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { /* fine */ }
    }
    update({ screen: 'loading', loadStep: 0, order: r.order, stops: r.stops, routeStyle: state.style, view: 'list', mapSel: 0, editing: false, adding: null, query: '', fromLink: false, feedback: null, fbText: '', fbDone: null, sheet: null });
    track('route-generated');
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const step = reduce ? 250 : 700;
    [1, 2, 3].forEach((n) => timers.push(setTimeout(() => update({ loadStep: n }), step * n)));
    timers.push(setTimeout(() => update({ screen: 'route' }), step * 3 + 500));
  }

  // ---------------------------------------------------------------------------
  // Rendering
  // ---------------------------------------------------------------------------

  function pressed(on) { return on ? 'true' : 'false'; }

  function renderPlan() {
    const s = state;
    const countries = s.picked.map((id) => {
      const m = META[id];
      const on = s.days[id] > 0;
      return '<div class="country-row">' +
        '<div class="badge' + (on ? '' : ' off') + '" id="badge-' + id + '"' + (on ? ' style="background:' + m.color + ';color:' + m.ink + '"' : '') + ' aria-hidden="true">' + m.code + '</div>' +
        '<div class="country-text"><span class="country-name">' + m.name + '</span>' +
          '<button class="country-remove" data-action="country-remove" data-cid="' + id + '" aria-label="Remove ' + m.name + '">' + ICON.xSmall + 'Remove</button></div>' +
        '<div class="stepper">' +
          '<button class="step" data-action="days" data-cid="' + id + '" data-d="-1" aria-label="One day less in ' + m.name + '">−</button>' +
          '<input class="step-input" id="days-' + id + '" data-input="days" data-cid="' + id + '" type="number" inputmode="numeric" pattern="[0-9]*" min="0" max="90" value="' + s.days[id] + '" aria-label="Days in ' + m.name + '">' +
          '<button class="step plus" data-action="days" data-cid="' + id + '" data-d="1" aria-label="One day more in ' + m.name + '">+</button>' +
        '</div></div>';
    }).join('') + (s.picked.length ? '<span class="hint">Tap a number to type it, or use − and +.</span>' : '') + renderCountryAdd();
    const styles = [['backpack', 'Backpack', 'hostels, street food'], ['mid', 'Mid-range', 'private rooms'], ['luxury', 'Luxury', 'hotels, transfers']]
      .map((b) => '<button class="pill" data-action="style" data-id="' + b[0] + '" aria-pressed="' + pressed(s.style === b[0]) + '"><span class="pill-label">' + b[1] + '</span><span class="pill-sub">' + b[2] + '</span></button>').join('');
    const paces = [['relaxed', 'Relaxed', 'longer at each stop'], ['active', 'Active', 'see more places']]
      .map((t) => '<button class="pill" data-action="pace" data-id="' + t[0] + '" aria-pressed="' + pressed(s.pace === t[0]) + '"><span class="pill-label">' + t[1] + '</span><span class="pill-sub">' + t[2] + '</span></button>').join('');
    const vibes = ['nature', 'city', 'party']
      .map((v) => '<button class="pill" data-action="vibe" data-id="' + v + '" aria-pressed="' + pressed(s.vibes[v]) + '"><span class="pill-label">' + TAG_LABEL[v] + '</span></button>').join('');
    return '<div class="screen">' +
      '<header class="topbar"><div class="brand"><div class="brand-mark">' + ICON.route + '</div><span class="brand-name">Backpacking Route</span></div>' +
        '<button class="icon-btn" data-action="info" aria-label="About this app">' + ICON.info + '</button></header>' +
      '<section class="hero"><span class="eyebrow">Southeast Asia &amp; Japan</span><h1>Plan your backpacking route in one minute</h1>' +
        '<p>Add your countries and days. We work out the route, the border crossings and your daily budget.</p></section>' +
      '<section class="block"><h2>1. Countries &amp; days</h2>' + countries + '<span class="sr-only" id="country-status" aria-live="polite"></span></section>' +
      '<section class="block"><h2>2. Travel style</h2><div class="pills three">' + styles + '</div></section>' +
      '<section class="block"><h2>3. Pace</h2><div class="pills two">' + paces + '</div></section>' +
      '<section class="block"><div class="block-head"><h2>4. What are you into?</h2><span class="hint">pick any</span></div><div class="pills three">' + vibes + '</div></section>' +
      '<section class="block"><div class="block-head"><h2>5. Your budget</h2><span class="hint">optional</span></div><div class="card">' +
        '<label class="field-label" for="br-budget">How much can you spend in total?</label>' +
        '<div class="money"><span aria-hidden="true">€</span><input id="br-budget" data-input="budget" type="number" inputmode="numeric" min="0" step="100" placeholder="e.g. 2500" value="' + esc(s.maxBudget) + '"></div>' +
        '<span class="hint">Leave out your flight to Asia. We check whether your route fits and show you where to save.</span></div></section>' +
      '<div style="flex-grow:1;min-height:24px"></div>' +
      '<div class="cta-bar"><div class="cta" id="plan-cta">' + renderPlanCta() + '</div></div>' +
      '<div class="footer-links"><button data-action="info">About</button><button data-action="info" data-focus="privacy">Privacy</button>' +
        '<button data-action="reset"' + (s.confirmReset ? ' class="danger"' : '') + '>' + (s.confirmReset ? 'Tap again to clear everything' : 'Start over') + '</button></div>' +
    '</div>';
  }

  // "+ Add country": a button, or (when it is open, or when there are no countries yet) a field to type a country in
  function renderCountryAdd() {
    const s = state;
    const left = COUNTRY_ORDER.filter((c) => s.picked.indexOf(c) < 0);
    if (!left.length) return '<span class="hint">That is every country we cover for now.</span>';
    const open = s.countryAdd || !s.picked.length;
    if (!open) return '<button class="add-btn add-country" data-action="country-open" aria-expanded="false">+ Add country</button>';
    return '<div class="country-add">' +
      '<label class="field-label" for="br-country">' + (s.picked.length ? 'Add a country' : 'Where do you want to go?') + '</label>' +
      '<div class="search-box">' + ICON.search + '<input id="br-country" data-input="country" type="text" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="done" placeholder="Type a country, e.g. Japan" value="' + esc(s.countryQuery) + '" aria-describedby="country-results-hint" aria-controls="country-results"></div>' +
      '<div id="country-results" class="country-results">' + renderCountryResults() + '</div>' +
      (s.picked.length ? '<button class="link-btn country-cancel" data-action="country-close">Cancel</button>' : '') +
    '</div>';
  }

  function countryChip(cid) {
    const m = META[cid];
    return '<button class="country-chip" data-action="country-add" data-cid="' + cid + '"><span class="mini-badge" style="background:' + m.color + ';color:' + m.ink + '" aria-hidden="true">' + m.code + '</span>' + m.name + '</button>';
  }

  function renderCountryResults() {
    const s = state;
    const left = COUNTRY_ORDER.filter((c) => s.picked.indexOf(c) < 0);
    const q = s.countryQuery.trim();
    if (!q) return '<span class="hint" id="country-results-hint">Type a name, or tap one:</span><div class="country-chips">' + left.map(countryChip).join('') + '</div>';
    const found = matchCountries(q);
    if (!found.length) {
      return '<span class="hint" id="country-results-hint">No country matches “' + esc(q) + '”. For now we plan these:</span><div class="country-chips">' + left.map(countryChip).join('') + '</div>';
    }
    const nq = normName(q);
    return '<span class="sr-only" id="country-results-hint">' + found.length + (found.length === 1 ? ' country matches' : ' countries match') + '. Press Enter to add the first one.</span>' +
      found.map((x) => {
        const m = META[x.cid];
        const taken = s.picked.indexOf(x.cid) >= 0;
        const at = normName(m.name).indexOf(nq) === 0 && !x.via ? Math.min(q.length, m.name.length) : 0;
        const name = at ? '<b>' + esc(m.name.slice(0, at)) + '</b>' + esc(m.name.slice(at)) : esc(m.name);
        return '<button class="match country-match" data-action="country-add" data-cid="' + x.cid + '"' + (taken ? ' disabled' : '') + '>' +
          '<span class="mini-badge" style="background:' + m.color + ';color:' + m.ink + '" aria-hidden="true">' + m.code + '</span>' +
          '<span class="match-name">' + name + '<span class="match-sub">' + esc(x.via && normName(x.via) !== normName(m.name) ? x.via + ' · ' + m.sub : m.sub) + '</span></span>' +
          (taken ? '<span class="tag">in your trip</span>' : '') + '</button>';
      }).join('');
  }

  function renderPlanCta() {
    const s = state;
    const planDays = CIDS.reduce((a, k) => a + (s.days[k] || 0), 0);
    const count = CIDS.filter((k) => s.days[k] > 0).length;
    const budget = Number(s.maxBudget) || 0;
    const sub = planDays ? count + (count === 1 ? ' country · ' : ' countries · ') + STYLE_LABEL[s.style] + ' · ' + (budget > 0 ? eur(budget) : 'no budget set') : (s.picked.length ? 'Add days to at least one country' : 'Add a country to start');
    return '<div style="min-width:0"><div class="cta-days">' + planDays + (planDays === 1 ? ' day' : ' days') + '</div>' +
      '<div class="cta-sub">' + sub + '</div></div>' +
      '<button class="btn-yellow" data-action="generate"' + (planDays ? '' : ' disabled') + '>Make my route ' + ICON.arrowR + '</button>';
  }

  function renderLoading() {
    const s = state;
    const vibeNames = ['nature', 'city', 'party'].filter((v) => s.vibes[v]).map((v) => TAG_LABEL[v]);
    const texts = [vibeNames.length ? 'Picking places for ' + vibeNames.join(' + ') : 'Picking the classic highlights', 'Finding the border crossings', 'Working out your daily budget'];
    const planDays = s.order.reduce((a, c) => a + s.days[c], 0);
    return '<div class="loading" role="status">' +
      '<div style="display:flex;justify-content:center"><svg aria-hidden="true" width="160" height="110" viewBox="0 0 160 110" fill="none">' +
        '<path class="br-route" d="M18 88 C 50 88, 40 30, 80 40 S 120 70, 142 22" stroke="#FFC93C" stroke-width="5" stroke-linecap="round"></path>' +
        '<circle class="br-dot" cx="18" cy="88" r="9" fill="#2BB3A3"></circle><circle cx="80" cy="40" r="6" fill="#F06595"></circle><circle class="br-dot" cx="142" cy="22" r="9" fill="#FFC93C"></circle></svg></div>' +
      '<div><h2>Building your route</h2><p>' + planDays + ' days through ' + s.order.length + (s.order.length === 1 ? ' country' : ' countries') + '</p></div>' +
      '<div class="load-steps">' + texts.map((t, i) => {
        const cls = s.loadStep > i ? ' done' : (s.loadStep === i ? ' active' : '');
        return '<div class="load-step' + cls + '"><div class="load-dot">' + (s.loadStep > i ? ICON.checkDark : '') + '</div><span>' + esc(t) + '</span></div>';
      }).join('') + '</div></div>';
  }

  function renderSearchResults(cid) {
    const m = META[cid];
    const q = state.query.trim().toLowerCase();
    if (!q) return '<span class="hint">Type one or two letters to see matching places.</span>';
    const inRoute = state.stops[cid].map((x) => x.place);
    const matches = m.pool.map((p, pi) => {
      const lower = p[0].toLowerCase();
      let at = lower.indexOf(q) === 0 ? 0 : -1;
      if (at < 0) { const w = lower.indexOf(' ' + q); if (w >= 0) at = w + 1; }
      return { p: p, pi: pi, at: at };
    }).filter((x) => x.at >= 0).sort((a, b) => (a.at === 0 ? 0 : 1) - (b.at === 0 ? 0 : 1) || b.p[2] - a.p[2]).slice(0, 6);
    if (!matches.length) return '<span class="hint">No match. For now we cover the ' + m.pool.length + ' most popular places in ' + inName(cid) + '.</span>';
    return matches.map((x) => {
      const taken = inRoute.indexOf(x.p[0]) >= 0;
      const name = esc(x.p[0].slice(0, x.at)) + '<b>' + esc(x.p[0].slice(x.at, x.at + q.length)) + '</b>' + esc(x.p[0].slice(x.at + q.length));
      const note = taken ? 'in your route' : TAG_LABEL[x.p[1].filter((t) => state.vibes[t])[0] || x.p[1][0]];
      return '<button class="match" data-action="add-place" data-cid="' + cid + '" data-pi="' + x.pi + '"' + (taken ? ' disabled' : '') + '>' +
        '<span class="match-name">' + name + '</span><span class="tag">' + note + '</span></button>';
    }).join('');
  }

  function renderLeg(leg) {
    const s = state;
    const m = leg.m;
    const arrowBg = m.ink === '#FFFFFF' ? 'rgba(255,255,255,0.22)' : 'rgba(20,33,61,0.12)';
    const stops = leg.list.map((x, k) => {
      const shown = x.tags.filter((t) => s.vibes[t])[0] || x.tags[0];
      if (!s.editing) {
        const h = k > 0 ? leg.hops[k - 1] : null;
        return (h ? '<div class="hop">' + hopText(h, leg.cid) + '</div>' : '') +
          '<div class="stop"><div class="dot" style="background:' + m.dot + '"></div><span class="stop-name">' + esc(x.place) + '</span>' +
          '<span class="tag">' + TAG_LABEL[shown] + '</span><span class="nights">' + x.nights + 'n</span></div>';
      }
      return '<div class="stop-edit"><div class="line"><div style="display:flex;align-items:center;gap:10px;min-width:0"><div class="dot" style="background:' + m.dot + '"></div><span class="stop-name">' + esc(x.place) + '</span></div>' +
          '<button class="remove" data-action="stop-remove" data-cid="' + leg.cid + '" data-k="' + k + '" aria-label="Remove ' + esc(x.place) + '">' + ICON.x + '</button></div>' +
        '<div class="line"><div style="display:flex;gap:6px">' +
          '<button class="mini" data-action="stop-up" data-cid="' + leg.cid + '" data-k="' + k + '" aria-label="Move ' + esc(x.place) + ' earlier">' + ICON.up + '</button>' +
          '<button class="mini" data-action="stop-down" data-cid="' + leg.cid + '" data-k="' + k + '" aria-label="Move ' + esc(x.place) + ' later">' + ICON.down + '</button></div>' +
          '<div style="display:flex;align-items:center;gap:4px">' +
          '<button class="mini" data-action="stop-dec" data-cid="' + leg.cid + '" data-k="' + k + '" aria-label="One night less in ' + esc(x.place) + '">−</button>' +
          '<span class="mini-val">' + x.nights + (x.nights === 1 ? ' night' : ' nights') + '</span>' +
          '<button class="mini plus" data-action="stop-inc" data-cid="' + leg.cid + '" data-k="' + k + '" aria-label="One night more in ' + esc(x.place) + '">+</button></div></div></div>';
    }).join('');
    let add = '';
    if (s.editing) {
      const open = s.adding === leg.cid;
      add = '<button class="add-btn" data-action="add-toggle" data-cid="' + leg.cid + '" aria-expanded="' + pressed(open) + '">' + (open ? 'Close' : '+ Add a place in ' + inName(leg.cid)) + '</button>';
      if (open) {
        add += '<div class="search"><label class="hint" style="font-weight:600" for="br-search-' + leg.cid + '">Search the top ' + m.pool.length + ' places in ' + inName(leg.cid) + '</label>' +
          '<div class="search-box">' + ICON.search + '<input id="br-search-' + leg.cid + '" data-input="search" data-cid="' + leg.cid + '" type="text" autocomplete="off" enterkeyhint="done" placeholder="Start typing, e.g. ko" value="' + esc(s.query) + '"></div>' +
          '<div id="results-' + leg.cid + '" style="display:flex;flex-direction:column;gap:8px">' + renderSearchResults(leg.cid) + '</div></div>';
      }
    }
    let border = '';
    if (leg.border) {
      const b = leg.border;
      border = '<div class="border' + (b.kind === 'closed' ? ' closed' : '') + '"><div class="border-icon">' + (b.kind === 'land' ? ICON.border : ICON.plane) + '</div>' +
        '<div class="border-text"><span class="border-title">' + b.title + '</span><span class="border-name">' + esc(b.name) + '</span><span class="border-info">' + esc(b.info) + '</span>' +
        (b.price ? '<span class="border-price">' + esc(b.price) + '</span>' : '') + '</div></div>';
      if (b.tip) {
        border += '<div class="border-tip"><span><strong>Tip:</strong> ' + esc(b.tip.text) + '</span>' +
          '<button class="btn-outline" data-action="' + b.tip.action + '" data-cid="' + b.tip.cid + '" data-place="' + esc(b.tip.place) + '">' + esc(b.tip.label) + '</button></div>';
      }
    }
    return '<div class="leg"><div class="leg-head" style="background:' + m.color + ';color:' + m.ink + '">' +
        (s.editing ? '<div class="arrows">' +
          '<button class="arrow" style="background:' + arrowBg + ';color:' + m.ink + '" data-action="country-move" data-i="' + leg.i + '" data-d="-1" aria-label="Move ' + m.name + ' earlier">' + ICON.up + '</button>' +
          '<button class="arrow" style="background:' + arrowBg + ';color:' + m.ink + '" data-action="country-move" data-i="' + leg.i + '" data-d="1" aria-label="Move ' + m.name + ' later">' + ICON.down + '</button></div>' : '') +
        '<div style="flex-grow:1;display:flex;flex-direction:column;gap:2px"><span class="leg-name">' + m.name + '</span><span class="leg-sub">' + leg.range + '</span></div>' +
        '<div style="display:flex;flex-direction:column;gap:2px;text-align:right"><span class="leg-cost">' + eur(leg.cost) + '</span><span class="leg-sub">' + leg.days + ' days · ≈ ' + eur(leg.days ? leg.cost / leg.days : leg.rate) + '/day</span></div></div>' +
      '<div class="leg-body">' + (leg.list.length ? stops : '<p class="empty">No stops yet. Add a place below.</p>') + add + '</div>' +
      border + '</div>';
  }

  function renderFeedback() {
    const s = state;
    const hasForm = !!formConfig();
    let inner;
    if (!s.feedback) {
      inner = '<div class="thumbs"><button class="thumb" data-action="fb" data-v="up">' + ICON.thumbUp + ' Yes</button>' +
        '<button class="thumb" data-action="fb" data-v="down">' + ICON.thumbDown + ' Not really</button></div>';
    } else if (!s.fbDone && hasForm) {
      const q = s.feedback === 'up' ? 'Thanks! Anything that would make it even better?' : 'Thanks for being honest. What was off about this route?';
      const ph = s.feedback === 'up' ? 'e.g. I would love to see Koh Lipe in the list' : 'e.g. too many places, or the costs felt too low';
      inner = '<label class="field-label" for="br-feedback">' + q + '</label>' +
        '<textarea id="br-feedback" data-input="fb" rows="3" maxlength="1000" placeholder="' + ph + '">' + esc(s.fbText) + '</textarea>' +
        '<div class="thumbs"><button class="btn-light" data-action="fb-skip">Skip</button>' +
        '<button class="btn-dark" id="fb-send" data-action="fb-send"' + (s.fbText.trim() ? '' : ' disabled') + '>Send</button></div>';
    } else {
      const failed = s.fbDone === 'failed';
      const text = failed ? 'Could not send it. You seem to be offline, try again later.' :
        (s.fbDone === 'sent' ? 'Thanks, we got your feedback!' : 'Thanks for your rating!');
      inner = '<div class="done' + (failed ? ' warn' : '') + '">' + (failed ? '' : ICON.check) + '<span>' + text + '</span></div>' +
        (failed ? '<button class="btn-dark" data-action="fb-send">Try again</button>' : '');
    }
    return '<section class="panel" id="feedback"><span class="panel-title">Was this route useful?</span>' + inner + '</section>';
  }

  function renderRoute() {
    const s = state;
    const d = describeRoute(s);
    const vibeNames = ['nature', 'city', 'party'].filter((v) => s.vibes[v]).map((v) => TAG_LABEL[v]);
    const chips = [STYLE_LABEL[s.routeStyle], s.pace === 'relaxed' ? 'Relaxed' : 'Active'].concat(vibeNames.length ? [vibeNames.join(' + ')] : []);
    const bar = d.legs.map((l) => '<div style="flex-grow:' + Math.max(l.days, 0.01) + ';background:' + l.m.bar + '"></div>').join('');
    const st = d.status;
    const budgetBlock = d.budget > 0 ?
      '<div style="display:flex;flex-direction:column;gap:8px"><div class="meter" role="img" aria-label="' + Math.round(d.pct * 100) + '% of your budget"><div style="width:' + Math.min(100, Math.round(d.pct * 100)) + '%;background:' + st.bar + '"></div></div>' +
      '<div class="meter-legend"><span>Estimated <strong>' + eur(d.total) + '</strong></span><span>Your budget <strong>' + eur(d.budget) + '</strong></span></div></div>' : '';
    const tips = d.tips.map((t) => '<div class="save-tip"><div><strong>' + esc(t.text) + '</strong><span class="saves">saves ≈ ' + t.saves + '</span></div>' +
      '<button class="btn-outline" data-action="' + t.action + '"' + (t.cid ? ' data-cid="' + t.cid + '"' : '') + (t.place ? ' data-place="' + esc(t.place) + '"' : '') + '>Apply</button></div>').join('');
    return '<div class="screen">' +
      '<header class="route-top"><button class="link-btn" data-action="back">' + ICON.arrowL + ' Change plan</button>' +
        '<div class="brand"><span class="brand-name">Backpacking Route</span><button class="icon-btn" data-action="info" aria-label="About this app">' + ICON.info + '</button></div></header>' +
      (s.fromLink ? '<div class="banner"><strong>Someone shared this route with you.</strong> Tap Customize to tweak it, or Change plan to make your own.</div>' : '') +
      '<section class="summary"><div class="summary-row"><div><span class="eyebrow">Your route</span><div class="big">' + d.totalDays + ' days</div></div>' +
        '<div style="text-align:right"><div class="muted-light">Estimated total</div><div class="mid">' + eur(d.total) + '</div><div class="muted-light">≈ ' + eur(d.totalDays ? d.total / d.totalDays : 0) + ' a day</div></div></div>' +
        '<div class="breakdown"><span><b>' + eur(d.stay) + '</b> sleeping, food &amp; activities</span><span><b>' + eur(d.transport) + '</b> buses &amp; ferries</span>' +
          (d.flights ? '<span><b>' + eur(d.flights) + '</b> flights (€' + Math.round(d.flightLow) + '–' + Math.round(d.flightHigh) + ')</span>' : '') + '</div>' +
        '<div class="days-bar" aria-hidden="true">' + bar + '</div>' +
        '<div class="chips">' + chips.map((c) => '<span class="chip">' + esc(c) + '</span>').join('') + '</div>' +
        '<button class="btn-yellow" data-action="share">' + ICON.share + ' Share this route</button></section>' +
      '<section class="panel"><div style="display:flex;justify-content:space-between;align-items:center;gap:12px"><span class="panel-title">Budget check</span>' +
        '<span class="status" style="background:' + st.bg + ';color:' + st.fg + '">' + st.label + '</span></div>' + budgetBlock +
        '<p>' + esc(st.text) + '</p>' + tips +
        '<div class="legend"><span><i style="background:#2F9E44"></i>Plenty of room</span><span><i style="background:#E8890C"></i>Tight</span><span><i style="background:#C92A2A"></i>Over budget</span></div></section>' +
      '<div class="day-head"><div><h2>Day by day</h2><span class="hint">' + (s.editing ? 'Move, remove or add places' : 'Our suggestion – tweak it any way you like') + '</span></div>' +
        '<button class="edit-btn' + (s.editing ? ' on' : '') + '" data-action="edit">' + (s.editing ? 'Done' : 'Customize') + '</button></div>' +
      d.legs.map(renderLeg).join('') +
      renderFeedback() +
      '<section class="fineprint"><strong>How we estimate costs</strong><span>Daily costs per country and travel style from backpacker budget sources, adjusted for local inflation and the euro–dollar rate, and for each place (islands cost more, small towns less). Buses, ferries and flights between countries are included as estimates. Not included: your flight to and from Asia, visas and big one-off activities like diving courses or the Angkor pass. Travel times are rough estimates from distance. Border status checked November 2026: borders and visa rules change, so always check before you go.</span><span>Prices as of October 2026</span></section>' +
      '<div class="footer-links" style="padding-top:12px"><button data-action="info">About</button><button data-action="info" data-focus="privacy">Privacy</button>' +
        '<button data-action="reset"' + (s.confirmReset ? ' class="danger"' : '') + '>' + (s.confirmReset ? 'Tap again to clear everything' : 'Start over') + '</button></div>' +
      '<div class="route-end"></div>' +
      (s.adding ? '' : '<button class="map-fab" data-action="view-map">' + ICON.map + ' Map</button>') + '</div>';
  }

  function renderShareSheet() {
    const d = describeRoute(state);
    const text = shareText(state, d);
    const canNative = !!navigator.share;
    const hasLink = !!shareLink(state);
    return '<div class="overlay" data-action="close-sheet"><div class="sheet" role="dialog" aria-modal="true" aria-labelledby="share-title" data-stop="1">' +
      '<div class="sheet-head"><h2 id="share-title">Share your route</h2><button class="close" data-action="close-sheet" aria-label="Close">' + ICON.x + '</button></div>' +
      '<div class="preview">' + esc(text) + '</div>' +
      '<div class="share-actions">' +
        (canNative ? '<button class="btn-dark" data-action="share-native">Share…</button>' : '') +
        '<a class="btn-wa" href="https://wa.me/?text=' + encodeURIComponent(text) + '" target="_blank" rel="noopener" data-track="route-shared-whatsapp">Send via WhatsApp</a>' +
        '<button class="btn-ghost" data-action="share-copy">' + (state.copied ? 'Copied!' : 'Copy text') + '</button></div>' +
      (hasLink ? '' : '<span class="hint">Open the app from its web address to include a link that opens this exact route.</span>') +
    '</div></div>';
  }

  function renderInfoSheet() {
    const hasForm = !!formConfig();
    const hasStats = !!(CFG.GOATCOUNTER_CODE || '').trim();
    return '<div class="overlay" data-action="close-sheet"><div class="sheet" role="dialog" aria-modal="true" aria-labelledby="info-title" data-stop="1">' +
      '<div class="sheet-head"><h2 id="info-title">About Backpacking Route</h2><button class="close" data-action="close-sheet" aria-label="Close">' + ICON.x + '</button></div>' +
      '<p>Hi, I\'m Camiel, a student from the Netherlands heading off to backpack Southeast Asia in 2027. Working out a route across borders, buses and a budget felt like a puzzle, so I built the planner I wanted myself, with AI (Claude) as my coding partner.</p>' +
      '<p>Your feedback through the "Was this route useful?" box helps me make it better.</p>' +
      '<h3>Good to know</h3>' +
      '<p>Costs, travel times and routes are estimates to help you plan, not promises. Border crossings were checked in November 2026, but borders, visa rules and prices change: always check official travel advice before you go.</p>' +
      '<h3 id="privacy">Privacy</h3>' +
      '<p>No account, no cookies. Your route is saved only on this device, in your browser. When you share a route, it travels inside the link.</p>' +
      (hasForm ? '<p>If you send feedback, your rating, your comment and the route go to a Google Form that only I can read. Please don\'t include personal details.</p>' : '') +
      (hasStats ? '<p>I count visits with GoatCounter, which uses no cookies and doesn\'t track you across websites.</p>' : '') +
      '<p class="hint">Inter font by The Inter Project Authors, SIL Open Font License 1.1.</p>' +
    '</div></div>';
  }


  // ---------------------------------------------------------------------------
  // Map: your route on the real country outlines (geo.js)
  // ---------------------------------------------------------------------------

  // World units: 100 per degree of longitude, Mercator for latitude. On screen: world × k + t.
  const wx = (lng) => lng * 100;
  const wy = (lat) => -Math.log(Math.tan(Math.PI / 4 + lat * Math.PI / 360)) * 18000 / Math.PI;
  const LAND_TINT = { th: '#CFE5E1', la: '#D5E8D4', kh: '#F5D5E1', vn: '#FBEBC0', my: '#D6E2FB', sg: '#FBD5DD', id: '#FCE1CC', ph: '#E6DCFA', jp: '#DCDDF5' };
  let landSvg = null;
  function landPaths() {
    if (landSvg !== null) return landSvg;
    landSvg = String(window.BR_GEO || '').split('\n').filter(Boolean).map((line) => {
      const code = line.slice(0, 2);
      let x = 0, y = 0;
      const d = line.slice(3).split(' ').map((pair, i) => {
        const v = pair.split(',');
        if (i) { x += +v[0]; y += +v[1]; } else { x = +v[0]; y = +v[1]; }
        return (i ? 'L' : 'M') + wx(x / 100).toFixed(1) + ' ' + wy(y / 100).toFixed(1);
      }).join('') + 'Z';
      return '<path d="' + d + '" fill="' + (LAND_TINT[code] || '#ECE8DE') + '"></path>';
    }).join('');
    return landSvg;
  }

  let mapData = null;                      // stops, lines and borders of the route
  let mapView = null;                      // { k, tx, ty }
  let mapKey = '';                         // the route the view belongs to
  let mapBox = { w: 0, h: 0, top: 0, bottom: 0 };
  let mapFly = 0, mapFrame = 0, mapFocus = false;

  function buildMapData() {
    const d = describeRoute(state);
    const stops = [], lines = [], borders = [];
    let day = 1;
    d.legs.forEach((leg, li) => {
      leg.list.forEach((x, k) => {
        stops.push({ x: x, cid: leg.cid, leg: leg, k: k, d0: day, d1: day + x.nights - 1 });
        day += x.nights;
        if (k > 0) { const h = leg.hops[k - 1]; lines.push({ a: leg.list[k - 1], b: x, kind: h.fly ? 'fly' : (h.ferry ? 'ferry' : 'bus') }); }
      });
      const b = leg.border, nxt = d.legs[li + 1];
      if (!b || !nxt || !leg.list.length || !nxt.list.length) return;
      const last = leg.list[leg.list.length - 1], first = nxt.list[0];
      if (b.pt) {
        lines.push({ a: last, b: b.pt, kind: 'bus' }, { a: b.pt, b: first, kind: 'bus' });
        borders.push(b.pt);
      } else if (b.air) {
        if (km(last, b.air[0]) > 15) lines.push({ a: last, b: b.air[0], kind: 'bus' });
        lines.push({ a: b.air[0], b: b.air[1], kind: 'fly' });
        if (km(first, b.air[1]) > 15) lines.push({ a: b.air[1], b: first, kind: 'bus' });
      }
    });
    return { stops: stops, lines: lines, borders: borders };
  }
  function mapPoints() {
    return mapData.stops.length ? mapData.stops.map((t) => t.x).concat(mapData.borders) : [{ lat: 8, lng: 98 }, { lat: 23, lng: 110 }];
  }

  // The view that shows these points in the part of the screen between the top bar and the sheet
  function fitView(points, maxK) {
    const pad = 40;
    const xs = points.map((p) => wx(p.lng)), ys = points.map((p) => wy(p.lat));
    const x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs), y0 = Math.min.apply(null, ys), y1 = Math.max.apply(null, ys);
    const vw = Math.max(80, mapBox.w - 2 * pad), vh = Math.max(80, mapBox.h - mapBox.top - mapBox.bottom - 2 * pad);
    const k = Math.min(maxK || 4, vw / Math.max(x1 - x0, 1), vh / Math.max(y1 - y0, 1));
    return { k: k, tx: mapBox.w / 2 - k * (x0 + x1) / 2, ty: mapBox.top + pad + vh / 2 - k * (y0 + y1) / 2 };
  }
  // Zoom in on a stop with the one before and after it in view
  function focusView(i) {
    const st = mapData.stops;
    const pts = [st[i].x].concat(st[i - 1] ? [st[i - 1].x] : [], st[i + 1] ? [st[i + 1].x] : []);
    const all = fitView(mapPoints()), v = fitView(pts, 1.5);
    return v.k < all.k ? all : v;
  }
  function flyTo(target) {
    cancelAnimationFrame(mapFly);
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || !mapView) { mapView = target; drawMap(); return; }
    const from = mapView, t0 = performance.now();
    const cx = mapBox.w / 2, cy = mapBox.top + (mapBox.h - mapBox.top - mapBox.bottom) / 2;
    const a = { x: (cx - from.tx) / from.k, y: (cy - from.ty) / from.k }, b = { x: (cx - target.tx) / target.k, y: (cy - target.ty) / target.k };
    const step = (now) => {
      const t = Math.min(1, (now - t0) / 450), e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      const k = Math.exp(Math.log(from.k) + (Math.log(target.k) - Math.log(from.k)) * e);
      mapView = { k: k, tx: cx - k * (a.x + (b.x - a.x) * e), ty: cy - k * (a.y + (b.y - a.y) * e) };
      drawMap();
      mapFly = t < 1 ? requestAnimationFrame(step) : 0;
    };
    mapFly = requestAnimationFrame(step);
  }
  function requestDraw() { if (!mapFrame) mapFrame = requestAnimationFrame(() => { mapFrame = 0; drawMap(); }); }

  function selectStop(i) {
    if (!mapData || !mapData.stops.length) return;
    const n = mapData.stops.length;
    i = Math.max(0, Math.min(n - 1, i));
    mapFocus = true;
    update({ mapSel: i });
    announce(mapData.stops[i].x.place + ', stop ' + (i + 1) + ' of ' + n);
  }

  function drawMap() {
    const v = mapView, md = mapData, land = $('#map-land'), over = $('#map-over');
    if (!v || !md || !land || !over) return;
    land.setAttribute('transform', 'matrix(' + v.k + ' 0 0 ' + v.k + ' ' + v.tx.toFixed(1) + ' ' + v.ty.toFixed(1) + ')');
    const P = (p) => ({ x: wx(p.lng) * v.k + v.tx, y: wy(p.lat) * v.k + v.ty });
    const f = (n) => n.toFixed(1);
    let casing = '', lines = '', marks = '', labels = '';
    md.lines.forEach((l) => {
      const a = P(l.a), b = P(l.b);
      if (l.kind === 'fly') {
        const c = { x: (a.x + b.x) / 2 + (b.y - a.y) * 0.25, y: (a.y + b.y) / 2 - (b.x - a.x) * 0.25 };
        lines += '<path d="M' + f(a.x) + ' ' + f(a.y) + 'Q' + f(c.x) + ' ' + f(c.y) + ' ' + f(b.x) + ' ' + f(b.y) + '" fill="none" stroke="#14213D" stroke-width="2.4" stroke-dasharray="7 6" stroke-linecap="round"></path>';
        return;
      }
      const seg = 'x1="' + f(a.x) + '" y1="' + f(a.y) + '" x2="' + f(b.x) + '" y2="' + f(b.y) + '"';
      casing += '<line ' + seg + ' stroke="#FFFFFF" stroke-width="7" stroke-linecap="round"></line>';
      lines += '<line ' + seg + ' stroke="#14213D" stroke-linecap="round" ' + (l.kind === 'ferry' ? 'stroke-width="3.8" stroke-dasharray="0.1 7"' : 'stroke-width="3"') + '></line>';
    });
    md.borders.forEach((b) => {
      const p = P(b);
      marks += '<rect x="' + f(p.x - 6) + '" y="' + f(p.y - 6) + '" width="12" height="12" rx="2.5" transform="rotate(45 ' + f(p.x) + ' ' + f(p.y) + ')" fill="#FFFFFF" stroke="#14213D" stroke-width="2.2"></rect>';
    });
    const sel = Math.max(0, Math.min(md.stops.length - 1, state.mapSel));
    const sp = md.stops.map((t) => P(t.x));
    // Labels go where they fit; markers keep their space free
    const taken = sp.map((p) => ({ x: p.x - 12, y: p.y - 12, w: 24, h: 24 }));
    const free = (r) => !taken.some((q) => r.x < q.x + q.w && r.x + r.w > q.x && r.y < q.y + q.h && r.y + r.h > q.y);
    const bottom = mapBox.h - mapBox.bottom;
    md.stops.forEach((t, i) => {
      const p = sp[i], m = META[t.cid], on = i === sel, r = on ? 13 : 10;
      if (on) marks += '<circle cx="' + f(p.x) + '" cy="' + f(p.y) + '" r="24" fill="' + m.color + '" fill-opacity="0.22"></circle>';
      marks += '<circle cx="' + f(p.x) + '" cy="' + f(p.y) + '" r="' + r + '" fill="' + m.color + '" stroke="#FFFFFF" stroke-width="2.5"></circle>' +
        '<text x="' + f(p.x) + '" y="' + f(p.y + (on ? 4.3 : 3.6)) + '" text-anchor="middle" font-size="' + (on ? 12 : 10) + '" font-weight="700" fill="' + m.ink + '">' + (i + 1) + '</text>';
    });
    if (md.stops.length) {
      const p = sp[sel], name = md.stops[sel].x.place, w = name.length * 8 + 26;
      const r = { x: p.x - w / 2, y: p.y - 52, w: w, h: 30 };
      taken.push(r);
      labels += '<rect x="' + f(r.x) + '" y="' + f(r.y) + '" width="' + f(w) + '" height="30" rx="15" fill="#14213D"></rect>' +
        '<text x="' + f(p.x) + '" y="' + f(r.y + 20) + '" text-anchor="middle" font-size="14" font-weight="700" fill="#FFFFFF">' + esc(name) + '</text>';
    }
    const order = md.stops.map((t, i) => i).filter((i) => i !== sel)
      .sort((a, b) => (Math.abs(a - sel) === 1 ? 0 : 1) - (Math.abs(b - sel) === 1 ? 0 : 1) || (md.stops[b].x.score || 0) - (md.stops[a].x.score || 0));
    order.forEach((i) => {
      const p = sp[i], name = md.stops[i].x.place, w = name.length * 6.9 + 4;
      if (p.x < -60 || p.x > mapBox.w + 60 || p.y < mapBox.top - 10 || p.y > bottom + 10) return;
      const tries = [{ x: p.x + 15, y: p.y - 9, a: 'start' }, { x: p.x - 15 - w, y: p.y - 9, a: 'end' }, { x: p.x - w / 2, y: p.y + 14, a: 'middle' }];
      const spot = tries.find((c) => free({ x: c.x, y: c.y, w: w, h: 18 }) && c.x > 4 && c.x + w < mapBox.w - 4 && c.y > mapBox.top && c.y + 18 < bottom);
      if (!spot) return;
      taken.push({ x: spot.x, y: spot.y, w: w, h: 18 });
      const tx = spot.a === 'start' ? spot.x : (spot.a === 'end' ? spot.x + w : spot.x + w / 2);
      labels += '<text x="' + f(tx) + '" y="' + f(spot.y + 13) + '" text-anchor="' + spot.a + '" font-size="12" font-weight="600" fill="#14213D" stroke="#FFFFFF" stroke-width="3.5" stroke-linejoin="round" paint-order="stroke">' + esc(name) + '</text>';
    });
    over.innerHTML = casing + lines + marks + labels;
  }

  function stopAt(pt) {
    if (!mapData || !mapView) return -1;
    let best = -1, bestD = 26;
    mapData.stops.forEach((t, i) => {
      const d = Math.hypot(wx(t.x.lng) * mapView.k + mapView.tx - pt.x, wy(t.x.lat) * mapView.k + mapView.ty - pt.y);
      if (d < bestD) { bestD = d; best = i; }
    });
    return best;
  }

  // Drag to move, pinch or scroll to zoom, tap a stop to open it
  function bindMap(svg) {
    const pts = new Map();
    let downAt = null, travel = 0;
    const rel = (e) => { const r = svg.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    const zoomAt = (p, factor) => {
      const k = Math.max(0.05, Math.min(14, mapView.k * factor)), g = k / mapView.k;
      mapView = { k: k, tx: p.x - (p.x - mapView.tx) * g, ty: p.y - (p.y - mapView.ty) * g };
    };
    svg.addEventListener('pointerdown', (e) => {
      cancelAnimationFrame(mapFly); mapFly = 0;
      try { svg.setPointerCapture(e.pointerId); } catch (err) { /* fine */ }
      pts.set(e.pointerId, rel(e));
      if (pts.size === 1) { downAt = rel(e); travel = 0; } else travel = 99;
    });
    svg.addEventListener('pointermove', (e) => {
      if (!pts.has(e.pointerId) || !mapView) return;
      const prev = pts.get(e.pointerId), cur = rel(e);
      if (pts.size === 1) mapView = { k: mapView.k, tx: mapView.tx + cur.x - prev.x, ty: mapView.ty + cur.y - prev.y };
      else {
        let other = null;
        pts.forEach((p, id) => { if (id !== e.pointerId) other = p; });
        const d0 = Math.hypot(prev.x - other.x, prev.y - other.y), d1 = Math.hypot(cur.x - other.x, cur.y - other.y);
        const m0 = { x: (prev.x + other.x) / 2, y: (prev.y + other.y) / 2 }, m1 = { x: (cur.x + other.x) / 2, y: (cur.y + other.y) / 2 };
        if (d0 > 0) zoomAt(m0, d1 / d0);
        mapView = { k: mapView.k, tx: mapView.tx + m1.x - m0.x, ty: mapView.ty + m1.y - m0.y };
      }
      travel += Math.hypot(cur.x - prev.x, cur.y - prev.y);
      pts.set(e.pointerId, cur);
      requestDraw();
    });
    const up = (e) => {
      if (!pts.has(e.pointerId)) return;
      pts.delete(e.pointerId);
      if (e.type === 'pointerup' && !pts.size && travel < 8 && downAt) { const i = stopAt(downAt); if (i >= 0) selectStop(i); }
    };
    svg.addEventListener('pointerup', up);
    svg.addEventListener('pointercancel', up);
    svg.addEventListener('wheel', (e) => { e.preventDefault(); if (!mapView) return; cancelAnimationFrame(mapFly); mapFly = 0; zoomAt(rel(e), Math.exp(-e.deltaY * 0.0015)); requestDraw(); }, { passive: false });
  }

  function measureMap() {
    const svg = $('#map-svg');
    if (!svg) return null;
    const r = svg.getBoundingClientRect(), top = $('.map-top'), sheet = $('.map-sheet');
    mapBox = { w: r.width, h: r.height, top: top ? top.getBoundingClientRect().bottom - r.top + 8 : 64, bottom: sheet ? r.bottom - sheet.getBoundingClientRect().top : 300 };
    return svg;
  }

  function initMap() {
    const svg = measureMap();
    if (!svg) return;
    $('#map-land').innerHTML = landPaths();
    const key = state.order.join() + '|' + mapData.stops.map((t) => t.x.place).join('|');
    if (!mapView || key !== mapKey) { mapKey = key; mapView = fitView(mapPoints()); }
    drawMap();
    bindMap(svg);
    if (mapFocus && mapData.stops.length) { mapFocus = false; flyTo(focusView(Math.max(0, Math.min(mapData.stops.length - 1, state.mapSel)))); }
    const chip = $('.map-chip[aria-current="true"]'), strip = $('.map-chips');
    if (chip && strip) strip.scrollLeft = chip.offsetLeft - strip.clientWidth / 2 + chip.offsetWidth / 2;
  }

  function renderMap() {
    mapData = buildMapData();
    const st = mapData.stops, n = st.length;
    const i = Math.max(0, Math.min(n - 1, state.mapSel || 0));
    let sheet;
    if (!n) sheet = '<p class="map-empty">No stops yet. Go back to the list to add places.</p>';
    else {
      const t = st[i], m = META[t.cid], x = t.x, leg = t.leg;
      const perDay = m.rates[state.routeStyle] * (x.factor || 1);
      let next;
      if (t.k < leg.list.length - 1) {
        const h = leg.hops[t.k];
        next = (h.fly ? ICON.planeDark : (h.ferry ? ICON.boat : ICON.bus)) + '<span><strong>Next: ' + esc(leg.list[t.k + 1].place) + '</strong> · ' + hopText(h, t.cid) + '</span>';
      } else if (leg.border) {
        const b = leg.border;
        next = b.kind === 'land'
          ? ICON.borderDark + '<span><strong>Next: border ' + esc(b.name) + '</strong> · ' + esc(b.price.replace(/, visa not included$/, '')) + '</span>'
          : ICON.planeDark + '<span><strong>Next: ' + esc(b.name) + '</strong> · flight ≈ €' + b.flightLow + '–' + b.flightHigh + '</span>';
      } else next = ICON.flag + '<span><strong>Last stop of your trip</strong></span>';
      sheet = '<div class="map-meta"><span class="map-country"><span class="map-badge" style="background:' + m.color + ';color:' + m.ink + '">' + m.code + '</span>' + m.name + ' · ' + leg.range + '</span><span>Stop ' + (i + 1) + ' of ' + n + '</span></div>' +
        '<h2 class="map-name">' + esc(x.place) + '</h2>' +
        '<span class="map-sub">' + x.nights + (x.nights === 1 ? ' night' : ' nights') + ' · Day ' + t.d0 + (t.d1 > t.d0 ? '–' + t.d1 : '') + ' · ≈ ' + eur(perDay) + ' a day here</span>' +
        '<div class="map-next">' + next + '</div>' +
        '<div class="map-strip"><button class="map-step" data-action="map-prev" aria-label="Previous stop"' + (i === 0 ? ' disabled' : '') + '>' + ICON.chevL + '</button>' +
          '<div class="map-chips">' + st.map((u, j) => '<button class="map-chip" data-action="map-sel" data-k="' + j + '"' + (j === i ? ' aria-current="true"' : '') + '>' +
            '<span class="map-num" style="background:' + META[u.cid].color + ';color:' + META[u.cid].ink + '">' + (j + 1) + '</span>' + esc(u.x.place) + '</button>').join('') + '</div>' +
          '<button class="map-step" data-action="map-next" aria-label="Next stop"' + (i === n - 1 ? ' disabled' : '') + '>' + ICON.chevR + '</button></div>';
    }
    return '<div class="map-screen" role="dialog" aria-modal="true" aria-label="Map of your route">' +
      '<svg id="map-svg" class="map-svg" role="img" aria-label="Map of your route with ' + n + ' stops. Use the list of stops below to go through them."><rect width="100%" height="100%" fill="#D3E5EE"></rect><g id="map-land"></g><g id="map-over"></g></svg>' +
      '<div class="map-top"><button class="map-round" data-action="view-list" aria-label="Back to the list">' + ICON.arrowL + '</button>' +
        '<div class="seg" role="group" aria-label="View"><button data-action="view-list" aria-pressed="false">List</button><button data-action="map-fit" aria-pressed="true">Map</button></div>' +
        '<button class="map-round" data-action="map-fit" aria-label="Show the whole route">' + ICON.fit + '</button></div>' +
      '<section class="map-sheet" aria-label="Stop details">' + sheet + '</section></div>';
  }
  // A turned phone or a resized window: show the whole route again
  window.addEventListener('resize', () => { if (measureMap() && mapData) { cancelAnimationFrame(mapFly); mapFly = 0; mapView = fitView(mapPoints()); drawMap(); } });

  // Re-render while keeping focus and cursor where they were
  function render() {
    const app = $('#app');
    const active = document.activeElement;
    const focusId = active && active.id ? active.id : null;
    const focusAction = !focusId && active && active.dataset ? active.dataset.action + '|' + (active.dataset.cid || '') + '|' + (active.dataset.k || '') + '|' + (active.dataset.id || '') + '|' + (active.dataset.v || '') : null;
    let sel = null;
    try { if (focusId && active.selectionStart != null) sel = [active.selectionStart, active.selectionEnd]; } catch (e) { /* number inputs have no selection */ }

    app.innerHTML = state.screen === 'plan' ? renderPlan() : (state.screen === 'loading' ? renderLoading() : renderRoute());
    const sheetRoot = $('#sheet-root');
    sheetRoot.innerHTML = state.sheet === 'share' ? renderShareSheet() : (state.sheet === 'info' ? renderInfoSheet() : '');
    const mapOpen = state.screen === 'route' && state.view === 'map';
    $('#map-root').innerHTML = mapOpen ? renderMap() : '';
    document.body.style.overflow = state.sheet || mapOpen ? 'hidden' : '';
    if (mapOpen) initMap();

    let target = null;
    if (focusId) target = document.getElementById(focusId);
    else if (focusAction) {
      const parts = focusAction.split('|');
      target = Array.prototype.find.call(document.querySelectorAll('[data-action="' + parts[0] + '"]'), (el) =>
        (el.dataset.cid || '') === parts[1] && (el.dataset.k || '') === parts[2] && (el.dataset.id || '') === parts[3] && (el.dataset.v || '') === parts[4]);
    }
    if (target && !state.sheet) {
      target.focus({ preventScroll: true });
      if (sel) { try { target.setSelectionRange(sel[0], sel[1]); } catch (e) { /* not a text field */ } }
    }
  }

  // ---------------------------------------------------------------------------
  // Events
  // ---------------------------------------------------------------------------

  function onClick(e) {
    const trackEl = e.target.closest('[data-track]');
    if (trackEl) track(trackEl.dataset.track);
    const el = e.target.closest('[data-action]');
    if (!el) return;
    // Clicks inside a sheet never close it through the backdrop
    if (el.dataset.action === 'close-sheet' && el.classList.contains('overlay') && e.target.closest('[data-stop]')) return;
    if (el.disabled) return;
    const a = el.dataset.action;
    const cid = el.dataset.cid;
    const k = parseInt(el.dataset.k, 10);
    const s = state;

    switch (a) {
      case 'days': { const n = Object.assign({}, s.days); n[cid] = Math.max(0, Math.min(90, n[cid] + parseInt(el.dataset.d, 10))); update({ days: n }); break; }
      case 'country-open': update({ countryAdd: true, countryQuery: '' }); { const inp = document.getElementById('br-country'); if (inp) inp.focus(); } break;
      case 'country-close': update({ countryAdd: false, countryQuery: '' }); { const b = $('[data-action="country-open"]'); if (b) b.focus(); } break;
      case 'country-add': addCountry(cid); break;
      case 'country-remove': removeCountry(cid); break;
      case 'style': update({ style: el.dataset.id }); break;
      case 'pace': update({ pace: el.dataset.id }); break;
      case 'vibe': { const n = Object.assign({}, s.vibes); n[el.dataset.id] = !n[el.dataset.id]; update({ vibes: n }); break; }
      case 'generate': generate(); break;
      case 'reset': {
        if (!s.confirmReset) {
          update({ confirmReset: true });
          clearTimeout(resetTimer);
          resetTimer = setTimeout(() => { if (state.confirmReset) update({ confirmReset: false }); }, 4000);
          break;
        }
        clearTimeout(resetTimer);
        clearTimers();
        try { localStorage.removeItem(STORE_KEY); } catch (err) { /* nothing saved */ }
        try { history.replaceState(null, '', location.pathname + location.search); } catch (err) { /* fine */ }
        state = defaultState();
        render();
        window.scrollTo(0, 0);
        announce('Cleared. You can start a new route.');
        break;
      }
      case 'back': clearTimers(); update({ screen: 'plan', fromLink: false, sheet: null, editing: false, adding: null, view: 'list' }); break;
      case 'view-map': mapFocus = false; update({ view: 'map', adding: null }); track('map-opened'); { const b = $('.seg [data-action="view-list"]'); if (b) b.focus(); } break;
      case 'view-list': update({ view: 'list' }); { const b = $('.map-fab'); if (b) b.focus({ preventScroll: true }); } break;
      case 'map-sel': selectStop(k); break;
      case 'map-prev': selectStop(s.mapSel - 1); break;
      case 'map-next': selectStop(s.mapSel + 1); break;
      case 'map-fit': if (mapData && mapData.stops.length) flyTo(fitView(mapPoints())); break;
      case 'info': {
        update({ sheet: 'info' });
        const focus = el.dataset.focus ? document.getElementById(el.dataset.focus) : null;
        if (focus) focus.scrollIntoView({ block: 'start' });
        const close = $('#sheet-root .close'); if (close) close.focus();
        break;
      }
      case 'share': update({ sheet: 'share', copied: false }); { const c = $('#sheet-root .close'); if (c) c.focus(); } break;
      case 'close-sheet': update({ sheet: null }); break;
      case 'share-native': {
        const text = shareText(s, describeRoute(s));
        track('route-shared-native');
        try { navigator.share({ title: 'My backpacking route', text: text }).catch(() => {}); } catch (err) { /* not available */ }
        break;
      }
      case 'share-copy': {
        const text = shareText(s, describeRoute(s));
        const done = () => { update({ copied: true }); announce('Copied to clipboard'); track('route-shared-copy'); };
        const fallback = () => {
          const ta = document.createElement('textarea');
          ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
          document.body.appendChild(ta); ta.select();
          try { document.execCommand('copy'); done(); } catch (err) { /* nothing more we can do */ }
          document.body.removeChild(ta);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, fallback); else fallback();
        break;
      }
      case 'edit': update({ editing: !s.editing, adding: null, query: '', fromLink: false }); break;
      case 'country-move': {
        const i = parseInt(el.dataset.i, 10), j = i + parseInt(el.dataset.d, 10);
        if (j < 0 || j >= s.order.length) break;
        const o = s.order.slice(); const t = o[i]; o[i] = o[j]; o[j] = t;
        const stops = Object.assign({}, s.stops);
        const draft = { order: o, stops: stops };
        const from = Math.max(0, Math.min(i, j) - 1), to = Math.min(o.length - 1, Math.max(i, j) + 1);
        ['set', 'live'].forEach((mode) => {
          for (let x = from; x <= to; x++) { const c = o[x]; const e = routeEnds(draft, c, mode); stops[c] = arrange(c, stops[c], e.entry, e.exit); }
        });
        update({ order: o, stops: stops });
        announce(META[o[j]].name + ' moved. Stops re-ordered for the new arrival.');
        break;
      }
      case 'stop-inc': updStops(cid, (l) => { l[k] = Object.assign({}, l[k], { nights: Math.min(30, l[k].nights + 1) }); return l; }); break;
      case 'stop-dec': updStops(cid, (l) => { l[k] = Object.assign({}, l[k], { nights: Math.max(1, l[k].nights - 1) }); return l; }); break;
      case 'stop-remove': updStops(cid, (l) => { l.splice(k, 1); return l; }); announce('Removed'); break;
      case 'stop-up': updStops(cid, (l) => { if (k > 0) { const t = l[k - 1]; l[k - 1] = l[k]; l[k] = t; } return l; }); break;
      case 'stop-down': updStops(cid, (l) => { if (k < l.length - 1) { const t = l[k + 1]; l[k + 1] = l[k]; l[k] = t; } return l; }); break;
      case 'add-toggle': {
        const open = s.adding === cid;
        update({ adding: open ? null : cid, query: '' });
        if (!open) { const input = document.getElementById('br-search-' + cid); if (input) input.focus(); }
        break;
      }
      case 'add-place': addPlace(cid, META[cid].pool[parseInt(el.dataset.pi, 10)]); break;
      case 'tip-end': updStops(cid, (l) => { const i = l.findIndex((x) => x.place === el.dataset.place); if (i >= 0) l.push(l.splice(i, 1)[0]); return l; }); break;
      case 'tip-start': updStops(cid, (l) => {
        const i = l.findIndex((x) => x.place === el.dataset.place);
        const p = poolEntry(cid, el.dataset.place);
        const item = i >= 0 ? l.splice(i, 1)[0] : toStop(p, Math.max(1, p[3] || 1), p[2] * 2);
        l.unshift(item);
        return l;
      }); break;
      case 'save-cut': cutNights(cid, 3); break;
      case 'save-backpack': update({ routeStyle: 'backpack' }); break;
      case 'save-skip': updStops(cid, (l) => l.filter((x) => x.place !== el.dataset.place)); break;
      case 'fb': {
        const v = el.dataset.v;
        track(v === 'up' ? 'feedback-up' : 'feedback-down');
        if (formConfig()) update({ feedback: v, fbDone: null });
        else update({ feedback: v, fbDone: 'rated' });
        const ta = document.getElementById('br-feedback'); if (ta) ta.focus();
        break;
      }
      case 'fb-skip': submitFeedback(''); break;
      case 'fb-send': submitFeedback(s.fbText.trim()); break;
      default: break;
    }
  }

  function addPlace(cid, p) {
    if (!p) return;
    const e = routeEnds(state, cid, 'live');
    const ends = { start: typeof e.entry === 'object' ? e.entry : null, end: e.exit && typeof e.exit === 'object' ? e.exit : null };
    updStops(cid, (l) => {
      const item = toStop(p, Math.max(2, p[3] || 1), p[2] * 2);
      // Put it where it adds the least travel, counting the way in and out of the country
      let at = l.length, bestAdd = Infinity;
      for (let i = 0; i <= l.length; i++) {
        const prev = i === 0 ? ends.start : l[i - 1];
        const nxt = i === l.length ? ends.end : l[i];
        const tp = TRANSPORT[cid], e = (p, q) => effort(p, q, tp);
        const add = (prev ? e(prev, item) : 0) + (nxt ? e(item, nxt) : 0) - (prev && nxt ? e(prev, nxt) : 0);
        if (add < bestAdd) { bestAdd = add; at = i; }
      }
      l.splice(at, 0, item);
      return l;
    });
    update({ adding: null, query: '' });
    announce(p[0] + ' added');
  }

  function cutNights(cid, n) {
    updStops(cid, (l) => {
      let left = n;
      while (left > 0) {
        let bi = -1;
        l.forEach((x, i) => { if (x.nights > 1 && (bi < 0 || x.nights > l[bi].nights)) bi = i; });
        if (bi < 0) break;
        l[bi] = Object.assign({}, l[bi], { nights: l[bi].nights - 1 });
        left--;
      }
      return l;
    });
  }

  function submitFeedback(text) {
    const rating = state.feedback;
    sendFeedback(rating, text)
      .then(() => update({ fbDone: text ? 'sent' : 'rated', fbText: text ? '' : state.fbText }))
      .catch(() => update({ fbDone: 'failed', fbText: text }));
  }

  function onInput(e) {
    const el = e.target;
    const kind = el.dataset && el.dataset.input;
    if (!kind) return;
    if (kind === 'days') {
      const cid = el.dataset.cid;
      const n = Object.assign({}, state.days);
      const v = parseInt(el.value, 10);
      n[cid] = isNaN(v) ? 0 : Math.max(0, Math.min(90, v));
      update({ days: n }, 'quiet');
      const badge = document.getElementById('badge-' + cid);
      if (badge) {
        const on = n[cid] > 0;
        badge.className = 'badge' + (on ? '' : ' off');
        badge.style.background = on ? META[cid].color : '';
        badge.style.color = on ? META[cid].ink : '';
      }
      const cta = $('#plan-cta'); if (cta) cta.innerHTML = renderPlanCta();
    } else if (kind === 'country') {
      update({ countryQuery: el.value }, 'quiet');
      const box = document.getElementById('country-results');
      if (box) box.innerHTML = renderCountryResults();
    } else if (kind === 'budget') {
      update({ maxBudget: el.value }, 'quiet');
      const cta = $('#plan-cta'); if (cta) cta.innerHTML = renderPlanCta();
    } else if (kind === 'search') {
      update({ query: el.value }, 'quiet');
      const box = document.getElementById('results-' + el.dataset.cid);
      if (box) box.innerHTML = renderSearchResults(el.dataset.cid);
    } else if (kind === 'fb') {
      update({ fbText: el.value }, 'quiet');
      const btn = $('#fb-send'); if (btn) btn.disabled = !el.value.trim();
    }
  }

  function onChange(e) {
    const el = e.target;
    if (el.dataset && el.dataset.input === 'days' && String(state.days[el.dataset.cid]) !== el.value) el.value = state.days[el.dataset.cid];
  }

  function onKeydown(e) {
    if (state.screen === 'route' && state.view === 'map' && !state.sheet) {
      if (e.key === 'Escape') { update({ view: 'list' }); const b = $('.map-fab'); if (b) b.focus({ preventScroll: true }); return; }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); selectStop(state.mapSel + (e.key === 'ArrowLeft' ? -1 : 1)); return; }
    }
    if (e.key === 'Escape') {
      if (state.sheet) { update({ sheet: null }); return; }
      if (state.adding) { const cid = state.adding; update({ adding: null, query: '' }); const b = document.querySelector('[data-action="add-toggle"][data-cid="' + cid + '"]'); if (b) b.focus(); return; }
    }
    const el = e.target;
    if (el.dataset && el.dataset.input === 'country') {
      if (e.key === 'Enter') {
        e.preventDefault();
        const first = document.querySelector('#country-results [data-action="country-add"]:not([disabled])');
        if (first && state.countryQuery.trim() && matchCountries(state.countryQuery).length) addCountry(first.dataset.cid);
        return;
      }
      if (e.key === 'Escape' && state.picked.length) { e.preventDefault(); update({ countryAdd: false, countryQuery: '' }); const b = $('[data-action="country-open"]'); if (b) b.focus(); return; }
      if (e.key === 'ArrowDown') { const first = document.querySelector('#country-results [data-action="country-add"]:not([disabled])'); if (first) { e.preventDefault(); first.focus(); } return; }
    }
    if (e.key === 'Enter' && el.dataset && el.dataset.input === 'search') {
      e.preventDefault();
      const first = document.querySelector('#results-' + el.dataset.cid + ' .match:not([disabled])');
      if (first) addPlace(el.dataset.cid, META[el.dataset.cid].pool[parseInt(first.dataset.pi, 10)]);
    }
  }

  // ---------------------------------------------------------------------------
  // Start
  // ---------------------------------------------------------------------------

  restore();
  syncPicked();
  render();
  document.addEventListener('click', onClick);
  document.addEventListener('input', onInput);
  document.addEventListener('keydown', onKeydown);
  document.addEventListener('change', onChange);
  // Select the whole number when you tap it, so typing replaces it
  document.addEventListener('focusin', (e) => { if (e.target.dataset && e.target.dataset.input === 'days') { try { e.target.select(); } catch (err) { /* fine */ } } });

  // iPhone: two quick taps on a button can still zoom the page. Treat the second tap as a normal tap instead.
  let lastTap = 0;
  document.addEventListener('touchend', (e) => {
    const btn = e.target.closest('button, .btn-wa');
    const now = Date.now();
    if (btn && now - lastTap < 350 && !btn.disabled) { e.preventDefault(); btn.click(); }
    lastTap = now;
  }, { passive: false });
  window.addEventListener('hashchange', () => { if (/[#&]r=/.test(location.hash)) { state = defaultState(); restore(); syncPicked(); render(); window.scrollTo(0, 0); } });
  initStats();
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    window.addEventListener('load', () => { navigator.serviceWorker.register('sw.js').catch(() => { /* offline support is a bonus */ }); });
  }

})();
