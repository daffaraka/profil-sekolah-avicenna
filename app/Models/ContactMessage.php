<?php

namespace App\Models;

use App\Models\Concerns\BelongsToSchoolUnit;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ContactMessage extends Model
{
    use BelongsToSchoolUnit;
    use HasFactory;

    protected $fillable = [
        'school_unit_id',
        'education_level_id',
        'name',
        'email',
        'phone',
        'subject',
        'inquiry_type',
        'message',
        'source_page',
        'status',
        'handled_by',
        'admin_notes',
        'ip_hash',
    ];

    public function educationLevel(): BelongsTo
    {
        return $this->belongsTo(EducationLevel::class, 'education_level_id');
    }

    public function handler(): BelongsTo
    {
        return $this->belongsTo(User::class, 'handled_by');
    }
}
