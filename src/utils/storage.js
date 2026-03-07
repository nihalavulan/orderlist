const ITEMS_KEY = 'kitchen_order_items';
const WHATSAPP_KEY = 'kitchen_whatsapp_number';
const CATEGORIES_KEY = 'kitchen_categories';

export function getItems() {
    try {
        const stored = localStorage.getItem(ITEMS_KEY);
        return stored ? JSON.parse(stored) : null;
    } catch {
        return null;
    }
}

export function saveItems(items) {
    localStorage.setItem(ITEMS_KEY, JSON.stringify(items));
}

export function getWhatsAppNumber() {
    return localStorage.getItem(WHATSAPP_KEY) || '';
}

export function saveWhatsAppNumber(number) {
    localStorage.setItem(WHATSAPP_KEY, number);
}

export function getCategories() {
    try {
        const stored = localStorage.getItem(CATEGORIES_KEY);
        return stored ? JSON.parse(stored) : null;
    } catch {
        return null;
    }
}

export function saveCategories(categories) {
    localStorage.setItem(CATEGORIES_KEY, JSON.stringify(categories));
}
