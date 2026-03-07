import { useState } from 'react'

export default function ManageItems({ items, categories, onAddItem, onDeleteItem, onAddCategory, onDeleteCategory, onBack }) {
    const [newItem, setNewItem] = useState('')
    const [newCategory, setNewCategory] = useState('')
    const [selectedCategoryId, setSelectedCategoryId] = useState(
        categories.length > 0 ? categories[0].id : 0
    )

    const handleAddItem = () => {
        const name = newItem.trim()
        if (!name) return
        if (items.some(i => i.name.toLowerCase() === name.toLowerCase())) return
        onAddItem(name, selectedCategoryId)
        setNewItem('')
    }

    const handleAddCategory = () => {
        const name = newCategory.trim()
        if (!name) return
        if (categories.some(c => c.name.toLowerCase() === name.toLowerCase())) return
        onAddCategory(name)
        setNewCategory('')
    }

    const handleItemKeyDown = (e) => {
        if (e.key === 'Enter') handleAddItem()
    }

    const handleCategoryKeyDown = (e) => {
        if (e.key === 'Enter') handleAddCategory()
    }

    // Group items by category for display
    const getItemsByCategory = (catId) => {
        return items.filter(item => item.categoryId === catId)
    }

    const uncategorizedItems = items.filter(item => !item.categoryId || item.categoryId === 0)

    const sortedCategories = [...categories].sort((a, b) => a.order - b.order)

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

            {/* Add Category Section */}
            <div className="manage-section">
                <h3 className="manage-section__title">📁 Add Category</h3>
                <div className="manage-page__add">
                    <input
                        id="add-category-input"
                        className="manage-page__add-input"
                        type="text"
                        placeholder="New category name..."
                        value={newCategory}
                        onChange={(e) => setNewCategory(e.target.value)}
                        onKeyDown={handleCategoryKeyDown}
                    />
                    <button
                        id="add-category-btn"
                        className="manage-page__add-btn"
                        onClick={handleAddCategory}
                    >
                        + Add
                    </button>
                </div>
            </div>

            {/* Add Item Section */}
            <div className="manage-section">
                <h3 className="manage-section__title">📝 Add Item</h3>
                <div className="manage-page__add-item-row">
                    <select
                        className="manage-page__cat-select"
                        value={selectedCategoryId}
                        onChange={(e) => setSelectedCategoryId(Number(e.target.value))}
                    >
                        {sortedCategories.map(cat => (
                            <option key={cat.id} value={cat.id}>{cat.name}</option>
                        ))}
                        <option value={0}>Uncategorized</option>
                    </select>
                    <div className="manage-page__add">
                        <input
                            id="add-item-input"
                            className="manage-page__add-input"
                            type="text"
                            placeholder="Add new item..."
                            value={newItem}
                            onChange={(e) => setNewItem(e.target.value)}
                            onKeyDown={handleItemKeyDown}
                        />
                        <button
                            id="add-item-btn"
                            className="manage-page__add-btn"
                            onClick={handleAddItem}
                        >
                            + Add
                        </button>
                    </div>
                </div>
            </div>

            {/* Items grouped by category */}
            {items.length === 0 ? (
                <div className="empty-state">
                    <div className="empty-state__icon">📝</div>
                    <p className="empty-state__text">No items yet. Add your first item above!</p>
                </div>
            ) : (
                <div className="manage-page__categories">
                    {sortedCategories.map(cat => {
                        const catItems = getItemsByCategory(cat.id)
                        if (catItems.length === 0) return null

                        return (
                            <div key={cat.id} className="manage-category">
                                <div className="manage-category__header">
                                    <span className="manage-category__name">{cat.name}</span>
                                    <span className="manage-category__item-count">{catItems.length}</span>
                                    <button
                                        className="manage-category__delete"
                                        onClick={() => onDeleteCategory(cat.id)}
                                        title={`Delete category "${cat.name}"`}
                                    >
                                        ✕
                                    </button>
                                </div>
                                <div className="manage-page__list">
                                    {catItems.map((item, index) => (
                                        <div
                                            key={item.id}
                                            className="manage-item"
                                            style={{ animationDelay: `${Math.min(index * 30, 300)}ms` }}
                                        >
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
                            </div>
                        )
                    })}

                    {/* Uncategorized items */}
                    {uncategorizedItems.length > 0 && (
                        <div className="manage-category">
                            <div className="manage-category__header">
                                <span className="manage-category__name">Uncategorized</span>
                                <span className="manage-category__item-count">{uncategorizedItems.length}</span>
                            </div>
                            <div className="manage-page__list">
                                {uncategorizedItems.map((item, index) => (
                                    <div
                                        key={item.id}
                                        className="manage-item"
                                        style={{ animationDelay: `${Math.min(index * 30, 300)}ms` }}
                                    >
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
                        </div>
                    )}
                </div>
            )}

            <p style={{
                textAlign: 'center',
                fontSize: 'var(--text-xs)',
                color: 'var(--text-muted)',
                marginTop: 'var(--space-lg)',
                padding: '0 var(--space-md)'
            }}>
                {items.length} item{items.length !== 1 ? 's' : ''} in {categories.length} categor{categories.length !== 1 ? 'ies' : 'y'}
            </p>
        </div>
    )
}
