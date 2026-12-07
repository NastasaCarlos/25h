import { Construction, Copy, Eye, Layers2, MapPin, Move, PackageCheck, Plus, RotateCcw, RotateCw, Search, Trash2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { inventoryItems } from './inventory/inventory'
import WarehouseScene from './warehouse/WarehouseScene'
import { initialShelves, nextShelfId } from './warehouse/model'
import type { TransformMode, WarehouseShelf } from './warehouse/model'

const aisles = ['A', 'B', 'C']

function App() {
  const [selectedLocation, setSelectedLocation] = useState('SHELF-A3-L2')
  const [search, setSearch] = useState('')
  const [showGrid, setShowGrid] = useState(true)
  const [sceneVersion, setSceneVersion] = useState(0)
  const [constructionMode, setConstructionMode] = useState(false)
  const [shelves, setShelves] = useState(initialShelves)
  const [selectedShelfId, setSelectedShelfId] = useState<string | null>(null)
  const [transformMode, setTransformMode] = useState<TransformMode>('translate')
  const [snapToGrid, setSnapToGrid] = useState(true)
  const [shelfDraft, setShelfDraft] = useState<WarehouseShelf | null>(null)
  const [showAddShelf, setShowAddShelf] = useState(false)
  const selectedItem = inventoryItems.find((item) => item.locationId === selectedLocation)
  const selectedShelf = shelves.find((shelf) => shelf.id === selectedShelfId)
  const selectedAisle = selectedLocation.match(/SHELF-([A-C])/)?.[1] ?? 'A'
  const aisleItems = inventoryItems.filter((item) => item.locationId.includes(`-${selectedAisle}`))
  const searchResults = search.trim()
    ? inventoryItems.filter((item) =>
        `${item.name} ${item.id} ${item.locationId}`
          .toLocaleLowerCase('ro')
          .includes(search.trim().toLocaleLowerCase('ro')),
      ).slice(0, 5)
    : []

  useEffect(() => {
    setShelfDraft(selectedShelf ? {
      ...selectedShelf,
      position: { ...selectedShelf.position },
      rotation: { ...selectedShelf.rotation },
    } : null)
  }, [selectedShelf])

  function selectItem(locationId: string) {
    setSelectedLocation(locationId)
    setSearch('')
  }

  function updateShelfTransform(
    shelfId: string,
    position: WarehouseShelf['position'],
    rotation: WarehouseShelf['rotation'],
  ) {
    setShelves((current) => current.map((shelf) =>
      shelf.id === shelfId ? { ...shelf, position, rotation } : shelf,
    ))
  }

  function createShelf(dimensions: { width: number; height: number; depth: number; levels: number }) {
    const id = nextShelfId(shelves)
    const x = Math.max(8, ...shelves.map((shelf) => shelf.position.x + shelf.width / 2 + dimensions.width / 2 + 2))
    const shelf: WarehouseShelf = {
      id,
      name: `Raft ${id.slice(-3)}`,
      locationPrefix: '',
      ...dimensions,
      bays: Math.max(1, Math.floor(dimensions.width / 1.35)),
      position: { x, y: 0, z: 0 },
      rotation: { x: 0, y: 0, z: 0 },
    }
    setShelves((current) => [...current, shelf])
    setSelectedShelfId(id)
    setConstructionMode(true)
    setShowAddShelf(false)
  }

  function applyShelfDraft() {
    if (!shelfDraft) return
    const nextShelf = { ...shelfDraft, bays: Math.max(1, Math.floor(shelfDraft.width / 1.35)) }
    setShelves((current) => current.map((shelf) => shelf.id === nextShelf.id ? nextShelf : shelf))
  }

  function duplicateShelf() {
    if (!selectedShelf) return
    const id = nextShelfId(shelves)
    const duplicate: WarehouseShelf = {
      ...selectedShelf,
      id,
      name: `${selectedShelf.name} copie`,
      locationPrefix: '',
      bays: Math.max(1, Math.floor(selectedShelf.width / 1.35)),
      position: { ...selectedShelf.position, x: selectedShelf.position.x + selectedShelf.width + 1.5 },
      rotation: { ...selectedShelf.rotation },
    }
    setShelves((current) => [...current, duplicate])
    setSelectedShelfId(id)
  }

  function deleteSelectedShelf() {
    if (!selectedShelfId) return
    setShelves((current) => current.filter((shelf) => shelf.id !== selectedShelfId))
    setSelectedShelfId(null)
    setShelfDraft(null)
  }

  return (
    <main className="app-shell">
      <WarehouseScene
        key={sceneVersion}
        constructionMode={constructionMode}
        shelves={shelves}
        selectedShelfId={selectedShelfId}
        onSelectShelf={setSelectedShelfId}
        transformMode={transformMode}
        snapToGrid={snapToGrid}
        onShelfTransform={updateShelfTransform}
        selectedLocation={selectedLocation}
        onSelectLocation={setSelectedLocation}
        showGrid={showGrid}
      />

      <header className="topbar">
        <div className="brand-lockup">
          <div className="brand-mark"><Layers2 size={19} strokeWidth={1.8} /></div>
          <div>
            <p className="brand-name">WAREHOUSE</p>
            <p className="brand-caption">INTERACTIV · 3D</p>
          </div>
        </div>
        <div className="site-label">
          <MapPin size={15} aria-hidden="true" />
          <span>DEPOZIT CENTRAL</span>
          <span className="site-divider" />
          <span className="site-city">ROMÂNIA</span>
        </div>
        <nav className="mode-tabs" aria-label="Mod de lucru">
          <button
            type="button"
            className={!constructionMode ? 'mode-tab is-active' : 'mode-tab'}
            aria-pressed={!constructionMode}
            onClick={() => { setConstructionMode(false); setSelectedShelfId(null) }}
          ><Eye size={15} /><span>Warehouse</span></button>
          <button
            type="button"
            className={constructionMode ? 'mode-tab is-active' : 'mode-tab'}
            aria-pressed={constructionMode}
            onClick={() => { setConstructionMode(true); setSelectedShelfId(shelves[0]?.id ?? null) }}
          ><Construction size={15} /><span>Construction</span></button>
        </nav>
        <div className="topbar-actions">
          <div className="search-wrap">
            <Search size={16} aria-hidden="true" />
            <input
              aria-label="Caută produs sau locație"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && searchResults[0]) {
                  selectItem(searchResults[0].locationId)
                }
              }}
              placeholder="Caută SKU, produs, raft"
            />
            {searchResults.length > 0 && (
              <div className="search-results">
                {searchResults.map((item) => (
                  <button key={item.id} type="button" onClick={() => selectItem(item.locationId)}>
                    <span className="result-swatch" style={{ background: item.color }} />
                    <span className="result-copy">
                      <strong>{item.name}</strong>
                      <small>{item.id} · {item.locationId.replace('SHELF-', '')}</small>
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
          <button
            className="icon-button"
            type="button"
            aria-label="Resetează camera"
            title="Resetează camera"
            onClick={() => setSceneVersion((version) => version + 1)}
          >
            <RotateCcw size={17} />
          </button>
        </div>
      </header>

      {constructionMode && (
        <nav className="construction-toolbar" aria-label="Instrumente de construcție">
          <button type="button" className="toolbar-command is-primary" onClick={() => setShowAddShelf(true)}><Plus size={16} /><span>Add Shelf</span></button>
          <span className="toolbar-divider" />
          <button type="button" className={transformMode === 'translate' ? 'toolbar-command is-selected' : 'toolbar-command'} aria-pressed={transformMode === 'translate'} onClick={() => setTransformMode('translate')}><Move size={15} /><span>Move</span></button>
          <button type="button" className={transformMode === 'rotate' ? 'toolbar-command is-selected' : 'toolbar-command'} aria-pressed={transformMode === 'rotate'} onClick={() => setTransformMode('rotate')}><RotateCw size={15} /><span>Rotate</span></button>
          <button type="button" className={snapToGrid ? 'toolbar-command is-selected' : 'toolbar-command'} aria-pressed={snapToGrid} onClick={() => setSnapToGrid((enabled) => !enabled)}><Layers2 size={15} /><span>Snap 0.5 m</span></button>
          <span className="toolbar-count">{shelves.length} RAFTURI</span>
        </nav>
      )}

      <section className={constructionMode ? 'scene-heading is-construction' : 'scene-heading'} aria-label="Depozit">
        <p className="eyebrow">{constructionMode ? 'CONSTRUCȚIE' : 'MODEL 3D'} <span>/</span> {constructionMode ? 'EDITARE STRUCTURĂ' : 'NAVIGARE'}</p>
        <h1>{constructionMode ? 'Spațiu de construcție' : 'Depozit central'}</h1>
        <p className="scene-subtitle">{constructionMode ? 'Selectează și transformă rafturile' : 'Rafturi, stocuri și locații în timp real'}</p>
      </section>

      <nav className={constructionMode ? 'aisle-selector is-hidden' : 'aisle-selector'} aria-label="Selectează un raft">
        <span className="aisle-selector-label">RAFT</span>
        {aisles.map((aisle) => (
          <button
            key={aisle}
            className={selectedAisle === aisle ? 'aisle-button is-active' : 'aisle-button'}
            type="button"
            aria-pressed={selectedAisle === aisle}
            aria-label={`Selectează raftul ${aisle}`}
            onClick={() => setSelectedLocation(`SHELF-${aisle}3-L2`)}
          >
            {aisle}
          </button>
        ))}
      </nav>

      <button
        className={`${showGrid ? 'grid-toggle is-active' : 'grid-toggle'}${constructionMode ? ' is-hidden' : ''}`}
        type="button"
        aria-pressed={showGrid}
        onClick={() => setShowGrid((visible) => !visible)}
      >
        <Layers2 size={16} />
        <span>Grilă podea</span>
      </button>

      <div className={constructionMode ? 'scene-legend is-hidden' : 'scene-legend'} aria-label="Sumar depozit">
        <div><strong>{shelves.reduce((total, shelf) => total + shelf.bays * shelf.levels, 0)}</strong><span>LOCAȚII</span></div>
        <i />
        <div><strong>{inventoryItems.length}</strong><span>CU STOC</span></div>
        <i />
        <div><strong>{shelves.length}</strong><span>RAFTURI</span></div>
      </div>

      <aside className={constructionMode ? 'details-panel construction-panel' : 'details-panel'} aria-live="polite">
        {constructionMode ? (
          selectedShelf && shelfDraft ? (
            <>
              <div className="panel-heading"><span>SELECTED SHELF</span><span className="live-indicator"><i /> SELECTAT</span></div>
              <label className="property-name">NAME<input value={shelfDraft.name} onChange={(event) => setShelfDraft({ ...shelfDraft, name: event.target.value })} /></label>
              <p className="panel-coordinate">ID <strong>{shelfDraft.id}</strong></p>
              <div className="property-section-title">DIMENSIONS <span>METRI</span></div>
              <div className="property-grid">
                {([
                  ['width', 'Width'], ['height', 'Height'], ['depth', 'Depth'],
                ] as const).map(([field, label]) => (
                  <label className="property-field" key={field}>
                    <span>{label}</span>
                    <div><input type="number" min="0.2" max="100" step="0.1" value={shelfDraft[field]} onChange={(event) => setShelfDraft({ ...shelfDraft, [field]: Math.min(100, Math.max(0.2, Number(event.target.value))) })} /><small>m</small></div>
                  </label>
                ))}
                <label className="property-field">
                  <span>Levels</span>
                  <div><input type="number" min="1" max="30" step="1" value={shelfDraft.levels} onChange={(event) => setShelfDraft({ ...shelfDraft, levels: Math.min(30, Math.max(1, Math.floor(Number(event.target.value)))) })} /><small>niv.</small></div>
                </label>
              </div>
              <div className="property-section-title">POSITION <span>METRI</span></div>
              <div className="property-grid property-grid-three">
                {(['x', 'y', 'z'] as const).map((axis) => (
                  <label className="property-field" key={axis}>
                    <span>{axis.toUpperCase()}</span>
                    <input type="number" step="0.1" value={shelfDraft.position[axis]} onChange={(event) => setShelfDraft({ ...shelfDraft, position: { ...shelfDraft.position, [axis]: Number(event.target.value) } })} />
                  </label>
                ))}
              </div>
              <div className="property-section-title">ROTATION <span>GRADE</span></div>
              <div className="property-grid property-grid-three">
                <label className="property-field"><span>Y</span><input type="number" step="5" value={Math.round(shelfDraft.rotation.y * 180 / Math.PI)} onChange={(event) => setShelfDraft({ ...shelfDraft, rotation: { ...shelfDraft.rotation, y: Number(event.target.value) * Math.PI / 180 } })} /></label>
              </div>
              <button type="button" className="apply-shelf-button" onClick={applyShelfDraft}>Apply Changes</button>
              <div className="shelf-actions">
                <button type="button" onClick={duplicateShelf}><Copy size={15} /> Duplicate</button>
                <button type="button" className="delete-shelf-button" onClick={deleteSelectedShelf}><Trash2 size={15} /> Delete</button>
              </div>
              <div className="location-summary"><Layers2 size={15} /><span>{selectedShelf.bays * selectedShelf.levels} storage locations</span></div>
            </>
          ) : (
            <div className="construction-empty"><Layers2 size={22} /><strong>Selectează un raft</strong><span>Alege un raft din scenă pentru a-i modifica dimensiunile și poziția.</span></div>
          )
        ) : (
          <>
        <div className="panel-heading">
          <span>LOCAȚIE SELECTATĂ</span>
          <span className="live-indicator"><i /> ACTIV</span>
        </div>
        <h2>{selectedLocation.replace('SHELF-', 'Raft ').replace('-L', ' · nivel ')}</h2>
        <p className="panel-coordinate">ZONĂ {selectedAisle} <span>·</span> DEPOZIT PRINCIPAL</p>

        {selectedItem ? (
          <>
            <div className="stock-state">
              <span className="stock-icon"><PackageCheck size={19} /></span>
              <span>ARTICOL ÎN STOC</span>
              <span className="stock-dot" />
            </div>
            <div className="item-detail">
              <p className="item-category">{selectedItem.category}</p>
              <h3>{selectedItem.name}</h3>
              <p className="item-id">SKU <strong>{selectedItem.id}</strong></p>
              <div className="quantity-block">
                <strong>{selectedItem.quantity.toLocaleString('ro-RO')}</strong>
                <span>{selectedItem.unit} disponibile</span>
              </div>
              <dl className="item-metadata">
                <div><dt>TIP AMBALAJ</dt><dd>{selectedItem.type}</dd></div>
                <div><dt>LOCAȚIE</dt><dd>{selectedItem.locationId}</dd></div>
              </dl>
            </div>
          </>
        ) : (
          <div className="empty-location">
            <span className="empty-location-mark"><Layers2 size={20} /></span>
            <strong>Locație liberă</strong>
            <span>Nu există articole înregistrate pe acest nivel.</span>
          </div>
        )}

        <div className="panel-separator" />
        <div className="inventory-list-heading">
          <span>ARTICOLE ÎN RAFTUL {selectedAisle}</span>
          <span>{aisleItems.length.toString().padStart(2, '0')}</span>
        </div>
        <div className="inventory-list">
          {aisleItems.map((item) => (
            <button
              key={item.id}
              className={item.locationId === selectedLocation ? 'inventory-row is-selected' : 'inventory-row'}
              type="button"
              onClick={() => selectItem(item.locationId)}
            >
              <span className="inventory-swatch" style={{ background: item.color }} />
              <span className="inventory-row-copy">
                <strong>{item.name}</strong>
                <small>{item.locationId.replace('SHELF-', '')}</small>
              </span>
              <span className="inventory-quantity">{item.quantity}</span>
            </button>
          ))}
        </div>
        <div className="panel-footer">INVENTAR DEMO <span>·</span> DATE EXEMPLU</div>
          </>
        )}
      </aside>

      {showAddShelf && <AddShelfDialog onCancel={() => setShowAddShelf(false)} onCreate={createShelf} />}
    </main>
  )
}

interface AddShelfDialogProps {
  onCancel: () => void
  onCreate: (dimensions: { width: number; height: number; depth: number; levels: number }) => void
}

function AddShelfDialog({ onCancel, onCreate }: AddShelfDialogProps) {
  const [dimensions, setDimensions] = useState({ width: 4, height: 3, depth: 0.8, levels: 4 })
  const fields = [
    { key: 'width', label: 'Width', unit: 'm', step: 0.1 },
    { key: 'height', label: 'Height', unit: 'm', step: 0.1 },
    { key: 'depth', label: 'Depth', unit: 'm', step: 0.1 },
    { key: 'levels', label: 'Levels', unit: 'niv.', step: 1 },
  ] as const

  return (
    <div className="dialog-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onCancel()}>
      <form
        className="add-shelf-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-shelf-title"
        onSubmit={(event) => { event.preventDefault(); onCreate(dimensions) }}
      >
        <div className="dialog-heading">
          <div><p className="eyebrow">CONSTRUCȚIE <span>/</span> STRUCTURĂ</p><h2 id="add-shelf-title">Add Shelf</h2></div>
          <button type="button" className="dialog-close" aria-label="Închide" onClick={onCancel}>×</button>
        </div>
        <p className="dialog-description">Definește dimensiunile raftului în metri.</p>
        <div className="dialog-fields">
          {fields.map(({ key, label, unit, step }) => (
            <label className="property-field" key={key}>
              <span>{label}</span>
              <div>
                <input
                  type="number"
                  min={key === 'levels' ? 1 : 0.2}
                  max={key === 'levels' ? 30 : 100}
                  step={step}
                  value={dimensions[key]}
                  onChange={(event) => setDimensions({ ...dimensions, [key]: key === 'levels' ? Math.min(30, Math.max(1, Math.floor(Number(event.target.value)))) : Math.min(100, Math.max(0.2, Number(event.target.value))) })}
                />
                <small>{unit}</small>
              </div>
            </label>
          ))}
        </div>
        <div className="dialog-actions">
          <button type="button" className="dialog-cancel" onClick={onCancel}>Cancel</button>
          <button type="submit" className="dialog-create"><Plus size={15} /> Create Shelf</button>
        </div>
      </form>
    </div>
  )
}

export default App