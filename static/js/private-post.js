(async () => {
    const el = document.getElementById('private-post');
    const key = new URLSearchParams(location.hash.slice(1)).get('key');
    if (!el || !key) return;

    try {
        const [salt, iv, data] = el.dataset.payload.split('.')
            .map(s => Uint8Array.from(atob(s), c => c.charCodeAt(0)));
        const material = await crypto.subtle.importKey(
            'raw', new TextEncoder().encode(key), 'PBKDF2', false, ['deriveKey']);
        const aesKey = await crypto.subtle.deriveKey(
            { name: 'PBKDF2', salt, iterations: 310000, hash: 'SHA-256' },
            material, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
        const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, aesKey, data);
        el.innerHTML = new TextDecoder().decode(plain);
    } catch {
        el.innerHTML = '<p>That key didn\'t work.</p>';
    }
})();