<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

class User extends Authenticatable
{
    use HasFactory, Notifiable;

    // Tên hiển thị của 3 role
    public const ROLES = [
        'admin'    => 'Quản trị viên',
        'staff'    => 'Nhân viên',
        'customer' => 'Khách hàng',
    ];

    protected $fillable = [
        'name', 'username', 'email', 'password',
        'phone', 'avatar', 'role', 'status',
    ];

    protected $hidden = ['password', 'remember_token'];

    protected function casts(): array
    {
        return ['password' => 'hashed'];
    }

    // Kiểm tra role
    public function isAdmin(): bool { return $this->role === 'admin'; }
    public function isStaff(): bool { return $this->role === 'staff'; }
    public function isCustomer(): bool { return $this->role === 'customer'; }
    public function isActive(): bool { return $this->status === 'active'; }

    // Tên role tiếng Việt: $user->role_label
    public function getRoleLabelAttribute(): string
    {
        return self::ROLES[$this->role] ?? $this->role;
    }

    // Relationships
    public function orders() { return $this->hasMany(Order::class); }
    public function importReceipts() { return $this->hasMany(ImportReceipt::class); }
}
