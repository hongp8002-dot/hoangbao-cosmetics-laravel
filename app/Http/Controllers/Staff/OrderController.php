<?php

namespace App\Http\Controllers\Staff;

use App\Http\Controllers\Controller;
use App\Models\Order;
use Illuminate\Http\Request;

class OrderController extends Controller
{
    public function index() { /* TODO: Đức implement */ return view('staff.orders.index'); }
    public function show(Order $order) { return view('staff.orders.show', compact('order')); }
    public function updateStatus(Request $request, Order $order) { /* TODO: Đức implement */ }
}
