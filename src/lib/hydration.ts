// Halaman di-render dulu di server (Astro) tanpa localStorage. Selama hidrasi,
// pembacaan penyimpanan harus mengembalikan nilai bawaan agar HTML klien = HTML server.
// Setelah hidrasi, AppRoot membuat ulang halaman dan nilai tersimpan dibaca normal.
export const hydration = { pending: true };
