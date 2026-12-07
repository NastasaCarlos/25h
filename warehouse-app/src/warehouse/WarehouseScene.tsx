import { ContactShadows, OrbitControls, TransformControls } from '@react-three/drei'
import { Canvas } from '@react-three/fiber'
import type { ThreeEvent } from '@react-three/fiber'
import { useRef } from 'react'
import type { Group } from 'three'
import { inventoryItems } from '../inventory/inventory'
import { getStorageLocationId } from './model'
import type { TransformMode, WarehouseShelf } from './model'

interface WarehouseSceneProps {
  constructionMode: boolean
  shelves: WarehouseShelf[]
  selectedShelfId: string | null
  onSelectShelf: (shelfId: string | null) => void
  transformMode: TransformMode
  snapToGrid: boolean
  onShelfTransform: (shelfId: string, position: WarehouseShelf['position'], rotation: WarehouseShelf['rotation']) => void
  selectedLocation: string
  onSelectLocation: (locationId: string) => void
  showGrid: boolean
}

interface RackRowProps {
  shelf: WarehouseShelf
  constructionMode: boolean
  selected: boolean
  transformMode: TransformMode
  snapToGrid: boolean
  onSelectShelf: (shelfId: string) => void
  onShelfTransform: WarehouseSceneProps['onShelfTransform']
  selectedLocation: string
  onSelectLocation: (locationId: string) => void
}

