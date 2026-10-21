<?php

namespace Tests\Feature;

use App\Models\Brand;
use App\Models\Category;
use App\Models\Contact;
use App\Models\Order;
use App\Models\OrderDetail;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\File;
use Tests\TestCase;

/**
 * Kiểm thử phân hệ Admin.
 * Chạy: php artisan test --filter=AdminPanelTest
 * (dùng SQLite trong bộ nhớ theo phpunit.xml => KHÔNG ảnh hưởng database MySQL thật)
 */
class AdminPanelTest extends TestCase
{
    use RefreshDatabase;

    private User $admin;
    private Category $category;
    private Brand $brand;
    private Product $product;
    private Order $order;

    protected function setUp(): void
    {
        parent::setUp();

        $this->admin = User::create([
            'name' => 'Admin', 'username' => 'admin', 'email' => 'admin@test.vn',
            'password' => '123456', 'role' => 'admin', 'status' => 'active',
        ]);
        $customer = User::create([
            'name' => 'Khách A', 'username' => 'khacha', 'email' => 'khach@test.vn',
            'password' => '123456', 'role' => 'customer', 'status' => 'active',
        ]);

        $this->category = Category::create(['name' => 'Son môi', 'slug' => 'son-moi', 'status' => 'active']);
        $this->brand = Brand::create(['name' => '3CE', 'slug' => '3ce', 'logo_url' => 'logo-img/3ce/3ce.jpg']);
        $this->product = Product::create([
            'category_id' => $this->category->id, 'brand_id' => $this->brand->id,
            'name' => 'Son kem lì 3CE', 'slug' => 'son-kem-li-3ce', 'price' => 250000,
            'original_price' => 300000, 'stock' => 3, 'thumbnail' => 'son/3ce.jpg', 'status' => 'active',
        ]);
        $this->order = Order::create([
            'order_code' => 'HB0001', 'user_id' => $customer->id, 'customer_name' => 'Khách A',
            'customer_phone' => '0912345678', 'customer_address' => 'TP.HCM',
            'total_amount' => 500000, 'payment_method' => 'COD', 'status' => 'pending',
        ]);
        OrderDetail::create(['order_id' => $this->order->id, 'product_id' => $this->product->id, 'price' => 250000, 'quantity' => 2]);
        Contact::create(['name' => 'Lan', 'email' => 'lan@test.vn', 'subject' => 'Hỏi hàng', 'message' => 'Còn son không?', 'status' => 'unread']);
    }

    public function test_guest_and_customer_cannot_access_admin(): void
    {
        $this->get('/admin')->assertRedirect(route('login'));

        $customer = User::where('role', 'customer')->first();
        $this->actingAs($customer)->get('/admin')->assertForbidden();
    }

    public function test_all_admin_pages_render(): void
    {
        $this->actingAs($this->admin);

        $urls = [
            route('admin.dashboard'),
            route('admin.categories.index'), route('admin.categories.create'), route('admin.categories.edit', $this->category),
            route('admin.brands.index'), route('admin.brands.create'), route('admin.brands.edit', $this->brand),
            route('admin.products.index'), route('admin.products.index', ['search' => 'son', 'stock' => 'low', 'sort' => 'price_desc']),
            route('admin.products.create'), route('admin.products.show', $this->product), route('admin.products.edit', $this->product),
            route('admin.orders.index'), route('admin.orders.index', ['status' => 'pending', 'search' => 'HB']),
            route('admin.orders.show', $this->order),
            route('admin.users.index'), route('admin.users.index', ['role' => 'customer']),
            route('admin.users.create'), route('admin.users.show', $this->admin), route('admin.users.edit', $this->admin),
            route('admin.contacts.index'), route('admin.contacts.show', Contact::first()),
        ];

        foreach ($urls as $url) {
            $this->get($url)->assertOk();
        }

        $this->get(route('admin.dashboard'))->assertSee('Son kem lì 3CE')->assertSee('HB0001');
    }

    public function test_product_crud_with_upload_and_validation(): void
    {
        $this->actingAs($this->admin);

        // Validation lỗi
        $this->post(route('admin.products.store'), ['name' => '', 'price' => 'abc'])
            ->assertSessionHasErrors(['name', 'category_id', 'price', 'stock', 'status']);

        // Thêm mới có upload ảnh
        $this->post(route('admin.products.store'), [
            'name' => 'Son kem lì 3CE', 'category_id' => $this->category->id, 'brand_id' => $this->brand->id,
            'price' => 200000, 'stock' => 10, 'status' => 'active',
            'thumbnail' => UploadedFile::fake()->image('son.jpg'),
        ])->assertSessionHasNoErrors();

        $new = Product::latest('id')->first();
        $this->assertSame('son-kem-li-3ce-2', $new->slug); // slug trùng được tự thêm hậu tố
        $this->assertEquals(200000, $new->original_price);
        $this->assertStringStartsWith('uploads/products/', $new->thumbnail);
        $this->assertFileExists(public_path($new->thumbnail));

        // Cập nhật
        $this->put(route('admin.products.update', $new), [
            'name' => 'Son mới', 'category_id' => $this->category->id, 'price' => 150000,
            'original_price' => 100000, 'stock' => 1, 'status' => 'inactive',
        ])->assertSessionHasErrors('original_price'); // giá gốc < giá bán

        $this->put(route('admin.products.update', $new), [
            'name' => 'Son mới', 'category_id' => $this->category->id, 'price' => 150000,
            'stock' => 1, 'status' => 'inactive',
        ])->assertSessionHasNoErrors();
        $this->assertSame('son-moi', $new->fresh()->slug);

        // Xóa: sp đã có đơn => không xóa được
        $this->delete(route('admin.products.destroy', $this->product))->assertSessionHas('error');
        $this->assertModelExists($this->product);

        $path = $new->fresh()->thumbnail;
        $this->delete(route('admin.products.destroy', $new))->assertSessionHas('success');
        $this->assertModelMissing($new);
        $this->assertFileDoesNotExist(public_path($path));
    }

