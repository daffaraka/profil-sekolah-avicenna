<?php

namespace App\Ai\Agents;

use Illuminate\Contracts\JsonSchema\JsonSchema;
use Laravel\Ai\Attributes\Provider;
use Laravel\Ai\Contracts\Agent;
use Laravel\Ai\Contracts\HasStructuredOutput;
use Laravel\Ai\Promptable;
use Stringable;

#[Provider('gemini')]
class SeoMetadataAgent implements Agent, HasStructuredOutput
{
    use Promptable;

    public function instructions(): Stringable|string
    {
        return 'Anda adalah pakar SEO pendidikan berbahasa Indonesia. Hasilkan ringkasan (excerpt) dan metadata SEO yang akurat, ringkas, dan menarik untuk artikel sekolah.';
    }

    public function schema(JsonSchema $schema): array
    {
        return [
            'excerpt' => $schema->string()->required(),
            'meta_title' => $schema->string()->required(),
            'meta_description' => $schema->string()->required(),
            'focus_keyword' => $schema->string()->required(),
        ];
    }
}
