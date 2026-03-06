import { useState } from 'react'

export default function Header({ whatsappNumber, onWhatsAppChange, onManageItems, showManage }) {
    const [localNumber, setLocalNumber] = useState(whatsappNumber)
    const [saved, setSaved] = useState(false)

    const handleSave = () => {
        onWhatsAppChange(localNumber)
        setSaved(true)
        setTimeout(() => setSaved(false), 1500)
    }

    const handleKeyDown = (e) => {
        if (e.key === 'Enter') handleSave()
    }

    return (
        <header className="header">
            <div className="header__top">
                <div>
                    <h1 className="header__title">🍳 Kitchen Order</h1>
                    <p className="header__subtitle">Daily stock check</p>
                </div>
                <div className="header__actions">
                    <button
                        id="manage-items-btn"
                        className={`header__btn ${showManage ? 'header__btn--active' : ''}`}
                        onClick={onManageItems}
                        title="Manage Items"
                    >
                        ⚙️
                    </button>
                </div>
            </div>
            <div className="whatsapp-bar">
                <span className="whatsapp-bar__icon">💬</span>
                <input
                    id="whatsapp-input"
                    className="whatsapp-bar__input"
                    type="tel"
                    placeholder="WhatsApp number (e.g. 919876543210)"
                    value={localNumber}
                    onChange={(e) => setLocalNumber(e.target.value)}
                    onKeyDown={handleKeyDown}
                    onBlur={handleSave}
                />
                <button
                    className="whatsapp-bar__save"
                    onClick={handleSave}
                >
                    {saved ? '✓ Saved' : 'Save'}
                </button>
            </div>
        </header>
    )
}
