import { useState, useMemo } from 'react'

const UNITS = ['kg', 'g', 'litre', 'ml', 'piece', 'packet', 'box', 'dozen', 'bundle', 'nos']

export default function StockCheckList({ items, checkedItems, onToggle, onUpdateQuantity, onUpdateUnit }) {
    const [search, setSearch] = useState('')

    const filteredItems = useMemo(() => {
        if (!search.trim()) return items
        const q = search.toLowerCase()
        return items.filter(item => item.name.toLowerCase().includes(q))
    }, [items, search])

    return (
        <div>
            <div className="search-bar">
                <span className="search-bar__icon">🔍</span>
                <input
                    id="search-input"
                    className="search-bar__input"
                    type="text"
                    placeholder="Search items..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
            </div>

            {filteredItems.length === 0 ? (
                <div className="empty-state">
                    <div className="empty-state__icon">📦</div>
                    <p className="empty-state__text">No items found. Try a different search.</p>
                </div>
            ) : (
                <div className="stock-list">
                    {filteredItems.map((item, index) => {
                        const checked = checkedItems[item.id]
                        return (
                            <div
                                key={item.id}
                                className={`stock-item ${checked ? 'stock-item--checked' : ''}`}
                                style={{ animationDelay: `${Math.min(index * 30, 300)}ms` }}
                            >
                                <div
                                    className="stock-item__main"
                                    onClick={() => onToggle(item.id)}
                                >
                                    <div className="stock-item__checkbox">
                                        <span className="stock-item__check-icon">✓</span>
                                    </div>
                                    <span className="stock-item__name">{item.name}</span>
                                </div>
                                <div className="stock-item__controls">
                                    <div className="stock-item__qty-group">
                                        <button
                                            className="stock-item__qty-btn"
                                            onClick={() => onUpdateQuantity(item.id, Math.max(0.5, (checked?.quantity || 1) - 0.5))}
                                            aria-label="Decrease quantity"
                                        >
                                            −
                                        </button>
                                        <input
                                            className="stock-item__qty-input"
                                            type="number"
                                            min="0.5"
                                            step="0.5"
                                            value={checked?.quantity || 1}
                                            onChange={(e) => onUpdateQuantity(item.id, parseFloat(e.target.value) || 1)}
                                            onClick={(e) => e.stopPropagation()}
                                        />
                                        <button
                                            className="stock-item__qty-btn"
                                            onClick={() => onUpdateQuantity(item.id, (checked?.quantity || 1) + 0.5)}
                                            aria-label="Increase quantity"
                                        >
                                            +
                                        </button>
                                    </div>
                                    <select
                                        className="stock-item__unit-select"
                                        value={checked?.unit || 'kg'}
                                        onChange={(e) => onUpdateUnit(item.id, e.target.value)}
                                        onClick={(e) => e.stopPropagation()}
                                    >
                                        {UNITS.map(u => (
                                            <option key={u} value={u}>{u}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                        )
                    })}
                </div>
            )}
        </div>
    )
}
