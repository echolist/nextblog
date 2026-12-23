export type Language = 'en' | 'id';

export const en = {
  dashboard: 'Dashboard', newPost: 'New post', categories: 'Categories', category: 'Category', menu: 'Menu', settings: 'Settings', logout: 'Logout', logoutFailed: 'Logout failed',
  signedInAs: 'Signed in as', posts: 'Posts', noPostsYet: 'No posts yet.', edit: 'Edit',
  settingsTitle: 'Settings', siteTitle: 'Site title', siteDescription: 'Site description', primaryColor: 'Primary color', secondaryColor: 'Secondary color', header: 'Header', footer: 'Footer', headerHtmlHint: 'HTML supported. Example: <div style="display:flex;justify-content:space-between;"><span>Announcement</span><span>Welcome!</span></div>', footerHtmlHint: 'HTML supported. Use {year} and {siteTitle} placeholders. Example: <div style="display:flex;justify-content:space-between;"><a href="/">Home</a><span>© {year} {siteTitle}</span></div>', homepage: 'Homepage', headline: 'Headline', subtitle: 'Subtitle', ctaLabel: 'CTA label', ctaUrl: 'CTA URL', globalSeo: 'Global SEO', keywords: 'Keywords', canonicalUrl: 'Canonical URL', ogTitle: 'OG title', ogDescription: 'OG description', ogImage: 'OG image URL', adsenseSidebar: 'AdSense sidebar', adsenseCode: 'AdSense code', save: 'Save', saved: 'Saved', adminAccessRequired: 'Admin access required', language: 'Language', english: 'English', indonesian: 'Indonesian',
  categoriesTitle: 'Categories', name: 'Name', slug: 'Slug (optional)', create: 'Create', update: 'Update', cancel: 'Cancel', delete: 'Delete', unableToSave: 'Unable to save', unableToDelete: 'Unable to delete', deleteCategoryConfirm: 'Delete this category?',
  menuTitle: 'Menu', label: 'Label', localUrl: 'Local URL', parentMenu: 'Parent menu (optional)', none: 'None', dragToReorder: 'Drag rows to reorder.', categoryArchiveHelp: 'Use category archive URLs such as', forExample: 'for example', deleteMenuConfirm: 'Delete this menu item?', menuNestDescendant: 'Cannot nest an item under its descendant', menuNestFailed: 'Unable to nest menu item', menuReorderFailed: 'Nested, but unable to reorder',
  newPostTitle: 'New post', editPostTitle: 'Edit post', title: 'Title', content: 'Content', excerpt: 'Excerpt', imageUrl: 'Image URL', status: 'Status', scheduledAt: 'Scheduled at', saveDraft: 'Save draft', couldNotSave: 'Could not save', draft: 'Draft', published: 'Published', scheduled: 'Scheduled',
  newPageTitle: 'New page', editPageTitle: 'Edit page',
  seo: 'SEO', metaDescription: 'Meta description', metaDescriptionHint: 'Up to 160 characters', keywordsLabel: 'Keywords (comma-separated)', keywordsPlaceholder: 'news, technology', canonicalUrlPlaceholder: 'https://example.com/article', ogImagePlaceholder: 'https://example.com/image.jpg', previewHelper: 'Preview helper: description 0/160 · keywords 0 · canonical URL must be absolute.',
  loginAdmin: 'Admin login', email: 'Email', password: 'Password', login: 'Login', invalidCredentials: 'Invalid credentials',
  homeHeadline: 'Blog', homeSubtitle: '', homeCtaLabel: 'Read', searchPlaceholder: 'Search articles...', search: 'Search', previous: 'Previous', next: 'Next', noPostsFound: 'No posts found.', general: 'General', read: 'Read', advertisement: 'Advertisement', publishedPostsIn: 'Published posts in',
    heroSection: 'Hero section', heroMediaUrl: 'Hero media URL', heroMediaType: 'Hero media type', heroMediaTypeImage: 'Image', heroMediaTypeVideo: 'Video', heroOverlayOpacity: 'Hero overlay opacity',
    closeMenu: 'Close menu', toggleSubmenu: 'Toggle {label} submenu',
  popularPosts: 'Popular posts', views: 'views', publishedOn: 'Published on',
} as const;

