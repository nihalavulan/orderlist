import { useState } from 'react'

export default function ManageItems({ items, onAddItem, onDeleteItem, onBack }) {
    const [newItem, setNewItem] = useState('')

    const handleAdd = () => {
        const name = newItem.trim()
        if (!name) return
        // Check for duplicate
        if (items.some(i => i.name.toLowerCase() === name.toLowerCase())) return
        onAddItem(name)
        setNewItem('')
    }

    const handleKeyDown = (e) => {
        if (e.key === 'Enter') handleAdd()
    }

    return (
        <div className="manage-page">
            <div className="manage-page__header">
                <button
                    id="back-btn"
                    className="manage-page__back"
                    onClick={onBack}
                >
                    ←
                </button>
                <h2 className="manage-page__title">Manage Items</h2>
            </div>

            <div className="manage-page__add">
                <input
                    id="add-item-input"
                    className="manage-page__add-input"
                    type="text"
                    placeholder="Add new item..."
                    value={newItem}
                    onChange={(e) => setNewItem(e.target.value)}
                    onKeyDown={handleKeyDown}
                />
                <button
                    id="add-item-btn"
                    className="manage-page__add-btn"
                    onClick={handleAdd}
                >
                    + Add
                </button>
            </div>

            {items.length === 0 ? (
                <div className="empty-state">
                    <div className="empty-state__icon">📝</div>
                    <p className="empty-state__text">No items yet. Add your first item above!</p>
                </div>
            ) : (
                <div className="manage-page__list">
                    {items.map((item, index) => (
                        <div
                            key={item.id}
                            className="manage-item"
                            style={{ animationDelay: `${Math.min(index * 30, 300)}ms` }}
                        >
                            <span className="manage-item__drag">⋮⋮</span>
                            <span className="manage-item__name">{item.name}</span>
                            <button
                                className="manage-item__delete"
                                onClick={() => onDeleteItem(item.id)}
                                title={`Delete ${item.name}`}
                            >
                                ✕
                            </button>
                        </div>
                    ))}
                </div>
            )}

            <p style={{
                textAlign: 'center',
                fontSize: 'var(--text-xs)',
                color: 'var(--text-muted)',
                marginTop: 'var(--space-lg)',
                padding: '0 var(--space-md)'
            }}>
                {items.length} item{items.length !== 1 ? 's' : ''} in your list
            </p>
        </div>
    )
}
