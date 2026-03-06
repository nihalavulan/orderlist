export default function OrderSummary({ items, checkedItems, whatsappNumber, onCopy, onSend }) {
    const selectedEntries = Object.entries(checkedItems).filter(([_, v]) => v)
    const count = selectedEntries.length

    if (count === 0) return null

    const formatMessage = () => {
        const date = new Date().toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric'
        })

        let msg = `🍳 *Kitchen Order List*\n📅 ${date}\n${'─'.repeat(20)}\n\n`

        selectedEntries.forEach(([id, data], idx) => {
            const item = items.find(i => i.id === parseInt(id))
            if (item) {
                msg += `${idx + 1}. ${item.name} — *${data.quantity} ${data.unit}*\n`
            }
        })

        msg += `\n${'─'.repeat(20)}\n📦 Total items: *${count}*`
        return msg
    }

    const handleCopy = () => {
        const msg = formatMessage()
        navigator.clipboard.writeText(msg).then(() => {
            onCopy()
        }).catch(() => {
            // Fallback for older browsers
            const ta = document.createElement('textarea')
            ta.value = msg
            document.body.appendChild(ta)
            ta.select()
            document.execCommand('copy')
            document.body.removeChild(ta)
            onCopy()
        })
    }

    const handleSend = () => {
        const msg = formatMessage()
        const number = whatsappNumber.replace(/[^0-9]/g, '')
        if (!number) {
            onSend(false)
            return
        }
        // Copy first, then open WhatsApp
        navigator.clipboard.writeText(msg).catch(() => { })
        const url = `https://wa.me/${number}?text=${encodeURIComponent(msg)}`
        window.open(url, '_blank')
        onSend(true)
    }

    return (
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
                        onClick={handleCopy}
                    >
                        📋 Copy
                    </button>
                    <button
                        id="send-whatsapp-btn"
                        className="bottom-bar__send-btn"
                        onClick={handleSend}
                        disabled={!whatsappNumber}
                    >
                        💬 Send WhatsApp
                    </button>
                </div>
            </div>
        </div>
    )
}
