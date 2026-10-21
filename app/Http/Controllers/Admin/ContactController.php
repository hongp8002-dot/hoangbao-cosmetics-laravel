<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Contact;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class ContactController extends Controller
{
    // Hòm thư liên hệ: danh sách + tìm kiếm + lọc trạng thái + phân trang
    public function index(Request $request)
    {
        $filters = $request->only(['search', 'status']);

        $contacts = Contact::query()
            ->when($filters['search'] ?? null, function ($query, $search) {
                $query->where(function ($q) use ($search) {
                    $q->where('name', 'like', "%{$search}%")
                      ->orWhere('email', 'like', "%{$search}%")
                      ->orWhere('subject', 'like', "%{$search}%");
                });
            })
            ->when($filters['status'] ?? null, fn ($query, $status) => $query->where('status', $status))
            ->latest()
            ->paginate(10)
            ->withQueryString();

        return view('admin.contacts.index', compact('contacts', 'filters'));
    }

    // Xem chi tiết - tự động đánh dấu "Đã đọc"
    public function show(Contact $contact)
    {
        if ($contact->status === 'unread') {
            $contact->update(['status' => 'read']);
        }

        return view('admin.contacts.show', compact('contact'));
    }

    // Đổi trạng thái (đã đọc / đã phản hồi / chưa đọc)
    public function updateStatus(Request $request, Contact $contact)
    {
        $request->validate([
            'status' => ['required', Rule::in(array_keys(Contact::STATUSES))],
        ]);

        $contact->update(['status' => $request->status]);

        return back()->with('success', 'Đã cập nhật trạng thái liên hệ.');
    }

    // Xóa liên hệ
    public function destroy(Contact $contact)
    {
        $contact->delete();

        return redirect()->route('admin.contacts.index')
            ->with('success', 'Đã xóa liên hệ.');
    }
}
