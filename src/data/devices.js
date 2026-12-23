export const INITIAL_DEVICES = [
  { id: 'T-01', tipus: 'Portàtil', model: 'Cas de prova C1', estat: 'En prova' },
  { id: 'T-02', tipus: 'Tauleta', model: 'Cas de prova C2', estat: 'En prova' },
  { id: 'T-03', tipus: 'Mòbil', model: 'Cas de prova C3', estat: 'En prova' },
  { id: 'T-04', tipus: 'Ordinador de sobretaula', model: 'Cas de prova C4', estat: 'En prova' },
  { id: 'T-05', tipus: 'Portàtil', model: 'Cas de prova C5', estat: 'En prova' },
  { id: 'T-06', tipus: 'Tauleta', model: 'Cas de prova C6', estat: 'En prova' },
  { id: 'T-07', tipus: 'Mòbil', model: 'Cas de prova C7', estat: 'En prova' },
  { id: 'T-08', tipus: 'Mòbil', model: 'Cas de prova C8', estat: 'En prova' },
  { id: 'T-09', tipus: 'Portàtil', model: 'Cas de prova C9', estat: 'En prova' },
  { id: 'T-10', tipus: 'Tauleta', model: 'Cas de prova C10', estat: 'En prova' },
  {
    id: 'RB-A',
    tipus: 'Portàtil',
    model: 'Gaming PC Compacte Mini-ITX',
    estat: 'En prova',
    specs: {
      cpu: 'Intel i5-10400F',
      gpu: 'GTX 1660 Super',
      ram: '16GB Dual Channel',
      disc: '500GB SSD M.2',
    },
  },
  {
    id: 'RB-B',
    tipus: 'Portàtil',
    model: 'Gaming PC Tower Alpha',
    estat: 'Apte',
    specs: {
      cpu: 'Ryzen 5 3600',
      gpu: 'RTX 2060 6GB',
      ram: '16GB DDR4 3200',
      disc: '512GB NVMe SSD',
    },
  },
  {
    id: 'RB-C',
    tipus: 'Portàtil',
    model: 'Consola PS4 Pro Modding Custom',
    estat: 'Diagnosi',
    specs: {
      cpu: 'APU AMD Jaguar 8C',
      gpu: 'Thermal Paste OK',
      ram: '8GB GDDR5',
      disc: 'SSD 1TB Crucial MX',
    },
  },
];

export const TIPUS_EQUIP = [
  'Portàtil',
  'Ordinador de sobretaula',
  'Servidor',
  'Mòbil',
  'Tauleta',
  'Monitor',
];

export const ESTATS_DISPONIBLES = [
  'En prova',
  'Apte',
  'Diagnosi',
];
