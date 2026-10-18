<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Brand;
use Illuminate\Http\Request;

class BrandController extends Controller
{
    public function index() { /* TODO: Phúc implement */ return view('admin.brands.index'); }
    public function create() { return view('admin.brands.create'); }
    public function store(Request $request) { /* TODO: Phúc implement */ }
    public function edit(Brand $brand) { return view('admin.brands.edit', compact('brand')); }
    public function update(Request $request, Brand $brand) { /* TODO: Phúc implement */ }
    public function destroy(Brand $brand) { /* TODO: Phúc implement */ }
}
