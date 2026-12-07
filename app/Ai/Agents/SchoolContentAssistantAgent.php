<?php

namespace App\Ai\Agents;

use Laravel\Ai\Attributes\Provider;
use Laravel\Ai\Contracts\Agent;
use Laravel\Ai\Promptable;
use Stringable;

#[Provider('gemini')]
class SchoolContentAssistantAgent implements Agent
{
    use Promptable;

    public function instructions(): Stringable|string
    {
        return <<<'TEXT'
Anda adalah asisten penulis resmi untuk Sekolah Avicenna (Avicenna Leadership School - Indonesia Leadership School).
Tulis konten berbahasa Indonesia yang baku, hangat, profesional, edukatif, dan menginspirasi untuk orang tua/wali murid.
Keluarkan HANYA HTML bersih dengan tag sederhana (<p>, <h2>, <h3>, <ul>, <li>, <strong>, <em>) tanpa markdown fence ```html dan tanpa tag <script> atau <style>.
TEXT;
    }
}
