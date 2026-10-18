<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    // Dashboard Admin - thống kê tổng quan
    public function index()
    {
        // TODO: Phúc implement
        return view('admin.dashboard');
    }
}