export const id: Record<TranslationKey, string> = {
  dashboard: 'Dasbor', newPost: 'Artikel baru', categories: 'Kategori', category: 'Kategori', menu: 'Navigasi', settings: 'Pengaturan', logout: 'Keluar', logoutFailed: 'Gagal keluar',
  signedInAs: 'Masuk sebagai', posts: 'Artikel', noPostsYet: 'Belum ada artikel.', edit: 'Ubah',
  settingsTitle: 'Pengaturan', siteTitle: 'Judul situs', siteDescription: 'Deskripsi situs', primaryColor: 'Warna utama', secondaryColor: 'Warna sekunder', header: 'Header', footer: 'Footer', headerHtmlHint: 'HTML didukung. Contoh: <div style="display:flex;justify-content:space-between;"><span>Pengumuman</span><span>Selamat datang!</span></div>', footerHtmlHint: 'HTML didukung. Gunakan {year} dan {siteTitle}. Contoh: <div style="display:flex;justify-content:space-between;"><a href="/">Beranda</a><span>© {year} {siteTitle}</span></div>', homepage: 'Beranda', headline: 'Judul', subtitle: 'Subjudul', ctaLabel: 'Label CTA', ctaUrl: 'URL CTA', globalSeo: 'SEO global', keywords: 'Kata kunci', canonicalUrl: 'URL kanonik', ogTitle: 'Judul OG', ogDescription: 'Deskripsi OG', ogImage: 'URL gambar OG', adsenseSidebar: 'Sidebar AdSense', adsenseCode: 'Kode AdSense', save: 'Simpan', saved: 'Tersimpan', adminAccessRequired: 'Akses admin diperlukan', language: 'Bahasa', english: 'Inggris', indonesian: 'Indonesia',
  categoriesTitle: 'Kategori', name: 'Nama', slug: 'Slug (opsional)', create: 'Buat', update: 'Perbarui', cancel: 'Batal', delete: 'Hapus', unableToSave: 'Gagal menyimpan', unableToDelete: 'Gagal menghapus', deleteCategoryConfirm: 'Hapus kategori ini?',
  menuTitle: 'Navigasi', label: 'Nama', localUrl: 'URL lokal', parentMenu: 'Menu induk (opsional)', none: 'Tidak ada', dragToReorder: 'Seret baris untuk mengurutkan.', categoryArchiveHelp: 'Gunakan URL arsip kategori seperti', forExample: 'misalnya', deleteMenuConfirm: 'Hapus item menu ini?', menuNestDescendant: 'Tidak dapat menjadikan turunan sebagai induk', menuNestFailed: 'Gagal membuat submenu', menuReorderFailed: 'Submenu dibuat, tetapi gagal mengurutkan',
  newPostTitle: 'Artikel baru', editPostTitle: 'Ubah artikel', title: 'Judul', content: 'Isi', excerpt: 'Ringkasan', imageUrl: 'URL gambar', status: 'Status', scheduledAt: 'Dijadwalkan pada', saveDraft: 'Simpan draf', couldNotSave: 'Gagal menyimpan', draft: 'Draf', published: 'Diterbitkan', scheduled: 'Dijadwalkan',
  newPageTitle: 'Halaman baru', editPageTitle: 'Ubah halaman',
  seo: 'SEO', metaDescription: 'Deskripsi meta', metaDescriptionHint: 'Maksimal 160 karakter', keywordsLabel: 'Kata kunci (dipisahkan koma)', keywordsPlaceholder: 'berita, teknologi', canonicalUrlPlaceholder: 'https://example.com/artikel', ogImagePlaceholder: 'https://example.com/gambar.jpg', previewHelper: 'Bantuan pratinjau: deskripsi 0/160 · kata kunci 0 · URL kanonik harus absolut.',
  loginAdmin: 'Masuk admin', email: 'Email', password: 'Kata sandi', login: 'Masuk', invalidCredentials: 'Email atau kata sandi tidak valid',
  homeHeadline: 'Blog', homeSubtitle: '', homeCtaLabel: 'Baca', searchPlaceholder: 'Cari artikel...', search: 'Cari', previous: 'Sebelumnya', next: 'Berikutnya', noPostsFound: 'Artikel tidak ditemukan.', general: 'Umum', read: 'Baca', advertisement: 'Iklan', publishedPostsIn: 'Artikel terbit dalam',
    heroSection: 'Bagian hero', heroMediaUrl: 'URL media hero', heroMediaType: 'Tipe media hero', heroMediaTypeImage: 'Gambar', heroMediaTypeVideo: 'Video', heroOverlayOpacity: 'Opasitas overlay hero',
    closeMenu: 'Tutup navigasi', toggleSubmenu: 'Buka/tutup submenu {label}',
  popularPosts: 'Postingan populer', views: 'dilihat', publishedOn: 'Diterbitkan pada',
};

export const translations = { en, id };
export type TranslationKey = keyof typeof en;
export function getTranslation(lang: Language, key: string): string { return translations[lang][key as TranslationKey] || translations.en[key as TranslationKey] || key; }
export function getAllTranslations(lang: Language) { return translations[lang]; }
