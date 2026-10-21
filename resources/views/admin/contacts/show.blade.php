@extends('layouts.admin')

@section('title', 'Chi tiết Liên hệ')

@section('breadcrumb')
    <li class="breadcrumb-item"><a href="{{ route('admin.contacts.index') }}" class="text-secondary text-decoration-none">Liên hệ</a></li>
    <li class="breadcrumb-item active">#{{ $contact->id }}</li>
@endsection

@section('content')
    <div class="page-head d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3 pb-2">
        <h5 class="fw-bold mb-0">{{ $contact->subject ?: '(Không có tiêu đề)' }}</h5>
        <a href="{{ route('admin.contacts.index') }}" class="btn btn-sm btn-outline-secondary"><i class="bi bi-arrow-left"></i> Danh sách</a>
    </div>

    <div class="row g-3">
        <div class="col-12 col-lg-8">
            <div class="border p-3 bg-light" style="white-space: pre-line;">{{ $contact->message }}</div>
        </div>
        <div class="col-12 col-lg-4">
            <div class="border p-3 mb-3">
                <dl class="row small mb-0">
                    <dt class="col-4 text-secondary">Người gửi</dt><dd class="col-8">{{ $contact->name }}</dd>
                    <dt class="col-4 text-secondary">Email</dt><dd class="col-8 text-break"><a href="mailto:{{ $contact->email }}">{{ $contact->email }}</a></dd>
                    <dt class="col-4 text-secondary">Điện thoại</dt><dd class="col-8">{{ $contact->phone ?: '—' }}</dd>
                    <dt class="col-4 text-secondary">Ngày gửi</dt><dd class="col-8 mb-0">{{ $contact->created_at?->format('d/m/Y H:i') }}</dd>
                </dl>
            </div>
            <form action="{{ route('admin.contacts.updateStatus', $contact) }}" method="POST" class="border p-3">
                @csrf
                @method('PATCH')
                <label class="form-label" for="status">Trạng thái</label>
                <select name="status" id="status" class="form-select form-select-sm mb-2">
                    @foreach (\App\Models\Contact::STATUSES as $key => $label)
                        <option value="{{ $key }}" @selected($contact->status === $key)>{{ $label }}</option>
                    @endforeach
                </select>
                <button class="btn btn-sm btn-rose w-100"><i class="bi bi-check-lg"></i> Lưu trạng thái</button>
            </form>
        </div>
    </div>
@endsection
