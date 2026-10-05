import { Layers2, MapPin, PackageCheck, RotateCcw, Search } from 'lucide-react'
import { useState } from 'react'
import { inventoryItems } from './inventory/inventory'
import WarehouseScene from './warehouse/WarehouseScene'

const aisles = ['A', 'B', 'C']

function App() {
  const [selectedLocation, setSelectedLocation] = useState('SHELF-A3-L2')
  const [search, setSearch] = useState('')
  const [showGrid, setShowGrid] = useState(true)
  const [sceneVersion, setSceneVersion] = useState(0)
  const selectedItem = inventoryItems.find((item) => item.locationId === selectedLocation)
  const selectedAisle = selectedLocation.match(/SHELF-([A-C])/)?.[1] ?? 'A'
  const aisleItems = inventoryItems.filter((item) => item.locationId.includes(`-${selectedAisle}`))
  const searchResults = search.trim()
    ? inventoryItems.filter((item) =>
        `${item.name} ${item.id} ${item.locationId}`
          .toLocaleLowerCase('ro')
          .includes(search.trim().toLocaleLowerCase('ro')),
      ).slice(0, 5)
    : []

  function selectItem(locationId: string) {
    setSelectedLocation(locationId)
    setSearch('')
  }

  return (
    <main className="app-shell">
      <WarehouseScene
        key={sceneVersion}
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

      <section className="scene-heading" aria-label="Depozit">
        <p className="eyebrow">MODEL 3D <span>/</span> NAVIGARE</p>
        <h1>Depozit central</h1>
        <p className="scene-subtitle">Rafturi, stocuri și locații în timp real</p>
      </section>

      <nav className="aisle-selector" aria-label="Selectează un raft">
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
        className={showGrid ? 'grid-toggle is-active' : 'grid-toggle'}
        type="button"
        aria-pressed={showGrid}
        onClick={() => setShowGrid((visible) => !visible)}
      >
        <Layers2 size={16} />
        <span>Grilă podea</span>
      </button>

      <div className="scene-legend" aria-label="Sumar depozit">
        <div><strong>45</strong><span>LOCAȚII</span></div>
        <i />
        <div><strong>{inventoryItems.length}</strong><span>CU STOC</span></div>
        <i />
        <div><strong>3</strong><span>RAFTURI</span></div>
      </div>

      <aside className="details-panel" aria-live="polite">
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
      </aside>
    </main>
  )
}

export default App