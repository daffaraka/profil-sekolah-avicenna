<?php

use App\Http\Controllers\Admin\AiAssistantController;
use App\Http\Controllers\Admin\AuditLogController;
use App\Http\Controllers\Admin\ContactInboxController;
use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Admin\EducationLevelController;
use App\Http\Controllers\Admin\FacilityController;
use App\Http\Controllers\Admin\GalleryAlbumController;
use App\Http\Controllers\Admin\HeroSlideController;
use App\Http\Controllers\Admin\MediaLibraryController;
use App\Http\Controllers\Admin\PostController;
use App\Http\Controllers\Admin\PpdbBrochureController;
use App\Http\Controllers\Admin\UnitSettingsController;
use App\Http\Controllers\Admin\UserAccessController;
use App\Http\Controllers\Auth\AuthenticatedSessionController;
use App\Http\Controllers\Public\EducationLevelPublicController;
use App\Http\Controllers\Public\GalleryPublicController;
use App\Http\Controllers\Public\KabarPublicController;
use App\Http\Controllers\Public\PpdbPublicController;
use App\Http\Controllers\Public\PublicSiteController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Public Routes (Scoped otomatis per subdomain unit)
|--------------------------------------------------------------------------
*/
Route::get('/', [PublicSiteController::class, 'home'])->name('public.home');
Route::get('/tentang', [PublicSiteController::class, 'about'])->name('public.about');
Route::get('/fasilitas', [PublicSiteController::class, 'facilities'])->name('public.facilities');

Route::get('/jenjang/{slug}', [EducationLevelPublicController::class, 'show'])->name('public.jenjang.show');

Route::get('/kabar', [KabarPublicController::class, 'index'])->name('public.kabar.index');
Route::get('/kabar/{slug}', [KabarPublicController::class, 'show'])->name('public.kabar.show');
Route::post('/kabar/{post}/helpful', [KabarPublicController::class, 'helpful'])
    ->middleware('throttle:20,1')
    ->name('public.kabar.helpful');

Route::get('/galeri', [GalleryPublicController::class, 'index'])->name('public.galeri.index');

Route::get('/ppdb', [PpdbPublicController::class, 'index'])->name('public.ppdb.index');
Route::get('/ppdb/brosur/{ppdbBrochure}/download', [PpdbPublicController::class, 'download'])
    ->name('public.ppdb.download');

Route::get('/kontak', [PublicSiteController::class, 'contact'])->name('public.contact');
Route::post('/kontak', [PublicSiteController::class, 'storeContact'])
    ->middleware('throttle:10,1')
    ->name('public.contact.store');

/*
|--------------------------------------------------------------------------
| Authentication Routes
|--------------------------------------------------------------------------
*/
Route::middleware('guest')->group(function (): void {
    Route::get('/login', [AuthenticatedSessionController::class, 'create'])->name('login');
    Route::post('/login', [AuthenticatedSessionController::class, 'store'])->name('login.store');
});

Route::post('/logout', [AuthenticatedSessionController::class, 'destroy'])
    ->middleware('auth')
    ->name('logout');

