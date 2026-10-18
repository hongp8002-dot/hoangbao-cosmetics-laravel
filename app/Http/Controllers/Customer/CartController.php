<?php

namespace App\Http\Controllers\Customer;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

class CartController extends Controller
{
    public function index() { /* TODO: Bảo implement */ return view('customer.cart'); }
    public function add(Request $request) { /* TODO: Bảo implement */ }
    public function update(Request $request) { /* TODO: Bảo implement */ }
    public function remove(Request $request) { /* TODO: Bảo implement */ }
    public function checkout() { /* TODO: Bảo implement */ return view('customer.checkout'); }
    public function placeOrder(Request $request) { /* TODO: Bảo implement */ }
}