function RackRow({
  shelf,
  constructionMode,
  selected,
  transformMode,
  snapToGrid,
  onSelectShelf,
  onShelfTransform,
  selectedLocation,
  onSelectLocation,
}: RackRowProps) {
  const shelfRef = useRef<Group>(null)
  const bayWidth = shelf.width / shelf.bays
  const supports = Array.from({ length: shelf.bays + 1 }, (_, index) => -shelf.width / 2 + index * bayWidth)
  const levelSpacing = shelf.height / (shelf.levels + 1)

  function selectShelf(event: ThreeEvent<MouseEvent>) {
    if (!constructionMode) return
    event.stopPropagation()
    onSelectShelf(shelf.id)
  }

  function commitTransform() {
    if (!shelfRef.current) return
    const object = shelfRef.current
    onShelfTransform(
      shelf.id,
      { x: object.position.x, y: object.position.y, z: object.position.z },
      { x: object.rotation.x, y: object.rotation.y, z: object.rotation.z },
    )
  }

  const model = (
    <group
      ref={shelfRef}
      position={[shelf.position.x, shelf.position.y, shelf.position.z]}
      rotation={[shelf.rotation.x, shelf.rotation.y, shelf.rotation.z]}
      onClick={selectShelf}
    >
      {constructionMode && (
        <mesh
          position={[0, shelf.height / 2, 0]}
          onClick={selectShelf}
        >
          <boxGeometry args={[shelf.width + 0.16, shelf.height, shelf.depth + 0.16]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      )}
      {supports.map((x) => (
        <group key={x} position={[x, 0, 0]}>
          <mesh position={[0, shelf.height / 2, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.085, shelf.height, 0.12]} />
            <meshStandardMaterial color="#37554b" metalness={0.36} roughness={0.52} />
          </mesh>
          <mesh position={[0, 0.08, 0.02]} castShadow>
            <boxGeometry args={[0.24, 0.12, 0.25]} />
            <meshStandardMaterial color="#263d35" roughness={0.62} />
          </mesh>
        </group>
      ))}

      {Array.from({ length: shelf.levels }, (_, index) => {
        const deckY = levelSpacing * (index + 1)
        return (
          <group key={index}>
            <mesh position={[0, deckY, 0]} castShadow receiveShadow>
              <boxGeometry args={[shelf.width, 0.1, shelf.depth]} />
              <meshStandardMaterial color="#809087" metalness={0.28} roughness={0.64} />
            </mesh>
            <mesh position={[0, deckY + 0.09, shelf.depth / 2 - 0.04]} castShadow>
              <boxGeometry args={[shelf.width, 0.08, 0.075]} />
              <meshStandardMaterial color="#d18b45" roughness={0.6} />
            </mesh>
            <mesh position={[0, deckY + 0.09, -shelf.depth / 2 + 0.04]} castShadow>
              <boxGeometry args={[shelf.width, 0.08, 0.075]} />
              <meshStandardMaterial color="#536c61" roughness={0.65} />
            </mesh>
          </group>
        )
      })}

      {supports.slice(1, -1).map((x) => (
        <mesh key={`beam-${x}`} position={[x, shelf.height / 2, 0]} castShadow>
          <boxGeometry args={[0.07, shelf.height, 0.075]} />
          <meshStandardMaterial color="#456458" roughness={0.58} />
        </mesh>
      ))}

      {Array.from({ length: shelf.bays }, (_, bayIndex) =>
        Array.from({ length: shelf.levels }, (_, levelIndex) => {
          const bay = bayIndex + 1
          const level = levelIndex + 1
          const locationId = getStorageLocationId(shelf, bay, level)
          const item = inventoryItems.find((entry) => entry.locationId === locationId)
          const centerY = levelSpacing * (levelIndex + 1) + levelSpacing / 2
          const x = -shelf.width / 2 + bayWidth * (bayIndex + 0.5)
          const itemWidth = Math.min(bayWidth * 0.72, 0.82)
          const itemDepth = Math.min(shelf.depth * 0.72, 0.72)
          const isLocationSelected = selectedLocation === locationId

          return (
            <group key={locationId}>
              {!constructionMode && (
                <mesh
                  position={[x, centerY, 0]}
                  onClick={(event) => {
                    event.stopPropagation()
                    onSelectLocation(locationId)
                  }}
                >
                  <boxGeometry args={[bayWidth, levelSpacing, shelf.depth]} />
                  <meshBasicMaterial transparent opacity={0} depthWrite={false} />
                </mesh>
              )}
              {item && (
                <group position={[x, centerY, 0]} onClick={constructionMode ? selectShelf : undefined}>
                  <mesh castShadow receiveShadow>
                    <boxGeometry args={[itemWidth, Math.min(levelSpacing * 0.72, 0.58), itemDepth]} />
                    <meshStandardMaterial
                      color={item.color}
                      emissive={isLocationSelected ? '#a95d25' : '#000000'}
                      emissiveIntensity={isLocationSelected ? 0.24 : 0}
                      roughness={0.78}
                    />
                  </mesh>
                  <mesh position={[0, 0, itemDepth / 2 + 0.006]}>
                    <boxGeometry args={[0.065, Math.min(levelSpacing * 0.72, 0.58), 0.012]} />
                    <meshStandardMaterial color="#f0dfc5" />
                  </mesh>
                </group>
              )}
              {isLocationSelected && !constructionMode && (
                <mesh position={[x, centerY, 0]}>
                  <boxGeometry args={[bayWidth, levelSpacing, shelf.depth]} />
                  <meshBasicMaterial color="#dc843d" wireframe transparent opacity={0.72} />
                </mesh>
              )}
            </group>
          )
        }),
      )}

      {selected && constructionMode && (
        <mesh position={[0, shelf.height / 2, 0]}>
          <boxGeometry args={[shelf.width + 0.12, shelf.height + 0.12, shelf.depth + 0.12]} />
          <meshBasicMaterial color="#dc843d" wireframe transparent opacity={0.24} />
        </mesh>
      )}
    </group>
  )

  if (!selected || !constructionMode) return model

  return (
    <TransformControls
      mode={transformMode}
      translationSnap={snapToGrid ? 0.5 : null}
      onMouseUp={commitTransform}
    >
      {model}
    </TransformControls>
  )
}

function WarehouseScene({
  constructionMode,
  shelves,
  selectedShelfId,
  onSelectShelf,
  transformMode,
  snapToGrid,
  onShelfTransform,
  selectedLocation,
  onSelectLocation,
  showGrid,
}: WarehouseSceneProps) {
  const gridSize = Math.max(
    200,
    ...shelves.map((shelf) => Math.ceil(Math.max(
      Math.abs(shelf.position.x) + shelf.width / 2,
      Math.abs(shelf.position.z) + shelf.depth / 2,
    ) + 24)),
  )

  return (
    <div className="warehouse-canvas" aria-label="Scenă 3D interactivă a depozitului">
      <Canvas
        shadows
        dpr={[1, 1.5]}
        camera={{ position: [16, 14, 20], fov: 42, near: 0.1, far: 5000 }}
        onPointerMissed={() => constructionMode && onSelectShelf(null)}
      >
        <color attach="background" args={['#e8eeea']} />
        <ambientLight intensity={1.25} />
        <directionalLight
          castShadow
          position={[-4, 10, 7]}
          intensity={2.2}
          shadow-mapSize={[2048, 2048]}
          shadow-camera-left={-40}
          shadow-camera-right={40}
          shadow-camera-top={40}
          shadow-camera-bottom={-40}
        />
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.04, 0]} receiveShadow>
          <planeGeometry args={[gridSize * 2, gridSize * 2]} />
          <meshStandardMaterial color="#dce4de" roughness={0.96} />
        </mesh>
        {showGrid && (
          <gridHelper
            args={[gridSize * 2, gridSize * 4, '#b8c8be', '#d0dbd3']}
            position={[0, -0.025, 0]}
          />
        )}
        {shelves.map((shelf) => (
          <RackRow
            key={shelf.id}
            shelf={shelf}
            constructionMode={constructionMode}
            selected={selectedShelfId === shelf.id}
            transformMode={transformMode}
            snapToGrid={snapToGrid}
            onSelectShelf={onSelectShelf}
            onShelfTransform={onShelfTransform}
            selectedLocation={selectedLocation}
            onSelectLocation={onSelectLocation}
          />
        ))}
        <ContactShadows position={[0, -0.02, 0]} opacity={0.3} scale={gridSize / 2} blur={2.5} far={5} />
        <OrbitControls
          makeDefault
          target={[0, 1.5, 0]}
          minDistance={1}
          maxDistance={1000}
          minPolarAngle={0.01}
          maxPolarAngle={Math.PI - 0.01}
          enablePan
          enableDamping
        />
      </Canvas>
    </div>
  )
}

export default WarehouseScene