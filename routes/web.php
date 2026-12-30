<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::get('/', function (Request $request) {
    $locales = ['en', 'th', 'ar'];
    $locale = $request->query('lang', $request->cookie('locale'));
    if (!in_array($locale, $locales, true)) {
        $locale = $request->getPreferredLanguage($locales);
    }
    app()->setLocale($locale);

    return response()->view('features.planner.room.index', compact('locale'))
        ->header('Cache-Control', 'private, no-store')
        ->cookie('locale', $locale, 525600);
});
