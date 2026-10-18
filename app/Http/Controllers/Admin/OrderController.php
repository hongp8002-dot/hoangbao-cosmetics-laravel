<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Order;
use Illuminate\Http\Request;

class OrderController extends Controller
{
    public function index() { /* TODO: Phúc implement */ return view('admin.orders.index'); }
    public function show(Order $order) { return view('admin.orders.show', compact('order')); }
    public function updateStatus(Request $request, Order $order) { /* TODO: Phúc implement */ }
}
