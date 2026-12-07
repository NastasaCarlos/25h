export interface WarehouseShelf {
  id: string
  name: string
  locationPrefix: string
  width: number
  height: number
  depth: number
  levels: number
  bays: number
  position: { x: number; y: number; z: number }
  rotation: { x: number; y: number; z: number }
}

export interface StorageLocation {
  id: string
  shelfId: string
  bay: number
  level: number
}

export type TransformMode = 'translate' | 'rotate'

export function getStorageLocationId(shelf: WarehouseShelf, bay: number, level: number) {
  if (['A', 'B', 'C'].includes(shelf.locationPrefix)) {
    return `SHELF-${shelf.locationPrefix}${bay}-L${level}`
  }

  return `LOCATION-${shelf.id}-B${bay}-L${level}`
}

export function createStorageLocations(shelf: WarehouseShelf): StorageLocation[] {
  return Array.from({ length: shelf.bays }, (_, bayIndex) =>
    Array.from({ length: shelf.levels }, (_, levelIndex) => ({
      id: getStorageLocationId(shelf, bayIndex + 1, levelIndex + 1),
      shelfId: shelf.id,
      bay: bayIndex + 1,
      level: levelIndex + 1,
    })),
  ).flat()
}

export const initialShelves: WarehouseShelf[] = [
  { id: 'SHELF-001', name: 'Raft A', locationPrefix: 'A', width: 6.8, height: 3.1, depth: 1.02, levels: 3, bays: 5, position: { x: 0, y: 0, z: 2.55 }, rotation: { x: 0, y: 0, z: 0 } },
  { id: 'SHELF-002', name: 'Raft B', locationPrefix: 'B', width: 6.8, height: 3.1, depth: 1.02, levels: 3, bays: 5, position: { x: 0, y: 0, z: 0 }, rotation: { x: 0, y: 0, z: 0 } },
  { id: 'SHELF-003', name: 'Raft C', locationPrefix: 'C', width: 6.8, height: 3.1, depth: 1.02, levels: 3, bays: 5, position: { x: 0, y: 0, z: -2.55 }, rotation: { x: 0, y: 0, z: 0 } },
]

export function nextShelfId(shelves: WarehouseShelf[]) {
  const nextNumber = shelves.reduce((highest, shelf) => {
    const value = Number(shelf.id.match(/(\d+)$/)?.[1] ?? 0)
    return Math.max(highest, value)
  }, 0) + 1

  return `SHELF-${String(nextNumber).padStart(3, '0')}`
}