<?php

namespace App\Services;

use Mews\Purifier\Facades\Purifier;

class HtmlSanitizerService
{
    public function sanitize(?string $html, string $profile = 'avicenna_wysiwyg'): string
    {
        if ($html === null || trim($html) === '') {
            return '';
        }

        return (string) Purifier::clean($html, $profile);
    }

    public function stripToPlainText(?string $html): string
    {
        if ($html === null) {
            return '';
        }

        return trim(preg_replace('/\s+/', ' ', strip_tags($html)) ?? '');
    }
}
