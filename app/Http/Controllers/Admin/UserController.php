<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;

class UserController extends Controller
{
    public function index() { /* TODO: Phúc implement */ return view('admin.users.index'); }
    public function show(User $user) { return view('admin.users.show', compact('user')); }
    public function toggleStatus(User $user) { /* TODO: Phúc implement - block/unblock user */ }
}
