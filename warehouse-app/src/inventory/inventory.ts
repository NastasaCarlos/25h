export interface InventoryItem {
  id: string
  type: string
  name: string
  category: string
  quantity: number
  unit: string
  locationId: string
  color: string
}

export const inventoryItems: InventoryItem[] = [
  {
    id: 'BOX-001', type: 'box', name: 'Șuruburi M8',
    category: 'Elemente de fixare', quantity: 450, unit: 'buc',
    locationId: 'SHELF-A3-L2', color: '#d88649',
  },
  {
    id: 'BOX-002', type: 'cutie', name: 'Dibluri nylon 8 mm',
    category: 'Elemente de fixare', quantity: 280, unit: 'buc',
    locationId: 'SHELF-A1-L1', color: '#6f9b82',
  },
  {
    id: 'BOX-003', type: 'cutie', name: 'Piulițe M8 zincate',
    category: 'Elemente de fixare', quantity: 360, unit: 'buc',
    locationId: 'SHELF-A5-L1', color: '#d8ad54',
  },
  {
    id: 'BOX-004', type: 'cutie', name: 'Coliere cablu 200 mm',
    category: 'Accesorii electrice', quantity: 95, unit: 'set',
    locationId: 'SHELF-A2-L3', color: '#6c91a3',
  },
  {
    id: 'BOX-005', type: 'cutie', name: 'Mănuși protecție',
    category: 'Echipament protecție', quantity: 24, unit: 'perechi',
    locationId: 'SHELF-B1-L1', color: '#c5725e',
  },
  {
    id: 'BOX-006', type: 'ladă', name: 'Conectori PVC 40 mm',
    category: 'Instalații', quantity: 72, unit: 'buc',
    locationId: 'SHELF-B3-L2', color: '#76a39d',
  },
  {
    id: 'BOX-007', type: 'cutie', name: 'Bandă adezivă maro',
    category: 'Ambalare', quantity: 38, unit: 'role',
    locationId: 'SHELF-C2-L1', color: '#b98962',
  },
  {
    id: 'BOX-008', type: 'cutie', name: 'Bec LED E27 9W',
    category: 'Iluminat', quantity: 56, unit: 'buc',
    locationId: 'SHELF-C4-L3', color: '#b1a86c',
  },
]