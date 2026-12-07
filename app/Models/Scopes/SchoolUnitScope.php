<?php

namespace App\Models\Scopes;

use App\Support\SchoolUnitContext;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Scope;

class SchoolUnitScope implements Scope
{
    public function apply(Builder $builder, Model $model): void
    {
        if (! app()->bound(SchoolUnitContext::class)) {
            return;
        }

        $unitId = app(SchoolUnitContext::class)->id();
        if ($unitId === null) {
            return;
        }

        $column = $model->qualifyColumn('school_unit_id');

        if (method_exists($model, 'allowsGlobalSchoolUnit') && $model::allowsGlobalSchoolUnit()) {
            $builder->where(function (Builder $query) use ($column, $unitId): void {
                $query->where($column, $unitId)->orWhereNull($column);
            });

            return;
        }

        $builder->where($column, $unitId);
    }
}
