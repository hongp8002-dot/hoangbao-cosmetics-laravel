<?php

namespace App\Http\Controllers\Customer;

use App\Http\Controllers\Controller;
use App\Models\Order;
use Illuminate\Http\Request;

class OrderController extends Controller
{
    public function index() { /* TODO: Bảo implement */ return view('customer.orders.index'); }
    public function show(string $orderCode) { /* TODO: Bảo implement */ return view('customer.orders.show'); }
}
