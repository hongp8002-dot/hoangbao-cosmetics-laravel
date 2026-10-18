<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Category;
use Illuminate\Http\Request;

class CategoryController extends Controller
{
    public function index() { /* TODO: Phúc implement */ return view('admin.categories.index'); }
    public function create() { return view('admin.categories.create'); }
    public function store(Request $request) { /* TODO: Phúc implement */ }
    public function edit(Category $category) { return view('admin.categories.edit', compact('category')); }
    public function update(Request $request, Category $category) { /* TODO: Phúc implement */ }
    public function destroy(Category $category) { /* TODO: Phúc implement */ }
}