/*
|--------------------------------------------------------------------------
| Admin Dashboard Routes (Modular iav-dashboard + Spatie RBAC)
|--------------------------------------------------------------------------
*/
Route::prefix('admin')
    ->name('admin.')
    ->middleware(['auth', 'active.user'])
    ->group(function (): void {
        Route::get('/', [DashboardController::class, 'index'])
            ->middleware('permission:dashboard.view')
            ->name('dashboard');

        Route::post('/switch-unit', [DashboardController::class, 'switchUnit'])
            ->name('switch-unit');

        Route::get('/settings', [UnitSettingsController::class, 'edit'])
            ->middleware('permission:settings.manage')
            ->name('settings.edit');
        Route::put('/settings', [UnitSettingsController::class, 'update'])
            ->middleware('permission:settings.manage')
            ->name('settings.update');

        Route::get('/hero-slides', [HeroSlideController::class, 'index'])
            ->middleware('permission:hero.manage')
            ->name('hero-slides.index');
        Route::post('/hero-slides', [HeroSlideController::class, 'store'])
            ->middleware('permission:hero.manage')
            ->name('hero-slides.store');
        Route::put('/hero-slides/{heroSlide}', [HeroSlideController::class, 'update'])
            ->middleware('permission:hero.manage')
            ->name('hero-slides.update');
        Route::delete('/hero-slides/{heroSlide}', [HeroSlideController::class, 'destroy'])
            ->middleware('permission:hero.manage')
            ->name('hero-slides.destroy');

        Route::get('/facilities', [FacilityController::class, 'index'])
            ->middleware('permission:facilities.manage')
            ->name('facilities.index');
        Route::post('/facilities', [FacilityController::class, 'store'])
            ->middleware('permission:facilities.manage')
            ->name('facilities.store');
        Route::put('/facilities/{facility}', [FacilityController::class, 'update'])
            ->middleware('permission:facilities.manage')
            ->name('facilities.update');
        Route::delete('/facilities/{facility}', [FacilityController::class, 'destroy'])
            ->middleware('permission:facilities.manage')
            ->name('facilities.destroy');

        // Jenjang Pendidikan
        Route::get('/jenjang', [EducationLevelController::class, 'index'])
            ->middleware('permission:jenjang.manage')
            ->name('jenjang.index');
        Route::get('/jenjang/{educationLevel}/edit', [EducationLevelController::class, 'edit'])
            ->middleware('permission:jenjang.manage')
            ->name('jenjang.edit');
        Route::put('/jenjang/{educationLevel}', [EducationLevelController::class, 'update'])
            ->middleware('permission:jenjang.manage')
            ->name('jenjang.update');

        // Kabar Avicenna (Berita, Prestasi, Buletin)
        Route::get('/posts', [PostController::class, 'index'])
            ->middleware('permission:posts.manage')
            ->name('posts.index');
        Route::get('/posts/create', [PostController::class, 'create'])
            ->middleware('permission:posts.manage')
            ->name('posts.create');
        Route::post('/posts', [PostController::class, 'store'])
            ->middleware('permission:posts.manage')
            ->name('posts.store');
        Route::get('/posts/{post}/edit', [PostController::class, 'edit'])
            ->middleware('permission:posts.manage')
            ->name('posts.edit');
        Route::put('/posts/{post}', [PostController::class, 'update'])
            ->middleware('permission:posts.manage')
            ->name('posts.update');
        Route::delete('/posts/{post}', [PostController::class, 'destroy'])
            ->middleware('permission:posts.manage')
            ->name('posts.destroy');

        // Media Library
        Route::get('/media', [MediaLibraryController::class, 'index'])
            ->middleware('permission:media.manage')
            ->name('media.index');
        Route::post('/media', [MediaLibraryController::class, 'store'])
            ->middleware('permission:media.manage')
            ->name('media.store');
        Route::put('/media/{mediaAsset}', [MediaLibraryController::class, 'update'])
            ->middleware('permission:media.manage')
            ->name('media.update');
        Route::delete('/media/{mediaAsset}', [MediaLibraryController::class, 'destroy'])
            ->middleware('permission:media.manage')
            ->name('media.destroy');

        // Galeri Kegiatan
        Route::get('/gallery', [GalleryAlbumController::class, 'index'])
            ->middleware('permission:gallery.manage')
            ->name('gallery.index');
        Route::post('/gallery', [GalleryAlbumController::class, 'store'])
            ->middleware('permission:gallery.manage')
            ->name('gallery.store');
        Route::put('/gallery/{galleryAlbum}', [GalleryAlbumController::class, 'update'])
            ->middleware('permission:gallery.manage')
            ->name('gallery.update');
        Route::post('/gallery/{galleryAlbum}/items', [GalleryAlbumController::class, 'addItem'])
            ->middleware('permission:gallery.manage')
            ->name('gallery.items.store');
        Route::delete('/gallery/{galleryAlbum}/items/{galleryItem}', [GalleryAlbumController::class, 'removeItem'])
            ->middleware('permission:gallery.manage')
            ->name('gallery.items.destroy');
        Route::delete('/gallery/{galleryAlbum}', [GalleryAlbumController::class, 'destroy'])
            ->middleware('permission:gallery.manage')
            ->name('gallery.destroy');

        // PPDB & Brosur
        Route::get('/ppdb', [PpdbBrochureController::class, 'index'])
            ->middleware('permission:ppdb.manage')
            ->name('ppdb.index');
        Route::post('/ppdb', [PpdbBrochureController::class, 'store'])
            ->middleware('permission:ppdb.manage')
            ->name('ppdb.store');
        Route::put('/ppdb/{ppdbBrochure}', [PpdbBrochureController::class, 'update'])
            ->middleware('permission:ppdb.manage')
            ->name('ppdb.update');
        Route::delete('/ppdb/{ppdbBrochure}', [PpdbBrochureController::class, 'destroy'])
            ->middleware('permission:ppdb.manage')
            ->name('ppdb.destroy');

        // AI Assistant Internal (Google Gemini via laravel/ai)
        Route::prefix('ai')
            ->name('ai.')
            ->middleware(['permission:ai.use', 'throttle:20,1'])
            ->group(function (): void {
                Route::post('/generate-draft', [AiAssistantController::class, 'generateDraft'])->name('draft');
                Route::post('/generate-seo', [AiAssistantController::class, 'generateSeo'])->name('seo');
                Route::post('/media/{mediaAsset}/alt-text', [AiAssistantController::class, 'generateAltText'])->name('alt-text');
                Route::post('/messages/{contactMessage}/triage', [AiAssistantController::class, 'triageMessage'])->name('triage');
            });

        Route::get('/messages', [ContactInboxController::class, 'index'])
            ->middleware('permission:messages.view')
            ->name('messages.index');
        Route::put('/messages/{contactMessage}', [ContactInboxController::class, 'update'])
            ->middleware('permission:messages.manage')
            ->name('messages.update');
        Route::post('/messages/bulk-status', [ContactInboxController::class, 'bulkUpdateStatus'])
            ->middleware('permission:messages.manage')
            ->name('messages.bulk-status');
        Route::delete('/messages/{contactMessage}', [ContactInboxController::class, 'destroy'])
            ->middleware('permission:messages.manage')
            ->name('messages.destroy');

        Route::get('/audit-logs', [AuditLogController::class, 'index'])
            ->middleware('permission:audit.view')
            ->name('audit-logs.index');

        Route::get('/users', [UserAccessController::class, 'index'])
            ->middleware('permission:users.manage')
            ->name('users.index');
        Route::post('/users', [UserAccessController::class, 'store'])
            ->middleware('permission:users.manage')
            ->name('users.store');
        Route::put('/users/{user}', [UserAccessController::class, 'update'])
            ->middleware('permission:users.manage')
            ->name('users.update');
    });
