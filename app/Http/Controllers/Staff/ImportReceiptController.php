<?php

namespace App\Http\Controllers\Staff;

use App\Http\Controllers\Controller;
use App\Models\ImportReceipt;
use Illuminate\Http\Request;

class ImportReceiptController extends Controller
{
    public function index() { /* TODO: Đức implement */ return view('staff.import_receipts.index'); }
    public function create() { return view('staff.import_receipts.create'); }
    public function store(Request $request) { /* TODO: Đức implement */ }
    public function show(ImportReceipt $importReceipt) { return view('staff.import_receipts.show', compact('importReceipt')); }
}
