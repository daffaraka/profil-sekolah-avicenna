<?php

namespace Tests\Feature;

use App\Models\AuditLog;
use App\Models\SchoolUnit;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class RbacAndAuditTrailTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
    }

    public function test_unit_admin_cannot_access_other_unit_admin_panel(): void
    {
        $jagakarsaAdmin = User::where('email', 'admin.jagakarsa@sekolah-avicenna.sch.id')->firstOrFail();

        $okResponse = $this->actingAs($jagakarsaAdmin)
            ->get('http://jagakarsa.sekolah-avicenna.sch.id/admin');
        $okResponse->assertOk();

        $forbiddenResponse = $this->actingAs($jagakarsaAdmin)
            ->get('http://cinere.sekolah-avicenna.sch.id/admin');
        $forbiddenResponse->assertForbidden();
    }

    public function test_super_admin_can_access_across_subdomains_and_switch_unit_context(): void
    {
        $superAdmin = User::where('email', 'superadmin@sekolah-avicenna.sch.id')->firstOrFail();
        $pamulang = SchoolUnit::where('code', 'pamulang')->firstOrFail();

        $this->actingAs($superAdmin)
            ->get('http://cinere.sekolah-avicenna.sch.id/admin')
            ->assertOk();

        $switchRes = $this->actingAs($superAdmin)
            ->post('http://jagakarsa.sekolah-avicenna.sch.id/admin/switch-unit', [
                'school_unit_id' => $pamulang->id,
            ]);
        $switchRes->assertRedirect();

        $this->assertDatabaseHas('audit_logs', [
            'actor_id' => $superAdmin->id,
            'action' => 'unit_switched',
            'school_unit_id' => $pamulang->id,
        ]);
    }

    public function test_failed_and_successful_login_are_recorded_in_audit_logs(): void
    {
        $this->post('http://jagakarsa.sekolah-avicenna.sch.id/login', [
            'email' => 'admin.jagakarsa@sekolah-avicenna.sch.id',
            'password' => 'wrong-password',
        ])->assertSessionHasErrors('email');

        $this->assertDatabaseHas('audit_logs', [
            'action' => 'login_failed',
            'module' => 'auth',
            'subject_label' => 'admin.jagakarsa@sekolah-avicenna.sch.id',
        ]);

        $this->post('http://jagakarsa.sekolah-avicenna.sch.id/login', [
            'email' => 'admin.jagakarsa@sekolah-avicenna.sch.id',
            'password' => 'Avicenna@2026!',
        ])->assertRedirect('/admin');

        $this->assertTrue(
            AuditLog::where('action', 'login')
                ->where('subject_label', 'admin.jagakarsa@sekolah-avicenna.sch.id')
                ->exists()
        );
    }
}
