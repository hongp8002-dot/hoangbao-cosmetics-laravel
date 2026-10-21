{{-- Nút Khóa / Mở khóa tài khoản (PATCH). Biến: $user, $small (bool) --}}
<form action="{{ route('admin.users.toggleStatus', $user) }}" method="POST" class="d-inline"
      onsubmit="return confirm('{{ $user->isActive() ? 'Khóa' : 'Mở khóa' }} tài khoản “{{ $user->name }}”?')">
    @csrf
    @method('PATCH')
    @if ($user->isActive())
        <button type="submit" @class(['btn btn-outline-warning', 'btn-sm py-0' => $small ?? false, 'btn-sm' => !($small ?? false)]) title="Khóa">
            <i class="bi bi-lock"></i>@unless ($small ?? false) Khóa tài khoản @endunless
        </button>
    @else
        <button type="submit" @class(['btn btn-outline-success', 'btn-sm py-0' => $small ?? false, 'btn-sm' => !($small ?? false)]) title="Mở khóa">
            <i class="bi bi-unlock"></i>@unless ($small ?? false) Mở khóa @endunless
        </button>
    @endif
</form>
