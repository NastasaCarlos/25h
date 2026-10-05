import { ContactShadows, OrbitControls } from '@react-three/drei'
import { Canvas } from '@react-three/fiber'
import { inventoryItems } from '../inventory/inventory'

const aisles = [
  { id: 'A', z: 2.55 },
  { id: 'B', z: 0 },
  { id: 'C', z: -2.55 },
]
const bays = [1, 2, 3, 4, 5]
const levels = [1, 2, 3]
const levelCenters = [0.72, 1.64, 2.56]
const bayWidth = 1.34

interface WarehouseSceneProps {
  selectedLocation: string
  onSelectLocation: (locationId: string) => void
  showGrid: boolean
}

interface RackRowProps {
  aisleId: string
  z: number
  selectedLocation: string
  onSelectLocation: (locationId: string) => void
}

function RackRow({ aisleId, z, selectedLocation, onSelectLocation }: RackRowProps) {
  const supports = Array.from({ length: 6 }, (_, index) => (index - 2.5) * bayWidth)

  return (
    <group position={[0, 0, z]}>
      {supports.map((x) => (
        <group key={x} position={[x, 0, 0]}>
          <mesh position={[0, 1.55, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.085, 3.1, 0.12]} />
            <meshStandardMaterial color="#37554b" metalness={0.36} roughness={0.52} />
          </mesh>
          <mesh position={[0, 0.08, 0.02]} castShadow>
            <boxGeometry args={[0.24, 0.12, 0.25]} />
            <meshStandardMaterial color="#263d35" roughness={0.62} />
          </mesh>
        </group>
      ))}

      {levelCenters.map((centerY) => (
        <group key={centerY}>
          <mesh position={[0, centerY - 0.36, 0]} castShadow receiveShadow>
            <boxGeometry args={[6.8, 0.1, 1.02]} />
            <meshStandardMaterial color="#809087" metalness={0.28} roughness={0.64} />
          </mesh>
          <mesh position={[0, centerY - 0.27, 0.49]} castShadow>
            <boxGeometry args={[6.8, 0.08, 0.075]} />
            <meshStandardMaterial color="#d18b45" roughness={0.6} />
          </mesh>
          <mesh position={[0, centerY - 0.27, -0.49]} castShadow>
            <boxGeometry args={[6.8, 0.08, 0.075]} />
            <meshStandardMaterial color="#536c61" roughness={0.65} />
          </mesh>
        </group>
      ))}

      {bays.flatMap((bay) => levels.map((level) => {
        const locationId = `SHELF-${aisleId}${bay}-L${level}`
        const item = inventoryItems.find((entry) => entry.locationId === locationId)
        const centerY = levelCenters[level - 1]
        const x = (bay - 3) * bayWidth
        const selected = selectedLocation === locationId

        return (
          <group key={locationId}>
            <mesh position={[x, centerY, 0]} onClick={() => onSelectLocation(locationId)}>
              <boxGeometry args={[1.24, 0.82, 0.96]} />
              <meshBasicMaterial transparent opacity={0} depthWrite={false} />
            </mesh>
            {item && (
              <group position={[x, centerY, 0.04]}>
                <mesh castShadow receiveShadow>
                  <boxGeometry args={[0.78, 0.58, 0.72]} />
                  <meshStandardMaterial
                    color={item.color}
                    emissive={selected ? '#a95d25' : '#000000'}
                    emissiveIntensity={selected ? 0.24 : 0}
                    roughness={0.78}
                  />
                </mesh>
                <mesh position={[0, 0, 0.366]}>
                  <boxGeometry args={[0.065, 0.58, 0.012]} />
                  <meshStandardMaterial color="#f0dfc5" />
                </mesh>
                <mesh position={[0, -0.12, 0.373]}>
                  <boxGeometry args={[0.78, 0.045, 0.012]} />
                  <meshStandardMaterial color="#f0dfc5" />
                </mesh>
              </group>
            )}
            {selected && (
              <mesh position={[x, centerY, 0]}>
                <boxGeometry args={[1.24, 0.82, 0.96]} />
                <meshBasicMaterial color="#dc843d" wireframe transparent opacity={0.72} />
              </mesh>
            )}
          </group>
        )
      }))}
    </group>
  )
}

function WarehouseScene({
  selectedLocation,
  onSelectLocation,
  showGrid,
}: WarehouseSceneProps) {
  return (
    <div className="warehouse-canvas" aria-label="Scenă 3D interactivă a depozitului">
      <Canvas
        shadows
        dpr={[1, 1.5]}
        camera={{ position: [7.8, 7.6, 11.5], fov: 38, near: 0.1, far: 100 }}
      >
        <color attach="background" args={['#e8eeea']} />
        <ambientLight intensity={1.25} />
        <directionalLight
          castShadow
          position={[-4, 10, 7]}
          intensity={2.2}
          shadow-mapSize={[2048, 2048]}
          shadow-camera-left={-10}
          shadow-camera-right={10}
          shadow-camera-top={10}
          shadow-camera-bottom={-10}
        />
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.04, 0]} receiveShadow>
          <planeGeometry args={[24, 18]} />
          <meshStandardMaterial color="#dce4de" roughness={0.96} />
        </mesh>
        {showGrid && (
          <gridHelper args={[22, 22, '#b8c8be', '#d0dbd3']} position={[0, -0.025, 0]} />
        )}
        {aisles.map((aisle) => (
          <RackRow
            key={aisle.id}
            aisleId={aisle.id}
            z={aisle.z}
            selectedLocation={selectedLocation}
            onSelectLocation={onSelectLocation}
          />
        ))}
        <ContactShadows position={[0, -0.02, 0]} opacity={0.3} scale={18} blur={2.5} far={5} />
        <OrbitControls
          makeDefault
          target={[-0.4, 1.2, 0]}
          minDistance={8}
          maxDistance={20}
          minPolarAngle={Math.PI / 4.2}
          maxPolarAngle={Math.PI / 2.05}
          enablePan={false}
        />
      </Canvas>
    </div>
  )
}

export default WarehouseScene