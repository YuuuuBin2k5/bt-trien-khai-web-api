# BT_TrienKhaiWeb — Backend API Trung tâm Đào tạo Tin học

Backend xây dựng bằng **Node.js + Express**, quản lý thông tin trung tâm và danh sách khóa học bằng mảng đối tượng trong bộ nhớ, sẵn sàng triển khai lên **Render**.

## 1. Danh sách API

| STT | Chức năng | Method & Endpoint | Mô tả |
| --- | --- | --- | --- |
| 1 | Kiểm tra Server | `GET /health` | Trả về trạng thái hoạt động của máy chủ |
| 2 | Thông tin trung tâm | `GET /api/center` | Tên, địa chỉ, số điện thoại, email liên hệ |
| 3 | Danh sách khóa học | `GET /api/courses` | Toàn bộ khóa học; hỗ trợ lọc `?status=true` (hoặc `?open=true`) |
| 4 | Chi tiết khóa học | `GET /api/courses/:id` | Chi tiết theo `id`; trả `404` nếu không tồn tại, `400` nếu sai định dạng |
| 5 | Tìm kiếm khóa học | `GET /api/courses/search?name=React` | Tìm theo `courseName`, không phân biệt chữ hoa/thường |

## 2. Chạy và kiểm thử trên máy cục bộ (Windows PowerShell)

```powershell
cd D:\CongNghePhanMemMoi\BT_TrienKhaiWeb
npm.cmd install
npm.cmd test
npm.cmd start
```

Server chạy mặc định tại `http://localhost:3000`. Import tệp `BT_TrienKhaiWeb.postman_collection.json` vào Postman để kiểm thử toàn bộ API.

## 3. Triển khai lên GitHub & Render

1. Đẩy thư mục `BT_TrienKhaiWeb` lên một repository GitHub công khai.
2. Trên [Render](https://render.com), chọn **New + → Web Service** và kết nối tới repository vừa đẩy:
   - **Runtime:** `Node`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Health Check Path:** `/health`
   - **Instance Type:** `Free`
3. Sau khi deploy xong, đổi giá trị biến `baseUrl` trong Postman từ `http://localhost:3000` thành URL của Render (`https://<ten-service>.onrender.com`) và test lại các endpoint qua Internet.

## 4. Liên kết nộp bài

- **GitHub Repository:** https://github.com/YuuuuBin2k5/bt-trien-khai-web-api
- **Render Backend URL:** https://bt-trien-khai-web-api.onrender.com/
