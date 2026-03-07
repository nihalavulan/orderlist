import { useState, useMemo } from 'react'

export default function OrderSummary({ items, categories, checkedItems, whatsappNumber, onCopy, onSend }) {
    const [showCategoryPicker, setShowCategoryPicker] = useState(false)

    const selectedEntries = Object.entries(checkedItems).filter(([_, v]) => v)
    const count = selectedEntries.length

    // Group selected items by category — must be called before any early returns
    const groupedSelected = useMemo(() => {
        const groups = {}
        selectedEntries.forEach(([id, data]) => {
            const item = items.find(i => i.id === parseInt(id))
            if (item) {
                const catId = item.categoryId || 0
                if (!groups[catId]) groups[catId] = []
                groups[catId].push({ item, data })
            }
        })
        return groups
    }, [selectedEntries, items])

    // Get sorted categories that have selected items
    const activeCategoriesForExport = useMemo(() => {
        const catIds = Object.keys(groupedSelected).map(Number)
        const sorted = [...categories].sort((a, b) => a.order - b.order)
        const result = []

        sorted.forEach(cat => {
            if (catIds.includes(cat.id)) result.push(cat)
        })

        if (catIds.includes(0)) {
            result.push({ id: 0, name: 'Uncategorized', order: 9999 })
        }

        return result
    }, [categories, groupedSelected])

    // Early return AFTER all hooks
    if (count === 0) return null

    const formatFullMessage = () => {
        const date = new Date().toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric'
        })

        let msg = `🍳 *Kitchen Order List*\n📅 ${date}\n${'─'.repeat(20)}\n`
        let itemNum = 1

        activeCategoriesForExport.forEach(cat => {
            const catItems = groupedSelected[cat.id] || []
            if (catItems.length === 0) return

            msg += `\n📁 *${cat.name}*\n`
            catItems.forEach(({ item, data }) => {
                msg += `  ${itemNum}. ${item.name} — *${data.quantity} ${data.unit}*\n`
                itemNum++
            })
        })

        msg += `\n${'─'.repeat(20)}\n📦 Total items: *${count}*`
        return msg
    }

    const formatCategoryMessage = (catId) => {
        const date = new Date().toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric'
        })

        const cat = categories.find(c => c.id === catId) || { name: 'Uncategorized' }
        const catItems = groupedSelected[catId] || []

        let msg = `🍳 *Kitchen Order — ${cat.name}*\n📅 ${date}\n${'─'.repeat(20)}\n\n`

        catItems.forEach(({ item, data }, idx) => {
            msg += `${idx + 1}. ${item.name} — *${data.quantity} ${data.unit}*\n`
        })

        msg += `\n${'─'.repeat(20)}\n📦 Items: *${catItems.length}*`
        return msg
    }

    const copyToClipboard = (text) => {
        navigator.clipboard.writeText(text).then(() => {
            onCopy()
        }).catch(() => {
            const ta = document.createElement('textarea')
            ta.value = text
            document.body.appendChild(ta)
            ta.select()
            document.execCommand('copy')
            document.body.removeChild(ta)
            onCopy()
        })
    }

    const handleCopyFull = () => {
        copyToClipboard(formatFullMessage())
    }

    const handleCopyCategory = (catId) => {
        copyToClipboard(formatCategoryMessage(catId))
        setShowCategoryPicker(false)
    }

    const handleSend = () => {
        const msg = formatFullMessage()
        const number = whatsappNumber.replace(/[^0-9]/g, '')
        if (!number) {
            onSend(false)
            return
        }
        navigator.clipboard.writeText(msg).catch(() => { })
        const url = `https://wa.me/${number}?text=${encodeURIComponent(msg)}`
        window.open(url, '_blank')
        onSend(true)
    }

    return (
        <>
            <div className={`bottom-bar ${count > 0 ? 'bottom-bar--visible' : ''}`}>
                <div className="bottom-bar__inner">
                    <div className="bottom-bar__info">
                        <span className="bottom-bar__count">
                            <span>{count}</span> item{count !== 1 ? 's' : ''} selected
                        </span>
                    </div>
                    <div className="bottom-bar__actions">
                        <button
                            id="copy-btn"
                            className="bottom-bar__copy-btn"
                            onClick={handleCopyFull}
                            title="Copy full list"
                        >
                            📋 Copy All
                        </button>
                        <button
                            id="copy-category-btn"
                            className="bottom-bar__category-btn"
                            onClick={() => setShowCategoryPicker(!showCategoryPicker)}
                            title="Copy by category"
                        >
                            📁 By Category
                        </button>
                        <button
                            id="send-whatsapp-btn"
                            className="bottom-bar__send-btn"
                            onClick={handleSend}
                            disabled={!whatsappNumber}
                        >
                            💬 WhatsApp
                        </button>
                    </div>
                </div>
            </div>

            {/* Category Picker Overlay */}
            {showCategoryPicker && (
                <div className="category-picker-overlay" onClick={() => setShowCategoryPicker(false)}>
                    <div className="category-picker" onClick={(e) => e.stopPropagation()}>
                        <div className="category-picker__header">
                            <h3 className="category-picker__title">Copy by Category</h3>
                            <button
                                className="category-picker__close"
                                onClick={() => setShowCategoryPicker(false)}
                            >
                                ✕
                            </button>
                        </div>
                        <div className="category-picker__list">
                            {activeCategoriesForExport.map(cat => {
                                const catItems = groupedSelected[cat.id] || []
                                return (
                                    <button
                                        key={cat.id}
                                        className="category-picker__item"
                                        onClick={() => handleCopyCategory(cat.id)}
                                    >
                                        <span className="category-picker__name">{cat.name}</span>
                                        <span className="category-picker__badge">{catItems.length} item{catItems.length !== 1 ? 's' : ''}</span>
                                    </button>
                                )
                            })}
                        </div>
                    </div>
                </div>
            )}
        </>
    )
}
