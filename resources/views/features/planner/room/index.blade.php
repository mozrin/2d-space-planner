<!doctype html>
<html lang="{{ $locale }}" dir="{{ $locale === 'ar' ? 'rtl' : 'ltr' }}">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>{{ __('planner.title') }} · 2D Space Planner</title>
    @vite(['resources/planner/index.ts', 'resources/planner/style.css'])
</head>
<body>
<header>
    <div class="brand">
        <svg width="34" height="34" viewBox="0 0 34 34" aria-hidden="true">
            <rect width="34" height="34" rx="9" fill="#153653"/>
            <path d="M22 26H8V8H26V19M8 16H17V8M17 16V21" fill="none" stroke="#fff" stroke-width="2.4"/>
            <path d="M26 20H20V26" fill="none" stroke="#eac38c" stroke-width="2"/>
        </svg>
        2D Space Planner
    </div>
    <nav>
        @foreach (['en' => 'English', 'th' => 'ไทย', 'ar' => 'العربية'] as $code => $name)
            <a lang="{{ $code }}" href="?lang={{ $code }}" @if($code === $locale) aria-current="page" @endif>{{ $name }}</a>
        @endforeach
    </nav>
</header>
<main>
    <section class="toolbar">
        <div>
            <h1>{{ __('planner.sample') }}</h1>
            <p>420 × 360 {{ __('planner.unit') }} · {{ __('planner.grid') }} 5 {{ __('planner.unit') }}</p>
        </div>
        <div class="tools">
            <button id="undo" disabled>↶ {{ __('planner.undo') }}</button>
            <button id="redo" disabled>↷ {{ __('planner.redo') }}</button>
            <button id="reset">{{ __('planner.reset') }}</button>
        </div>
    </section>
    <section class="workspace">
        <div class="drawing">
            <svg id="room" xmlns="http://www.w3.org/2000/svg" viewBox="-34 -32 480 418" aria-label="{{ __('planner.plan') }}" direction="ltr">
                <defs>
                    <pattern id="minor" width="5" height="5" patternUnits="userSpaceOnUse">
                        <path d="M5 0H0V5" fill="none" stroke="#e6e9e7" stroke-width=".6"/>
                    </pattern>
                    <pattern id="grid" width="30" height="30" patternUnits="userSpaceOnUse">
                        <rect width="30" height="30" fill="url(#minor)"/>
                        <path d="M30 0H0V30" fill="none" stroke="#c9d3d5" stroke-width=".9"/>
                    </pattern>
                </defs>
                <g fill="none" stroke="#82939e" stroke-width=".8">
                    <path d="M0 -8V-20M420 -8V-20M0 -14H420M-8 0H-20M-8 360H-20M-14 0V360"/>
                </g>
                <g font-size="10" text-anchor="middle" fill="#40576a">
                    <text x="210" y="-18">420 {{ __('planner.unit') }}</text>
                    <text transform="translate(-19 180) rotate(-90)">360 {{ __('planner.unit') }}</text>
                    <text x="345" y="375">90 {{ __('planner.unit') }}</text>
                </g>
                <rect width="420" height="360" fill="#fffefa"/>
                <rect width="420" height="360" fill="url(#grid)"/>
                <rect x="10" y="10" width="400" height="340" stroke="#b1c1c2" stroke-dasharray="3 3" fill="none"/>
                <path d="M390 360H300A90 90 0 0 1 390 270Z" fill="#f3d6a1" fill-opacity=".52" stroke="#af783a" stroke-dasharray="4 3"/>
                <path d="M290 360A100 100 0 0 1 390 260" stroke="#af783a" stroke-dasharray="2 3" fill="none"/>
                <path d="M390 360V270" stroke="#875f35" stroke-width="3"/>
                <path d="M300 360H0V0H420V360H390" stroke="#183751" stroke-width="5" fill="none"/>
                <g id="pieces"></g>
            </svg>
            <p id="status" role="status">{{ __('planner.hint') }}</p>
        </div>
        <aside>
            <h2>{{ __('planner.furniture') }}</h2>
            @foreach (['oak','blue'] as $name)
                <button class="piece">
                    <i></i><span>{{ __('planner.'.$name) }}<small>80 × 50 {{ __('planner.unit') }}</small></span>
                </button>
            @endforeach
            <div class="coordinates">{{ __('planner.position') }} <bdi id="position"></bdi></div>
            <h2>{{ __('planner.clearances') }}</h2>
            @foreach (['walls'=>10,'swing'=>10,'gap'=>30] as $key=>$distance)
                <div class="rule">{{ __('planner.'.$key) }} <b>{{ $distance }} {{ __('planner.unit') }}</b></div>
            @endforeach
            <h2>{{ __('planner.export') }}</h2>
            <div class="tools"><button id="svg">↓ SVG</button><button id="json">↓ JSON</button></div>
        </aside>
    </section>
</main>
<script type="application/json" id="labels">{!! json_encode(__('planner'), JSON_HEX_TAG | JSON_HEX_AMP) !!}</script>
</body>
</html>
