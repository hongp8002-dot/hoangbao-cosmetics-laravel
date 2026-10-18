<?php

namespace App\Http\Controllers\Customer;

use App\Http\Controllers\Controller;
use App\Models\Product;
use Illuminate\Http\Request;

class ProductController extends Controller
{
    public function index(Request $request) { /* TODO: Nguyệt implement */ return view('customer.products.index'); }
    public function show(string $slug) { /* TODO: Nguyệt implement */ return view('customer.products.show'); }
}
