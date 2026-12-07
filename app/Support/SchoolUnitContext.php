<?php

namespace App\Support;

use App\Models\SchoolUnit;

class SchoolUnitContext
{
    private ?SchoolUnit $unit = null;

    public function setUnit(?SchoolUnit $unit): void
    {
        $this->unit = $unit;
    }

    public function getUnit(): ?SchoolUnit
    {
        return $this->unit;
    }

    public function id(): ?int
    {
        return $this->unit?->id;
    }

    public function code(): ?string
    {
        return $this->unit?->code;
    }

    public function hasUnit(): bool
    {
        return $this->unit !== null;
    }
}
