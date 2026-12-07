@php
    $seo = $page['props']['seo'] ?? [];
    $activeUnit = $page['props']['activeUnit'] ?? null;
    $siteTitle = $seo['title'] ?? ($activeUnit['name'] ?? config('app.name', 'Avicenna Leadership School'));
    $siteDesc = $seo['description'] ?? ($activeUnit['tagline'] ?? 'Sekolah Swasta Unggulan berkarakter kepemimpinan, berbasis sains dan teknologi.');
    $canonicalUrl = $seo['canonical'] ?? url()->current();
    $ogImage = $seo['og_image'] ?? '';
    $jsonLd = $seo['json_ld'] ?? null;
@endphp
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="csrf-token" content="{{ csrf_token() }}">

    <title inertia>{{ $siteTitle }}</title>
    <meta name="description" content="{{ $siteDesc }}">
    <link rel="canonical" href="{{ $canonicalUrl }}">

    <meta property="og:type" content="{{ $seo['og_type'] ?? 'website' }}">
    <meta property="og:title" content="{{ $siteTitle }}">
    <meta property="og:description" content="{{ $siteDesc }}">
    <meta property="og:url" content="{{ $canonicalUrl }}">
    @if(!empty($ogImage))
    <meta property="og:image" content="{{ $ogImage }}">
    @endif

    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="{{ $siteTitle }}">
    <meta name="twitter:description" content="{{ $siteDesc }}">

    @if(!empty($jsonLd))
    <script type="application/ld+json">{!! json_encode($jsonLd, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE) !!}</script>
    @endif

    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Dancing+Script:wght@600;700&family=Oswald:wght@600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">

    @routes
    @viteReactRefresh
    @vite(['resources/css/app.css', 'resources/js/app.tsx'])
    @inertiaHead
</head>
<body class="bg-slate-50 dark:bg-surface-900 text-slate-800 dark:text-slate-200 font-sans antialiased selection:bg-brand-100 selection:text-brand-900 overflow-x-hidden">
    @inertia
</body>
</html>
