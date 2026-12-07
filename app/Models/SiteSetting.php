<?php

namespace App\Models;

use App\Models\Concerns\BelongsToSchoolUnit;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SiteSetting extends Model
{
    use BelongsToSchoolUnit;

    protected static bool $allowsGlobalUnit = true;

    protected $fillable = [
        'school_unit_id',
        'group',
        'key',
        'value',
        'type',
        'updated_by',
    ];

    public function updatedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'updated_by');
    }

    /**
     * Ambil map setting key => value untuk unit tertentu dengan fallback nilai yayasan (NULL).
     *
     * @return array<string, string|null>
     */
    public static function getMapForUnit(?int $unitId): array
    {
        $rows = static::withoutUnitScope()
            ->where(function ($q) use ($unitId): void {
                $q->whereNull('school_unit_id');
                if ($unitId !== null) {
                    $q->orWhere('school_unit_id', $unitId);
                }
            })
            ->orderByRaw('CASE WHEN school_unit_id IS NULL THEN 0 ELSE 1 END')
            ->get(['key', 'value']);

        $result = [];
        foreach ($rows as $row) {
            $result[$row->key] = $row->value;
        }

        return $result;
    }
}
