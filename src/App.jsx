import { useState, useEffect, useCallback } from 'react'
import Header from './components/Header'
import StockCheckList from './components/StockCheckList'
import OrderSummary from './components/OrderSummary'
import ManageItems from './components/ManageItems'
import defaultItems, { defaultCategories } from './data/defaultItems'
import { getItems, saveItems, getWhatsAppNumber, saveWhatsAppNumber, getCategories, saveCategories } from './utils/storage'

function Toast({ message, visible, type }) {
    return (
        <div className={`toast ${visible ? 'toast--visible' : ''} ${type === 'success' ? 'toast--success' : ''}`}>
            {message}
        </div>
    )
}

export default function App() {
    const [view, setView] = useState('check') // 'check' | 'manage'
    const [items, setItems] = useState(() => {
        const stored = getItems()
        if (stored) {
            // Migrate legacy items without categoryId
            return stored.map(item => ({
                ...item,
                categoryId: item.categoryId || 0
            }))
        }
        return defaultItems
    })
    const [categories, setCategories] = useState(() => {
        const stored = getCategories()
        return stored || defaultCategories
    })
    const [checkedItems, setCheckedItems] = useState({})
    const [whatsappNumber, setWhatsappNumber] = useState(() => getWhatsAppNumber())
    const [toast, setToast] = useState({ message: '', visible: false, type: '' })

    // Persist items on change
    useEffect(() => {
        saveItems(items)
    }, [items])

    // Persist categories on change
    useEffect(() => {
        saveCategories(categories)
    }, [categories])

    const showToast = useCallback((message, type = '') => {
        setToast({ message, visible: true, type })
        setTimeout(() => setToast(prev => ({ ...prev, visible: false })), 2500)
    }, [])

    // Toggle item checked state
    const handleToggle = useCallback((id) => {
        setCheckedItems(prev => {
            const next = { ...prev }
            if (next[id]) {
                delete next[id]
            } else {
                next[id] = { quantity: 1, unit: 'kg' }
            }
            return next
        })
    }, [])

    // Update quantity for checked item
    const handleUpdateQuantity = useCallback((id, quantity) => {
        setCheckedItems(prev => ({
            ...prev,
            [id]: { ...prev[id], quantity }
        }))
    }, [])

    // Update unit for checked item
    const handleUpdateUnit = useCallback((id, unit) => {
        setCheckedItems(prev => ({
            ...prev,
            [id]: { ...prev[id], unit }
        }))
    }, [])

    // WhatsApp number
    const handleWhatsAppChange = useCallback((number) => {
        setWhatsappNumber(number)
        saveWhatsAppNumber(number)
        showToast('✓ WhatsApp number saved', 'success')
    }, [showToast])

    // Manage items
    const handleAddItem = useCallback((name, categoryId = 0) => {
        setItems(prev => {
            const maxId = prev.reduce((max, i) => Math.max(max, i.id), 0)
            return [...prev, { id: maxId + 1, name, categoryId }]
        })
        showToast(`✓ "${name}" added`)
    }, [showToast])

    const handleDeleteItem = useCallback((id) => {
        setItems(prev => prev.filter(i => i.id !== id))
        // Also uncheck if checked
        setCheckedItems(prev => {
            const next = { ...prev }
            delete next[id]
            return next
        })
    }, [])

    // Category handlers
    const handleAddCategory = useCallback((name) => {
        setCategories(prev => {
            const maxId = prev.reduce((max, c) => Math.max(max, c.id), 0)
            const maxOrder = prev.reduce((max, c) => Math.max(max, c.order), 0)
            return [...prev, { id: maxId + 1, name, order: maxOrder + 1 }]
        })
        showToast(`✓ Category "${name}" added`, 'success')
    }, [showToast])

    const handleDeleteCategory = useCallback((id) => {
        // Move items in this category to Uncategorized (0)
        setItems(prev => prev.map(item =>
            item.categoryId === id ? { ...item, categoryId: 0 } : item
        ))
        setCategories(prev => prev.filter(c => c.id !== id))
        showToast('Category removed')
    }, [showToast])

    // Clear all selections
    const handleClearAll = useCallback(() => {
        setCheckedItems({})
        showToast('Selections cleared')
    }, [showToast])

    // Copy callback
    const handleCopy = useCallback(() => {
        showToast('✓ Copied to clipboard!', 'success')
    }, [showToast])

    // Send callback
    const handleSend = useCallback((success) => {
        if (!success) {
            showToast('⚠️ Please set your WhatsApp number first')
        } else {
            showToast('✓ Opening WhatsApp...', 'success')
        }
    }, [showToast])

    return (
        <div className="app">
            <Toast {...toast} />

            {view === 'manage' ? (
                <ManageItems
                    items={items}
                    categories={categories}
                    onAddItem={handleAddItem}
                    onDeleteItem={handleDeleteItem}
                    onAddCategory={handleAddCategory}
                    onDeleteCategory={handleDeleteCategory}
                    onBack={() => setView('check')}
                />
            ) : (
                <>
                    <Header
                        whatsappNumber={whatsappNumber}
                        onWhatsAppChange={handleWhatsAppChange}
                        onManageItems={() => setView('manage')}
                        showManage={false}
                    />

                    <StockCheckList
                        items={items}
                        categories={categories}
                        checkedItems={checkedItems}
                        onToggle={handleToggle}
                        onUpdateQuantity={handleUpdateQuantity}
                        onUpdateUnit={handleUpdateUnit}
                    />

                    {Object.keys(checkedItems).length > 0 && (
                        <button className="clear-btn" onClick={handleClearAll}>
                            ✕ Clear all selections
                        </button>
                    )}

                    <OrderSummary
                        items={items}
                        categories={categories}
                        checkedItems={checkedItems}
                        whatsappNumber={whatsappNumber}
                        onCopy={handleCopy}
                        onSend={handleSend}
                    />
                </>
            )}
        </div>
    )
}