    public function test_category_and_brand_crud(): void
    {
        $this->actingAs($this->admin);

        $this->post(route('admin.categories.store'), ['name' => 'Son môi', 'status' => 'active'])
            ->assertSessionHasErrors('name'); // trùng tên
        $this->post(route('admin.categories.store'), ['name' => 'Kem chống nắng', 'status' => 'active'])
            ->assertSessionHasNoErrors();
        $this->delete(route('admin.categories.destroy', $this->category))->assertSessionHas('error'); // còn sp

        $this->post(route('admin.brands.store'), ['name' => 'CeraVe'])->assertSessionHasNoErrors();
        $brand = Brand::where('name', 'CeraVe')->first();
        $this->put(route('admin.brands.update', $brand), ['name' => 'CeraVe US', 'logo' => UploadedFile::fake()->image('logo.png')])
            ->assertSessionHasNoErrors();
        $this->assertStringStartsWith('uploads/brands/', $brand->fresh()->logo_url);
        $this->delete(route('admin.brands.destroy', $brand))->assertSessionHas('success');
        $this->delete(route('admin.brands.destroy', $this->brand))->assertSessionHas('error');
    }

    public function test_order_status_flow(): void
    {
        $this->actingAs($this->admin);

        // pending -> completed: không hợp lệ (phải qua processing, shipping)
        $this->patch(route('admin.orders.updateStatus', $this->order), ['status' => 'completed'])
            ->assertSessionHasErrors('status');

        foreach (['processing', 'shipping', 'completed'] as $status) {
            $this->patch(route('admin.orders.updateStatus', $this->order), ['status' => $status])->assertSessionHasNoErrors();
        }
        $this->assertSame('completed', $this->order->fresh()->status);

        // Đã hoàn thành thì không đổi được nữa
        $this->patch(route('admin.orders.updateStatus', $this->order), ['status' => 'cancelled'])
            ->assertSessionHasErrors('status');

        $this->get(route('admin.dashboard'))->assertSee('500,000');
    }

    public function test_user_management(): void
    {
        $this->actingAs($this->admin);

        $this->post(route('admin.users.store'), [
            'name' => 'Nhân viên 1', 'username' => 'nv01', 'email' => 'nv01@test.vn',
            'role' => 'admin', 'password' => '123456', 'password_confirmation' => '123',
        ])->assertSessionHasErrors(['role', 'password']);

        $this->post(route('admin.users.store'), [
            'name' => 'Nhân viên 1', 'username' => 'nv01', 'email' => 'nv01@test.vn', 'phone' => '0912345678',
            'role' => 'staff', 'password' => '123456', 'password_confirmation' => '123456',
        ])->assertSessionHasNoErrors();

        $staff = User::where('username', 'nv01')->first();
        $this->assertTrue($staff->isStaff());

        // Khóa staff -> staff đăng nhập bị chặn bởi middleware
        $this->patch(route('admin.users.toggleStatus', $staff));
        $this->assertSame('blocked', $staff->fresh()->status);

        // Không khóa / xóa được admin
        $this->patch(route('admin.users.toggleStatus', $this->admin))->assertSessionHas('error');
        $this->delete(route('admin.users.destroy', $this->admin))->assertSessionHas('error');

        // Sửa không nhập mật khẩu => giữ mật khẩu cũ
        $oldHash = $staff->fresh()->password;
        $this->put(route('admin.users.update', $staff), [
            'name' => 'NV Một', 'username' => 'nv01', 'email' => 'nv01@test.vn', 'role' => 'staff',
        ])->assertSessionHasNoErrors();
        $this->assertSame($oldHash, $staff->fresh()->password);

        // Khách đã có đơn => không xóa được
        $customer = User::where('role', 'customer')->first();
        $this->delete(route('admin.users.destroy', $customer))->assertSessionHas('error');
        $this->delete(route('admin.users.destroy', $staff))->assertSessionHas('success');
    }

    public function test_contact_management(): void
    {
        $this->actingAs($this->admin);
        $contact = Contact::first();

        $this->get(route('admin.contacts.show', $contact))->assertOk();
        $this->assertSame('read', $contact->fresh()->status);

        $this->patch(route('admin.contacts.updateStatus', $contact), ['status' => 'replied']);
        $this->assertSame('replied', $contact->fresh()->status);

        $this->delete(route('admin.contacts.destroy', $contact))->assertSessionHas('success');
        $this->assertModelMissing($contact);
    }

    protected function tearDown(): void
    {
        // Dọn ảnh test đã upload
        foreach (['uploads/products', 'uploads/brands'] as $dir) {
            foreach (array_merge(File::glob(public_path($dir . '/*_son.jpg')), File::glob(public_path($dir . '/*_logo.png'))) as $f) {
                File::delete($f);
            }
        }
        parent::tearDown();
    }
}
