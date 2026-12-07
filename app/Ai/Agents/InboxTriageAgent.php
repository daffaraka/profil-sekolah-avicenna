<?php

namespace App\Ai\Agents;

use Illuminate\Contracts\JsonSchema\JsonSchema;
use Laravel\Ai\Attributes\Provider;
use Laravel\Ai\Contracts\Agent;
use Laravel\Ai\Contracts\HasStructuredOutput;
use Laravel\Ai\Promptable;
use Stringable;

#[Provider('gemini')]
class InboxTriageAgent implements Agent, HasStructuredOutput
{
    use Promptable;

    public function instructions(): Stringable|string
    {
        return 'Anda adalah asisten layanan humas & admisi Sekolah Avicenna. Klasifikasikan topik pesan wali murid (ppdb, akademik, kunjungan, karir, lainnya), buat ringkasan singkat, dan susun draf balasan sopan berbahasa Indonesia.';
    }

    public function schema(JsonSchema $schema): array
    {
        return [
            'suggested_inquiry_type' => $schema->string()->required(),
            'summary' => $schema->string()->required(),
            'suggested_reply' => $schema->string()->required(),
        ];
    }
}
