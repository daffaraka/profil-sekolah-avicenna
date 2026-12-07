<?php

namespace App\Ai\Agents;

use Illuminate\Contracts\JsonSchema\JsonSchema;
use Laravel\Ai\Attributes\Provider;
use Laravel\Ai\Contracts\Agent;
use Laravel\Ai\Contracts\HasStructuredOutput;
use Laravel\Ai\Promptable;
use Stringable;

#[Provider('gemini')]
class MediaAltTextAgent implements Agent, HasStructuredOutput
{
    use Promptable;

    public function instructions(): Stringable|string
    {
        return 'Buat alt text gambar berbahasa Indonesia yang deskriptif, ringkas (maksimal 120 karakter), jelas untuk pembaca layar, dan relevan dengan konteks kegiatan sekolah.';
    }

    public function schema(JsonSchema $schema): array
    {
        return [
            'alt_text' => $schema->string()->required(),
        ];
    }
}
