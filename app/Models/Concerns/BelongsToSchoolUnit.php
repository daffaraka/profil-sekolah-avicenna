<?php

namespace App\Models\Concerns;

use App\Models\SchoolUnit;
use App\Models\Scopes\SchoolUnitScope;
use App\Support\SchoolUnitContext;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

trait BelongsToSchoolUnit
{
    public static function bootBelongsToSchoolUnit(): void
    {
        static::addGlobalScope(new SchoolUnitScope());

        static::creating(function (Model $model): void {
            if ($model->getAttribute('school_unit_id') !== null) {
                return;
            }

            if (static::allowsGlobalSchoolUnit()) {
                return;
            }

            if (app()->bound(SchoolUnitContext::class)) {
                $unitId = app(SchoolUnitContext::class)->id();
                if ($unitId !== null) {
                    $model->setAttribute('school_unit_id', $unitId);
                }
            }
        });
    }

    public static function allowsGlobalSchoolUnit(): bool
    {
        return property_exists(static::class, 'allowsGlobalUnit')
            ? (bool) static::$allowsGlobalUnit
            : false;
    }

    public function schoolUnit(): BelongsTo
    {
        return $this->belongsTo(SchoolUnit::class, 'school_unit_id');
    }

    public function scopeForUnit(Builder $query, int $unitId): Builder
    {
        return $query->withoutGlobalScope(SchoolUnitScope::class)
            ->where($this->qualifyColumn('school_unit_id'), $unitId);
    }

    public function scopeWithoutUnitScope(Builder $query): Builder
    {
        return $query->withoutGlobalScope(SchoolUnitScope::class);
    }
}
