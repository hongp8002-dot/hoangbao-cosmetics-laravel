@extends('layouts.admin')

@section('title', 'Hòm thư Liên hệ')

@section('breadcrumb')
    <li class="breadcrumb-item active">Liên hệ</li>
@endsection

@section('content')
    <div class="page-head d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3 pb-2">
        <div>
            <h5 class="fw-bold mb-1">Hòm thư liên hệ / góp ý</h5>
            <p class="text-secondary small mb-0">Tìm thấy {{ $contacts->total() }} liên hệ.</p>
        </div>
    </div>

    <form method="GET" action="{{ route('admin.contacts.index') }}" class="row g-2 mb-3">
        <div class="col-12 col-md-5">
            <input type="text" name="search" class="form-control form-control-sm"
                   placeholder="Tên, email hoặc tiêu đề..." value="{{ $filters['search'] ?? '' }}">
        </div>
        <div class="col-6 col-md-3">
            <select name="status" class="form-select form-select-sm">
                <option value="">-- Trạng thái --</option>
                @foreach (\App\Models\Contact::STATUSES as $key => $label)
                    <option value="{{ $key }}" @selected(($filters['status'] ?? '') === $key)>{{ $label }}</option>
                @endforeach
            </select>
        </div>
        <div class="col-6 col-md-4 d-flex gap-2">
            <button class="btn btn-sm btn-dark" type="submit"><i class="bi bi-search"></i> Tìm</button>
            @if (array_filter($filters))
                <a href="{{ route('admin.contacts.index') }}" class="btn btn-sm btn-outline-secondary">Xóa lọc</a>
            @endif
        </div>
    </form>

    <div class="table-responsive">
        <table class="table table-bordered table-hover align-middle mb-0">
            <thead class="table-light">
                <tr>
                    <th>Người gửi</th>
                    <th>Tiêu đề / Nội dung</th>
                    <th>Ngày gửi</th>
                    <th class="text-center">Trạng thái</th>
                    <th class="text-center">Thao tác</th>
                </tr>
            </thead>
            <tbody>
                @forelse ($contacts as $contact)
                    <tr @class(['fw-semibold' => $contact->status === 'unread'])>
                        <td>
                            <div>{{ $contact->name }}</div>
                            <div class="text-secondary small fw-normal">{{ $contact->email }}</div>
                        </td>
                        <td style="max-width: 360px;">
                            <div>{{ $contact->subject ?: '(Không có tiêu đề)' }}</div>
                            <div class="text-secondary small fw-normal text-truncate">{{ $contact->message }}</div>
                        </td>
                        <td class="text-nowrap fw-normal">{{ $contact->created_at?->format('d/m/Y H:i') }}</td>
                        <td class="text-center"><span class="badge bg-{{ $contact->status_color }}">{{ $contact->status_label }}</span></td>
                        <td class="text-center text-nowrap">
                            <a href="{{ route('admin.contacts.show', $contact) }}" class="btn btn-sm btn-outline-dark py-0"><i class="bi bi-eye"></i> Xem</a>
                            <form action="{{ route('admin.contacts.destroy', $contact) }}" method="POST" class="d-inline"
                                  onsubmit="return confirm('Xóa liên hệ này?')">
                                @csrf
                                @method('DELETE')
                                <button class="btn btn-sm btn-outline-danger py-0"><i class="bi bi-trash"></i></button>
                            </form>
                        </td>
                    </tr>
                @empty
                    <tr><td colspan="5" class="text-center py-4 text-secondary">Chưa có liên hệ nào.</td></tr>
                @endforelse
            </tbody>
        </table>
    </div>

    <div class="mt-3">
        {{ $contacts->links() }}
    </div>
@endsection
